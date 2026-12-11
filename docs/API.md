# API Reference

Base URL: `http://localhost:5000/api`

## Conventions

- **Authentication:** JWT stored in an `httpOnly` cookie (`auth_token` by default). Include cookies (`credentials: 'include'` / `-b` & `-c` in `curl`) for protected endpoints.
- **Success Envelope:** `{ "success": true, "data": { ... } }` (except CSV export and PNG QR ticket endpoints).
- **Error Envelope:** `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` (`errors` is included when field-level validation errors exist).
- **Access Control:** Organization endpoints (`/api/org/*`) verify that the target event belongs to `req.org._id` and return `404` if it belongs to another organization or does not exist.

---

## 1. Health

### `GET /api/health`
Check API server and MongoDB connection status. **Auth:** None.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "environment": "development",
    "database": "connected",
    "uptime": 42,
    "timestamp": "2026-12-11T10:00:00.000Z"
  }
}
```

---

## 2. Authentication (`/api/auth`)

### `POST /api/auth/signup`
Register a new organization account and set an `httpOnly` auth cookie. **Auth:** None. **Content-Type:** `multipart/form-data` (or `application/json` without `logo`).

**Form Fields:**
- `name` (string, required, 2–150 chars)
- `email` (string, required, email)
- `password` (string, required, 8–128 chars)
- `phone` (string, optional)
- `description` (string, optional, max 2000 chars)
- `logo` (file, optional — JPEG, PNG, WebP, or GIF, max 5 MB)

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "organization": {
      "_id": "6650...",
      "name": "TechSpark Collective",
      "email": "hello@techspark.demo",
      "phone": "+91 9876543210",
      "logo": "/uploads/1733910000-a1b2c3.png",
      "description": "Developer conferences",
      "role": "org",
      "isActive": true,
      "createdAt": "2026-12-11T10:00:00.000Z",
      "updatedAt": "2026-12-11T10:00:00.000Z"
    }
  }
}
```

**Errors:** `400` validation/invalid image, `409` duplicate email.

### `POST /api/auth/login`
Authenticate an organization and set the `httpOnly` cookie. **Auth:** None.

**Request Body:**
```json
{
  "email": "hello@techspark.demo",
  "password": "Password123!"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "organization": {
      "_id": "6650...",
      "name": "TechSpark Collective",
      "email": "hello@techspark.demo",
      "role": "org",
      "isActive": true
    }
  }
}
```

**Errors:** `401` invalid credentials, `403` organization deactivated.

### `POST /api/auth/logout`
Clear the authentication cookie. **Auth:** None.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

### `GET /api/auth/me`
Return the currently authenticated organization. **Auth:** `requireAuth`.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "organization": {
      "_id": "6650...",
      "name": "TechSpark Collective",
      "email": "hello@techspark.demo",
      "role": "org",
      "isActive": true
    }
  }
}
```

---

## 3. Organization Dashboard & Uploads (`/api/org`)

### `GET /api/org/dashboard`
Fetch aggregated totals, active/upcoming/past events, and the 10 most recent registrations across the authenticated organization's events. **Auth:** `org` or `admin`.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "totals": {
      "totalEvents": 3,
      "activeEvents": 2,
      "draftEvents": 1,
      "publishedEvents": 2,
      "closedEvents": 0,
      "cancelledEvents": 0,
      "totalRegistrations": 45
    },
    "activeEvents": [],
    "upcomingEvents": [],
    "pastEvents": [],
    "recentRegistrations": []
  }
}
```

### `POST /api/org/uploads`
Upload an image asset for landing pages or section content. **Auth:** `org` or `admin`. **Content-Type:** `multipart/form-data`.

**Form Field:** `file` or `image` (JPEG, PNG, WebP, GIF, max 5 MB).

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "url": "/uploads/1733910000-f9e8d7.png",
    "filename": "1733910000-f9e8d7.png"
  }
}
```

---

## 4. Events (`/api/org/events`)

### `POST /api/org/events`
Create a new draft event for `req.org` and auto-seed default registration form fields (`full_name`, `email`, `phone`). **Auth:** `org` or `admin`.

**Request Body:**
```json
{
  "name": "DevConf 2026",
  "description": "Annual developer conference",
  "category": "Technology",
  "date": "2026-12-28",
  "startTime": "09:30",
  "endTime": "17:30",
  "venue": "Convention Center",
  "mode": "offline",
  "organizer": { "name": "TechSpark", "email": "hello@techspark.demo", "phone": "+91 9876543210" },
  "contact": { "email": "support@techspark.demo", "phone": "+91 9876543210" },
  "videoUrl": "https://example.com/promo",
  "registrationStart": "2026-12-01T00:00:00.000Z",
  "registrationEnd": "2026-12-27T23:59:00.000Z",
  "maxRegistrations": 500
}
```

**Response `201 Created`:** `{ "success": true, "data": { "event": { ... } } }`

### `GET /api/org/events`
List events belonging to `req.org`. **Auth:** `org` or `admin`.

**Query Params:** `status` (`draft|published|closed|cancelled`), `search`, `page` (default `1`), `limit` (default `20`, max `100`).

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "events": [],
    "pagination": { "total": 0, "page": 1, "limit": 20, "totalPages": 1 }
  }
}
```

### `GET /api/org/events/:id`
Get a single owned event. **Auth:** `org` + ownership (`404` otherwise).

**Response `200 OK`:** `{ "success": true, "data": { "event": { ... } } }`

### `PUT /api/org/events/:id`
Update an owned event (validates merged schedule consistency and `maxRegistrations >= max(registrationsCount, sum(ticket.quantity))`). **Auth:** `org` + ownership.

**Request Body:** Partial subset of create fields.

**Response `200 OK`:** `{ "success": true, "data": { "event": { ... } } }`

### `POST /api/org/events/:id/media`
Upload `banner` (1), `logo` (1), and/or gallery `images` (up to 10 total). Replaces previous `banner`/`logo` files on disk. **Auth:** `org` + ownership. **Content-Type:** `multipart/form-data`.

**Response `200 OK`:** `{ "success": true, "data": { "event": { ... } } }`

### `PATCH /api/org/events/:id/status`
Transition event lifecycle state. **Auth:** `org` + ownership.

**Request Body:**
```json
{
  "action": "publish"
}
```
Supported actions: `publish` (requires >= 1 ticket category; generates unique readable `slug` on first publish), `unpublish`, `close`, `cancel`.

**Response `200 OK`:** `{ "success": true, "data": { "event": { ... } } }`

### `DELETE /api/org/events/:id`
Delete an owned event and cascade-delete its ticket categories, registration form, landing page, registrations, and local media files. **Auth:** `org` + ownership.

**Response `200 OK`:** `{ "success": true, "data": { "message": "Event deleted successfully" } }`

---

## 5. Ticket Categories (`/api/org/events/:id/tickets`)

All routes require `org` auth + event ownership.

### `GET /api/org/events/:id/tickets`
List ticket categories and event registration settings.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "tickets": [
      { "_id": "6651...", "event": "6650...", "name": "General", "description": "", "quantity": 100, "sold": 12 }
    ],
    "settings": {
      "registrationStart": "2026-12-01T00:00:00.000Z",
      "registrationEnd": "2026-12-27T23:59:00.000Z",
      "maxRegistrations": 500,
      "totalAllocated": 100
    }
  }
}
```

### `POST /api/org/events/:id/tickets`
Create a free ticket category (`sum(quantity) <= event.maxRegistrations` when capped).

**Request Body:** `{ "name": "General", "description": "Standard pass", "quantity": 100 }`

**Response `201 Created`:** `{ "success": true, "data": { "ticket": { ... } } }`

### `PUT /api/org/events/:id/tickets/:ticketId`
Update a ticket category (`quantity >= sold`, total allocated `<= maxRegistrations`).

**Request Body:** `{ "name": "VIP", "description": "Front row", "quantity": 50 }`

**Response `200 OK`:** `{ "success": true, "data": { "ticket": { ... } } }`

### `DELETE /api/org/events/:id/tickets/:ticketId`
Delete a ticket category (blocked with `400` if `sold > 0` or registrations exist).

**Response `200 OK`:** `{ "success": true, "data": { "message": "Ticket category deleted successfully" } }`

---

## 6. Dynamic Registration Form (`/api/org/events/:id/form`)

All routes require `org` auth + event ownership.

### `GET /api/org/events/:id/form`
Fetch the event's registration form definition (auto-seeds defaults if absent).

**Response `200 OK`:** `{ "success": true, "data": { "form": { "_id": "...", "event": "...", "fields": [ ... ] } } }`

### `PUT /api/org/events/:id/form`
Replace the event's dynamic form fields. Enforces unique `key` (`/^[a-z][a-z0-9_]*$/`), unique `order` (sorted ascending), type-specific `options`, and valid `validation` rules.

**Request Body:**
```json
{
  "fields": [
    {
      "key": "full_name",
      "label": "Full Name",
      "type": "text",
      "required": true,
      "validation": { "minLength": 2, "maxLength": 100 },
      "order": 1
    },
    {
      "key": "email",
      "label": "Email Address",
      "type": "email",
      "required": true,
      "order": 2
    },
    {
      "key": "tshirt_size",
      "label": "T-Shirt Size",
      "type": "dropdown",
      "required": true,
      "options": ["S", "M", "L", "XL"],
      "order": 3
    }
  ]
}
```
Supported `type` values: `text`, `textarea`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`.

**Response `200 OK`:** `{ "success": true, "data": { "form": { ... } } }`

---

## 7. Landing Page Builder (`/api/org/events/:id/landing`)

All routes require `org` auth + event ownership.

### `GET /api/org/events/:id/landing`
Fetch (or initialize) the event's landing page configuration.

**Response `200 OK`:** `{ "success": true, "data": { "landing": { "template": "modern", "theme": { ... }, "hero": { ... }, "highlights": [], "sections": [] } } }`

### `PUT /api/org/events/:id/landing`
Update template, theme, hero, highlights, and typed sections (`about`, `schedule`, `speakers`, `sponsors`, `venue`, `faqs`, `contact`).

**Request Body:**
```json
{
  "template": "bold",
  "theme": { "primaryColor": "#7c3aed", "fontFamily": "Inter", "background": "#ffffff" },
  "hero": { "heading": "DevConf 2026", "subheading": "Build together", "bannerImage": "/uploads/..." },
  "highlights": ["Free Entry", "Hands-on Labs"],
  "sections": [
    {
      "id": "about-1",
      "type": "about",
      "enabled": true,
      "order": 1,
      "data": { "title": "About", "content": "Conference details..." }
    }
  ]
}
```

**Response `200 OK`:** `{ "success": true, "data": { "landing": { ... } } }`

---

## 8. Event Management & Analytics (`/api/org/events/:id/...`)

All routes require `org` auth + event ownership.

### `GET /api/org/events/:id/stats`
Per-event capacity, 24h/7d registration counts, and per-ticket breakdown.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "event": { "_id": "...", "name": "DevConf 2026", "slug": "devconf-2026", "status": "published" },
    "totals": {
      "totalRegistrations": 42,
      "maxRegistrations": 500,
      "totalAllocatedTickets": 500,
      "remainingSeats": 458,
      "capacityUtilizationPercent": 8,
      "registrationsLast24h": 10,
      "registrationsLast7d": 42
    },
    "ticketBreakdown": [
      { "_id": "...", "name": "General", "quantity": 500, "sold": 42, "remaining": 458, "percentSold": 8 }
    ]
  }
}
```

### `GET /api/org/events/:id/stats/timeline`
Daily registration counts and cumulative totals. **Query Params:** `days` (optional, `1–365`).

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "timeline": [{ "date": "2026-12-11", "count": 12, "cumulative": 12 }],
    "totalRegistrations": 12
  }
}
```

### `GET /api/org/events/:id/participants`
Paginated, searchable, and filterable list of event participants.

**Query Params:** `search` (matches name, email, phone, registrationId), `ticket` (ticketCategory ID), `from` (ISO date), `to` (ISO date), `page` (default `1`), `limit` (default `20`).

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "participants": [],
    "pagination": { "total": 0, "page": 1, "limit": 20, "totalPages": 1 }
  }
}
```

### `GET /api/org/events/:id/participants/export`
Download matching participants as CSV with fixed summary columns plus dynamic form-answer columns. Supports `search`, `ticket`, `from`, and `to` filters.

**Response `200 OK`:** `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="<slug>-participants.csv"`.

### `GET /api/org/events/:id/participants/:regId`
Get full details for a single participant by MongoDB `_id` or `registrationId` (`EVT-...`), along with ordered `formFields`.

**Response `200 OK`:** `{ "success": true, "data": { "participant": { ... }, "formFields": [ ... ] } }`

---

## 9. Public API (`/api/public`)

No authentication required.

### `GET /api/public/events/:slug`
Fetch public event details, ticket availability, registration state (`open | upcoming | ended | sold_out | closed | cancelled`), registration form fields, and enabled landing-page sections. Returns `404` for drafts, taken-down events, or deactivated organizations.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "event": { "_id": "...", "name": "DevConf 2026", "slug": "devconf-2026", "status": "published", "organization": { "name": "TechSpark", "logo": "", "description": "" } },
    "tickets": [{ "_id": "...", "name": "General", "description": "", "remaining": 98, "isSoldOut": false }],
    "registration": { "state": "open", "isOpen": true, "remainingSeats": 98, "registrationStart": null, "registrationEnd": null, "maxRegistrations": 500 },
    "form": { "fields": [ ... ] },
    "landing": { "template": "modern", "theme": { ... }, "hero": { ... }, "highlights": [], "sections": [] }
  }
}
```

### `POST /api/public/events/:slug/register`
Submit a free registration. Validates answers dynamically against the event form, enforces status/window/duplicate email, atomically reserves a seat, and sends a non-blocking confirmation email.

**Request Body:**
```json
{
  "ticketCategoryId": "6651...",
  "answers": {
    "full_name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+91 9876543210"
  }
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "registration": {
      "registrationId": "EVT-AB12CD",
      "createdAt": "2026-12-11T10:15:00.000Z",
      "participant": { "name": "Jane Doe", "email": "jane@example.com", "phone": "+91 9876543210" },
      "answers": { "full_name": "Jane Doe", "email": "jane@example.com", "phone": "+91 9876543210" },
      "ticketCategory": { "_id": "6651...", "name": "General", "description": "" },
      "event": { "_id": "6650...", "name": "DevConf 2026", "slug": "devconf-2026", "date": "2026-12-28T00:00:00.000Z", "startTime": "09:30", "endTime": "17:30", "venue": "Convention Center", "mode": "offline", "status": "published" }
    }
  }
}
```

**Errors:** `400` validation/closed/cancelled/window inactive, `404` event/ticket not found, `409` duplicate email or sold out.

### `GET /api/public/registrations/:registrationId`
Fetch registration confirmation details by `registrationId` (`EVT-...`).

**Response `200 OK`:** `{ "success": true, "data": { "registration": { ... } } }`

### `GET /api/public/registrations/:registrationId/ticket`
Generate and download a PNG QR code ticket for the registration.

**Response `200 OK`:** `Content-Type: image/png` binary PNG image.

---

## 10. Admin (`/api/admin`)

### `POST /api/admin/auth/login`
Authenticate an admin account (`role: 'admin'`) and set the `httpOnly` cookie. **Auth:** None (`403` for non-admin accounts).

**Request Body:** `{ "email": "admin@example.com", "password": "AdminPassword123!" }`

**Response `200 OK`:** `{ "success": true, "data": { "admin": { ... } } }`

### `GET /api/admin/stats`
Platform-wide metrics (organizations, events by status/takedown, total registrations, top events). **Auth:** `admin`.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "organizations": { "total": 2, "active": 2, "inactive": 0 },
    "events": { "total": 3, "draft": 1, "published": 2, "closed": 0, "cancelled": 0, "takenDown": 0 },
    "totalRegistrations": 45,
    "topEvents": []
  }
}
```

### `GET /api/admin/orgs`
Paginated list of organizations with event counts. **Auth:** `admin`. **Query Params:** `search`, `isActive` (`true|false`), `page`, `limit`.

**Response `200 OK`:** `{ "success": true, "data": { "organizations": [], "pagination": { ... } } }`

### `PATCH /api/admin/orgs/:id/active`
Activate or deactivate an organization (`isActive`). Deactivated orgs are blocked from logging in, using existing tokens, and exposing public event pages. **Auth:** `admin`.

**Request Body:** `{ "isActive": false }`

**Response `200 OK`:** `{ "success": true, "data": { "organization": { ... } } }`

### `GET /api/admin/events`
Paginated list of all platform events. **Auth:** `admin`. **Query Params:** `status`, `isTakenDown` (`true|false`), `search`, `page`, `limit`.

**Response `200 OK`:** `{ "success": true, "data": { "events": [], "pagination": { ... } } }`

### `PATCH /api/admin/events/:id/takedown`
Take down or restore an event (`isTakenDown`). Taken-down events return `404` on public endpoints and cannot be published. **Auth:** `admin`.

**Request Body:** `{ "isTakenDown": true }`

**Response `200 OK`:** `{ "success": true, "data": { "event": { ... } } }`
