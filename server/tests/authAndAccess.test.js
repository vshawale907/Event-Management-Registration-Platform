const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const Organization = require('../src/models/Organization');
const Event = require('../src/models/Event');
const TicketCategory = require('../src/models/TicketCategory');
const RegistrationForm = require('../src/models/RegistrationForm');
const LandingPage = require('../src/models/LandingPage');
const Registration = require('../src/models/Registration');
const { hashPassword } = require('../src/utils/password');

describe('Auth, Cross-Org Access Control & Core Registration Flows', () => {
  let agentA;
  let agentB;
  let orgA;
  let orgB;
  let eventA;
  let eventB;
  let ticketA;
  let registrationA;

  beforeAll(async () => {
    await connectDB(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    await Promise.all([
      Organization.syncIndexes(),
      Event.syncIndexes(),
      TicketCategory.syncIndexes(),
      RegistrationForm.syncIndexes(),
      LandingPage.syncIndexes(),
      Registration.syncIndexes(),
    ]);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  describe('Auth lifecycle & deactivated org protection', () => {
    test('signup sets httpOnly cookie, forces role=org, and omits passwordHash', async () => {
      agentA = request.agent(app);

      const res = await agentA.post('/api/auth/signup').send({
        name: 'Alpha Events',
        email: 'alpha@test.com',
        phone: '+91 9876543210',
        password: 'Password123!',
        role: 'admin',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.organization.role).toBe('org');
      expect(res.body.data.organization.passwordHash).toBeUndefined();
      expect(res.headers['set-cookie'][0]).toContain('HttpOnly');

      orgA = res.body.data.organization;
    });

    test('duplicate email signup returns 409', async () => {
      const res = await request(app).post('/api/auth/signup').send({
        name: 'Alpha Duplicate',
        email: 'alpha@test.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    test('GET /api/auth/me requires cookie and returns current org', async () => {
      const unauth = await request(app).get('/api/auth/me');
      expect(unauth.status).toBe(401);

      const auth = await agentA.get('/api/auth/me');
      expect(auth.status).toBe(200);
      expect(auth.body.data.organization.email).toBe('alpha@test.com');
    });

    test('logout clears cookie and blocks subsequent /me', async () => {
      const logoutRes = await agentA.post('/api/auth/logout');
      expect(logoutRes.status).toBe(200);

      const afterLogout = await agentA.get('/api/auth/me');
      expect(afterLogout.status).toBe(401);
    });

    test('login rejects invalid password and succeeds with valid password', async () => {
      const bad = await agentA.post('/api/auth/login').send({
        email: 'alpha@test.com',
        password: 'WrongPassword1',
      });
      expect(bad.status).toBe(401);

      const good = await agentA.post('/api/auth/login').send({
        email: 'alpha@test.com',
        password: 'Password123!',
      });
      expect(good.status).toBe(200);
      expect(good.headers['set-cookie'][0]).toContain('HttpOnly');
    });

    test('deactivated org is blocked on both login and authenticated routes', async () => {
      await Organization.updateOne({ _id: orgA._id }, { isActive: false });

      const meBlocked = await agentA.get('/api/auth/me');
      expect(meBlocked.status).toBe(403);

      const loginBlocked = await request(app).post('/api/auth/login').send({
        email: 'alpha@test.com',
        password: 'Password123!',
      });
      expect(loginBlocked.status).toBe(403);

      // Re-activate for subsequent tests
      await Organization.updateOne({ _id: orgA._id }, { isActive: true });
    });
  });

  describe('Cross-org access control (404 on every org resource)', () => {
    beforeAll(async () => {
      agentB = request.agent(app);
      const signupB = await agentB.post('/api/auth/signup').send({
        name: 'Beta Events',
        email: 'beta@test.com',
        password: 'Password123!',
      });
      orgB = signupB.body.data.organization;

      const evARes = await agentA.post('/api/org/events').send({
        name: 'Alpha Conf 2026',
        category: 'Tech',
        date: '2026-12-28',
        startTime: '09:00',
        endTime: '17:00',
        venue: 'Hall A',
        maxRegistrations: 2,
      });
      eventA = evARes.body.data.event;

      const evBRes = await agentB.post('/api/org/events').send({
        name: 'Beta Meetup',
        category: 'Design',
        date: '2026-12-29',
        startTime: '10:00',
        endTime: '13:00',
        venue: 'Studio B',
      });
      eventB = evBRes.body.data.event;

      const tRes = await agentA
        .post(`/api/org/events/${eventA._id}/tickets`)
        .send({ name: 'General', quantity: 2 });
      ticketA = tRes.body.data.ticket;

      const pubRes = await agentA
        .patch(`/api/org/events/${eventA._id}/status`)
        .send({ action: 'publish' });
      eventA = pubRes.body.data.event;

      const regRes = await request(app)
        .post(`/api/public/events/${eventA.slug}/register`)
        .send({
          ticketCategoryId: ticketA._id,
          answers: {
            full_name: 'Jane Doe',
            email: 'jane@example.com',
            phone: '+91 9876543210',
          },
        });
      expect(regRes.status).toBe(201);
      registrationA = regRes.body.data.registration;
    });

    test('Org B list & dashboard only show Org B resources', async () => {
      const listB = await agentB.get('/api/org/events');
      expect(listB.status).toBe(200);
      expect(listB.body.data.events).toHaveLength(1);
      expect(listB.body.data.events[0]._id).toBe(eventB._id);

      const dashB = await agentB.get('/api/org/dashboard');
      expect(dashB.status).toBe(200);
      expect(dashB.body.data.totals.totalEvents).toBe(1);
      expect(dashB.body.data.totals.totalRegistrations).toBe(0);
    });

    test('Org B receives 404 for every Org A event sub-resource', async () => {
      const id = eventA._id;
      const tId = ticketA._id;
      const rId = registrationA.registrationId;

      const checks = await Promise.all([
        agentB.get(`/api/org/events/${id}`),
        agentB.put(`/api/org/events/${id}`).send({ name: 'Hijacked' }),
        agentB.delete(`/api/org/events/${id}`),
        agentB.patch(`/api/org/events/${id}/status`).send({ action: 'close' }),
        agentB.get(`/api/org/events/${id}/tickets`),
        agentB.post(`/api/org/events/${id}/tickets`).send({ name: 'Extra', quantity: 1 }),
        agentB.put(`/api/org/events/${id}/tickets/${tId}`).send({ name: 'Hijacked' }),
        agentB.delete(`/api/org/events/${id}/tickets/${tId}`),
        agentB.get(`/api/org/events/${id}/form`),
        agentB.put(`/api/org/events/${id}/form`).send({
          fields: [{ key: 'email', label: 'Email', type: 'email', order: 1 }],
        }),
        agentB.get(`/api/org/events/${id}/landing`),
        agentB.put(`/api/org/events/${id}/landing`).send({ template: 'dark' }),
        agentB.get(`/api/org/events/${id}/stats`),
        agentB.get(`/api/org/events/${id}/stats/timeline`),
        agentB.get(`/api/org/events/${id}/participants`),
        agentB.get(`/api/org/events/${id}/participants/export`),
        agentB.get(`/api/org/events/${id}/participants/${rId}`),
        // Own eventId paired with another org's ticketId must also return 404
        agentB
          .put(`/api/org/events/${eventB._id}/tickets/${tId}`)
          .send({ name: 'Hijacked Ticket' }),
      ]);

      for (const res of checks) {
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
      }
    });
  });

  describe('Atomic seat capacity, management & admin RBAC', () => {
    test('enforces duplicate email (409) and atomic seat cap under concurrency', async () => {
      const dup = await request(app)
        .post(`/api/public/events/${eventA.slug}/register`)
        .send({
          ticketCategoryId: ticketA._id,
          answers: { full_name: 'Jane', email: 'jane@example.com' },
        });
      expect(dup.status).toBe(409);

      // 1 seat left out of 2: fire 4 concurrent requests
      const responses = await Promise.all(
        [1, 2, 3, 4].map((i) =>
          request(app)
            .post(`/api/public/events/${eventA.slug}/register`)
            .send({
              ticketCategoryId: ticketA._id,
              answers: { full_name: `User ${i}`, email: `user${i}@example.com` },
            })
        )
      );

      const created = responses.filter((r) => r.status === 201);
      const rejected = responses.filter((r) => r.status === 409);
      expect(created).toHaveLength(1);
      expect(rejected).toHaveLength(3);
    });

    test('QR ticket PNG, CSV export, stats and timeline work for owner', async () => {
      const qrRes = await request(app).get(
        `/api/public/registrations/${registrationA.registrationId}/ticket`
      );
      expect(qrRes.status).toBe(200);
      expect(qrRes.headers['content-type']).toContain('image/png');

      const csvRes = await agentA.get(
        `/api/org/events/${eventA._id}/participants/export`
      );
      expect(csvRes.status).toBe(200);
      expect(csvRes.headers['content-type']).toContain('text/csv');
      expect(csvRes.text).toContain(registrationA.registrationId);

      const statsRes = await agentA.get(`/api/org/events/${eventA._id}/stats`);
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.totals.totalRegistrations).toBe(2);

      const timelineRes = await agentA.get(
        `/api/org/events/${eventA._id}/stats/timeline`
      );
      expect(timelineRes.status).toBe(200);
      expect(timelineRes.body.data.totalRegistrations).toBe(2);
    });

    test('admin RBAC blocks normal orgs and allows admin moderation', async () => {
      const orgAdminForbidden = await agentA.get('/api/admin/stats');
      expect(orgAdminForbidden.status).toBe(403);

      const orgAdminLogin = await request(app).post('/api/admin/auth/login').send({
        email: 'alpha@test.com',
        password: 'Password123!',
      });
      expect(orgAdminLogin.status).toBe(403);

      const passwordHash = await hashPassword('AdminPass123!');
      await Organization.create({
        name: 'Super Admin',
        email: 'admin@test.com',
        passwordHash,
        role: 'admin',
        isActive: true,
      });

      const adminAgent = request.agent(app);
      const loginRes = await adminAgent.post('/api/admin/auth/login').send({
        email: 'admin@test.com',
        password: 'AdminPass123!',
      });
      expect(loginRes.status).toBe(200);

      const statsRes = await adminAgent.get('/api/admin/stats');
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.organizations.total).toBe(2);

      const takedownRes = await adminAgent
        .patch(`/api/admin/events/${eventA._id}/takedown`)
        .send({ isTakenDown: true });
      expect(takedownRes.status).toBe(200);

      const publicHidden = await request(app).get(`/api/public/events/${eventA.slug}`);
      expect(publicHidden.status).toBe(404);
    });
  });
});
