require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const Organization = require('../src/models/Organization');
const Event = require('../src/models/Event');
const TicketCategory = require('../src/models/TicketCategory');
const RegistrationForm = require('../src/models/RegistrationForm');
const LandingPage = require('../src/models/LandingPage');
const Registration = require('../src/models/Registration');
const { hashPassword } = require('../src/utils/password');
const { generateRegistrationId } = require('../src/utils/registrationId');

const DEMO_PASSWORD = process.env.DEMO_SEED_PASSWORD || 'DemoPass123!';

const upsertOrg = async ({ name, email, phone, description, passwordHash }) => {
  return Organization.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        name,
        email,
        phone,
        description,
        passwordHash,
        role: 'org',
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

const seedDemo = async () => {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const techOrg = await upsertOrg({
    name: 'TechSpark Collective',
    email: 'hello@techspark.demo',
    phone: '+91 9876543210',
    description: 'Community-driven developer conferences and engineering workshops.',
    passwordHash,
  });

  const designOrg = await upsertOrg({
    name: 'DesignHub Studio',
    email: 'team@designhub.demo',
    phone: '+91 9123456780',
    description: 'Product design summits and UI/UX portfolio reviews.',
    passwordHash,
  });

  // Event 1: Published flagship summit with full landing page, custom form, tickets & registrations
  let flagship = await Event.findOne({ slug: 'techspark-dev-summit-2026' });
  if (!flagship) {
    flagship = await Event.create({
      org: techOrg._id,
      name: 'TechSpark Dev Summit 2026',
      slug: 'techspark-dev-summit-2026',
      description:
        'Full-day developer conference covering backend architecture, cloud native systems, and AI engineering.',
      category: 'Technology',
      date: new Date('2026-12-28T00:00:00.000Z'),
      startTime: '09:30',
      endTime: '17:30',
      venue: 'Bengaluru International Convention Centre',
      mode: 'offline',
      organizer: {
        name: 'TechSpark Collective',
        email: 'hello@techspark.demo',
        phone: '+91 9876543210',
      },
      contact: {
        email: 'support@techspark.demo',
        phone: '+91 9876543210',
      },
      status: 'published',
      registrationStart: new Date('2026-01-01T00:00:00.000Z'),
      registrationEnd: new Date('2026-12-27T23:59:00.000Z'),
      maxRegistrations: 200,
      registrationsCount: 3,
    });

    const generalTicket = await TicketCategory.create({
      event: flagship._id,
      name: 'General Admission',
      description: 'Access to all keynotes and expo booths',
      quantity: 150,
      sold: 2,
    });

    const workshopTicket = await TicketCategory.create({
      event: flagship._id,
      name: 'Hands-on Workshop Pass',
      description: 'Includes afternoon architecture workshop lab',
      quantity: 50,
      sold: 1,
    });

    await RegistrationForm.create({
      event: flagship._id,
      fields: [
        {
          key: 'full_name',
          label: 'Full Name',
          type: 'text',
          required: true,
          validation: { minLength: 2, maxLength: 100 },
          order: 1,
        },
        {
          key: 'email',
          label: 'Work Email',
          type: 'email',
          required: true,
          order: 2,
        },
        {
          key: 'phone',
          label: 'Phone Number',
          type: 'phone',
          required: false,
          order: 3,
        },
        {
          key: 'role',
          label: 'Primary Role',
          type: 'radio',
          required: true,
          options: ['Backend Engineer', 'Frontend Engineer', 'DevOps / SRE', 'Student'],
          order: 4,
        },
        {
          key: 'tshirt_size',
          label: 'T-Shirt Size',
          type: 'dropdown',
          required: false,
          options: ['S', 'M', 'L', 'XL'],
          order: 5,
        },
      ],
    });

    await LandingPage.create({
      event: flagship._id,
      template: 'modern',
      theme: {
        primaryColor: '#2563eb',
        fontFamily: 'Inter',
        background: '#ffffff',
      },
      hero: {
        heading: 'TechSpark Dev Summit 2026',
        subheading: 'Build resilient systems with 500+ fellow engineers.',
        bannerImage: '',
      },
      highlights: ['12 Technical Talks', '2 Hands-on Labs', 'Free Community Pass'],
      sections: [
        {
          id: 'about-main',
          type: 'about',
          enabled: true,
          order: 1,
          data: {
            title: 'About the Summit',
            content:
              'Join engineers across India for deep technical sessions on distributed databases, Node.js performance, and developer tooling.',
          },
        },
        {
          id: 'schedule-main',
          type: 'schedule',
          enabled: true,
          order: 2,
          data: {
            title: 'Agenda',
            items: [
              {
                time: '09:30 - 10:30',
                title: 'Opening Keynote: Scaling Event Platforms',
                speaker: 'Ananya Verma',
              },
              {
                time: '11:00 - 12:30',
                title: 'Atomic Concurrency in MongoDB',
                speaker: 'Rohan Kulkarni',
              },
            ],
          },
        },
        {
          id: 'faqs-main',
          type: 'faqs',
          enabled: true,
          order: 3,
          data: {
            title: 'FAQs',
            items: [
              {
                question: 'Is registration completely free?',
                answer: 'Yes! All ticket categories are 100% free upon registration.',
              },
            ],
          },
        },
      ],
    });

    const sampleAttendees = [
      {
        name: 'Aarav Mehta',
        email: 'aarav.mehta@example.com',
        phone: '+91 9811111111',
        ticket: generalTicket._id,
        role: 'Backend Engineer',
        tshirt_size: 'M',
      },
      {
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        phone: '+91 9822222222',
        ticket: generalTicket._id,
        role: 'DevOps / SRE',
        tshirt_size: 'S',
      },
      {
        name: 'Kabir Sharma',
        email: 'kabir.sharma@example.com',
        phone: '+91 9833333333',
        ticket: workshopTicket._id,
        role: 'Frontend Engineer',
        tshirt_size: 'L',
      },
    ];

    for (const attendee of sampleAttendees) {
      await Registration.create({
        event: flagship._id,
        ticketCategory: attendee.ticket,
        registrationId: generateRegistrationId(),
        answers: {
          full_name: attendee.name,
          email: attendee.email,
          phone: attendee.phone,
          role: attendee.role,
          tshirt_size: attendee.tshirt_size,
        },
        participant: {
          name: attendee.name,
          email: attendee.email,
          phone: attendee.phone,
        },
      });
    }
  }

  // Event 2: Online published workshop
  let onlineLab = await Event.findOne({ slug: 'cloud-native-hands-on-lab' });
  if (!onlineLab) {
    onlineLab = await Event.create({
      org: techOrg._id,
      name: 'Cloud Native Hands-On Lab',
      slug: 'cloud-native-hands-on-lab',
      description: 'Interactive online workshop on containers and observability.',
      category: 'Workshop',
      date: new Date('2027-01-15T00:00:00.000Z'),
      startTime: '15:00',
      endTime: '18:00',
      venue: 'Online Stream',
      mode: 'online',
      status: 'published',
      maxRegistrations: 100,
    });

    await TicketCategory.create({
      event: onlineLab._id,
      name: 'Virtual Seat',
      description: 'Live stream + Q&A access',
      quantity: 100,
      sold: 0,
    });

    await RegistrationForm.create({
      event: onlineLab._id,
      fields: [
        { key: 'full_name', label: 'Full Name', type: 'text', required: true, order: 1 },
        { key: 'email', label: 'Email', type: 'email', required: true, order: 2 },
      ],
    });
  }

  // Event 3: Draft event for second org
  const existingDraft = await Event.findOne({
    org: designOrg._id,
    name: 'Design Systems Unconference',
  });
  if (!existingDraft) {
    const draftEvent = await Event.create({
      org: designOrg._id,
      name: 'Design Systems Unconference',
      description: 'Upcoming gathering for design engineers and token maintainers.',
      category: 'Design',
      date: new Date('2027-02-10T00:00:00.000Z'),
      startTime: '10:00',
      endTime: '16:00',
      venue: 'DesignHub Auditorium',
      mode: 'offline',
      status: 'draft',
    });

    await TicketCategory.create({
      event: draftEvent._id,
      name: 'Early Bird Free',
      quantity: 80,
      sold: 0,
    });
  }

  return {
    organizations: [techOrg.email, designOrg.email],
    publishedSlugs: ['techspark-dev-summit-2026', 'cloud-native-hands-on-lab'],
  };
};

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedDemo();
      console.log('Demo seed complete:', summary);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('[SeedDemo] Failed:', err.message);
      await disconnectDB().catch(() => {});
      process.exit(1);
    }
  })();
}

module.exports = { seedDemo };
