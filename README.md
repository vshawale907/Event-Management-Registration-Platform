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

> Setup instructions will expand as phases progress.

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

## Database Schema

_To be added in Phase 2._

## Assumptions

- **CommonJS in `/server`:** The backend uses CommonJS (`require`/`module.exports`) for straightforward compatibility with Jest + Supertest without experimental ESM flags.
- **Free-only registrations:** All ticket categories are free (`price = 0`); no payment gateway integration is included.
- **Single-organization accounts:** Each authenticated organization account manages only its own events and resources (`req.org`); cross-org resource access returns `404` to avoid leaking resource existence.
- **Local file storage:** Uploaded logos, banners, and gallery images are stored locally under `server/uploads` for development/evaluation rather than external object storage.
- **MongoDB for flexible schemas:** Event landing-page sections and dynamic registration form definitions/answers vary per event, making MongoDB embedded documents and `Mixed` answer maps a natural fit.
