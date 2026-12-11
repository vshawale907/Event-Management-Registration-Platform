# Event Management & Registration Platform

Backend & database monorepo for an **Event Management & Registration Platform** where organizations sign up, create events, build no-code landing pages, configure dynamic registration forms, manage free ticket categories with atomic seat capacity, publish public event links, collect registrations, and manage attendees from a dashboard.

## Monorepo Structure

```text
.
├── server/                 # Node.js + Express + MongoDB backend (active)
│   ├── src/
│   │   ├── config/         # Environment & database configuration
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── middleware/     # Auth, validation, security, upload & error middleware
│   │   ├── models/         # Mongoose schemas & indexes
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Business logic & atomic DB operations
│   │   ├── utils/          # Reusable helpers (errors, tokens, responses)
│   │   └── validators/     # Zod input schemas
│   ├── tests/              # Jest + Supertest integration & unit tests
│   └── uploads/            # Local uploaded images (gitignored)
└── client/                 # Frontend (planned)
```

## Tech Stack

- **Runtime & Framework:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Validation:** Zod
- **Auth & Security:** bcrypt, JWT in `httpOnly` cookie, Helmet, CORS, rate limiting, input sanitization
- **Uploads & Media:** Multer (local `/uploads` storage)
- **Notifications & Tickets:** Nodemailer, `qrcode`
- **Testing:** Jest, Supertest

## Getting Started

```bash
cd server
cp .env.example .env
npm install
npm run seed:admin   # optional: creates admin from ADMIN_EMAIL / ADMIN_PASSWORD in .env
npm run seed:demo    # optional: seeds demo organizations, events, tickets & registrations
npm run dev
```

Run automated tests (requires a running MongoDB instance matching `MONGO_URI`):

```bash
cd server
npm test
```

## API Reference

Full endpoint documentation with request/response examples is available at [docs/API.md](./docs/API.md).

## Database Schema

MongoDB stores flexible per-event structures (dynamic form fields, registration answer maps, and no-code landing-page sections) alongside relational references (`org`, `event`, `ticketCategory`) and compound/unique indexes for fast lookups and duplicate prevention.

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : "owns"
    EVENT ||--o{ TICKET_CATEGORY : "defines"
    EVENT ||--|| REGISTRATION_FORM : "configures"
    EVENT ||--|| LANDING_PAGE : "renders"
    EVENT ||--o{ REGISTRATION : "collects"
    TICKET_CATEGORY ||--o{ REGISTRATION : "allocates"

    ORGANIZATION {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logo
        string description
        string role "org or admin"
        boolean isActive
        date createdAt
        date updatedAt
    }

    EVENT {
        ObjectId _id PK
        ObjectId org FK
        string name
        string slug UK "unique sparse"
        string description
        string category
        date date
        string startTime
        string endTime
        string venue
        string mode "online or offline"
        object organizer "name, email, phone"
        object contact "email, phone"
        string banner
        string logo
        array images
        string videoUrl
        string status "draft, published, closed, cancelled"
        date registrationStart
        date registrationEnd
        number maxRegistrations
        number registrationsCount
        boolean isTakenDown
        date createdAt
        date updatedAt
    }

    TICKET_CATEGORY {
        ObjectId _id PK
        ObjectId event FK
        string name
        string description
        number quantity
        number sold
        date createdAt
        date updatedAt
    }

    REGISTRATION_FORM {
        ObjectId _id PK
        ObjectId event UK
        array fields "key, label, type, required, options, placeholder, validation, order"
        date createdAt
        date updatedAt
    }

    LANDING_PAGE {
        ObjectId _id PK
        ObjectId event UK
        string template
        object theme "primaryColor, fontFamily, background"
        object hero "heading, subheading, bannerImage"
        array highlights
        array sections "id, type, enabled, order, data"
        date createdAt
        date updatedAt
    }

    REGISTRATION {
        ObjectId _id PK
        ObjectId event FK
        ObjectId ticketCategory FK
        string registrationId UK
        mixed answers "keyed by field key"
        object participant "name, email, phone"
        date createdAt
    }
```

### Key Indexes & Constraints

- **`Organization`:** unique index on `email`.
- **`Event`:** unique sparse index on `slug` (allows multiple drafts without slugs while enforcing uniqueness once published); compound indexes on `(org, createdAt)`, `(org, status)`, and `(status, isTakenDown)`.
- **`TicketCategory`:** index on `event`.
- **`RegistrationForm` & `LandingPage`:** unique index on `event` (one-to-one per event).
- **`Registration`:** unique index on `registrationId`, unique compound index on `(event, participant.email)` to prevent duplicate registrations per event, compound indexes on `(event, createdAt)`, `(event, ticketCategory, createdAt)`, `(event, participant.name)`, `(event, participant.phone)`, and a text index on `participant.name`, `participant.email`, `participant.phone`.

## Assumptions

- **CommonJS in `/server`:** The backend uses CommonJS (`require`/`module.exports`) for straightforward compatibility with Jest + Supertest without experimental ESM flags.
- **Free-only registrations:** All ticket categories are free (`price = 0`); no payment gateway integration is included.
- **Single-organization accounts:** Each authenticated organization account manages only its own events and resources (`req.org`); cross-org resource access returns `404` to avoid leaking resource existence.
- **Local file storage:** Uploaded logos, banners, and gallery images are stored locally under `server/uploads` for development/evaluation rather than external object storage.
- **MongoDB for flexible schemas:** Event landing-page sections and dynamic registration form definitions/answers vary per event, making MongoDB embedded documents and `Mixed` answer maps a natural fit.
