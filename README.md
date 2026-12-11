# Event Management & Registration Platform

Full-stack **Event Management & Registration Platform** monorepo where organizations sign up, create events, configure free ticket categories with atomic seat capacity, design dynamic registration forms, build no-code landing pages with multiple templates, publish public links, collect registrations with QR passes and confirmation emails, and manage attendees from a dashboard (with an admin moderation console).

## Monorepo Structure

```text
.
├── server/                 # Node.js + Express + MongoDB backend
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
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/            # Axios client (withCredentials) & domain API modules
│   │   ├── components/     # Reusable UI primitives, layouts, builders, forms & management widgets
│   │   ├── context/        # Auth & Toast contexts
│   │   ├── hooks/          # Custom hooks (auth, toast, document SEO meta)
│   │   ├── pages/          # Auth, dashboard, event setup, public & admin pages
│   │   ├── routes/         # React Router & Protected/Guest route guards
│   │   └── utils/          # Validators, dynamic form rules, asset URL & date formatters
│   └── vercel.json         # SPA fallback routing for Vercel deployments
├── docs/API.md             # Complete API contract & examples
└── render.yaml             # Render monorepo deployment blueprint
```

## Tech Stack

- **Backend:** Node.js, Express, MongoDB + Mongoose, Zod, bcrypt, JWT in `httpOnly` cookie, Multer, Nodemailer, `qrcode`, Helmet, CORS, rate limiting, Jest + Supertest
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios (`withCredentials`), Recharts, Lucide icons

## Getting Started

### 1. Backend (`/server`)

```bash
cd server
cp .env.example .env
npm install
npm run seed:admin   # optional: creates admin from ADMIN_EMAIL / ADMIN_PASSWORD in .env
npm run seed:demo    # optional: seeds demo organizations, events, tickets & registrations
npm run dev
```

Run automated backend tests (requires a running MongoDB instance matching `MONGO_URI`):

```bash
cd server
npm test
```

### 2. Frontend (`/client`)

```bash
cd client
cp .env.example .env   # sets VITE_API_URL=http://localhost:5000/api
npm install
npm run dev            # runs on http://localhost:5173
```

Build the production frontend bundle:

```bash
cd client
npm run build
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

## Deployment

### Vercel (Client) + Render / Railway (Server)

1. **Deploy `/server`:**
   - Set root directory to `server`, build command `npm install`, start command `npm start`.
   - Configure environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend origin, comma-separated if multiple), and optional SMTP/admin vars from `server/.env.example`.
2. **Deploy `/client`:**
   - Included `client/vercel.json` handles React Router client-side fallback (`/(.*) -> /index.html`).
   - Set root directory to `client`, build command `npm run build`, output directory `dist`, and `VITE_API_URL=https://<your-server-domain>/api`.
   - Alternatively, deploy both services together using the root [render.yaml](./render.yaml) blueprint.
   - Note on `httpOnly` cookies: in production cross-site setups (`NODE_ENV=production`), ensure HTTPS is enabled (`SameSite=None; Secure`) and `CLIENT_URL` matches the exact frontend origin.

## Demo Video Checklist

Use this walkthrough order to showcase every core requirement and bonus feature cleanly:

- [ ] **1. Organization Auth:** Sign up a new organization with logo upload (showing preview & validation), verify automatic redirect to `/dashboard`, sign out, and log back in.
- [ ] **2. Dashboard & Wizard:** Review KPI cards, upcoming/past events, and recent registrations; launch **Create Event** (`/events/new`), complete all 4 wizard steps (details, banner/logo upload, organizer/contact, review), and submit.
- [ ] **3. Tickets & Registration Window:** Add 2+ free ticket categories (`General`, `VIP`), adjust quantities within `maxRegistrations`, and configure registration start/end dates.
- [ ] **4. Dynamic Form Builder:** Add custom fields (`dropdown`, `radio`, `checkbox`, `number` with min/max or text min/max lengths), reorder fields, and test the live **DynamicForm** preview validation.
- [ ] **5. No-Code Landing Page Builder:** Load the starter template, switch between **Modern Editorial** and **Bold Showcase** templates, customize colors/fonts, upload a hero banner or speaker avatar, reorder/toggle sections (`About`, `Schedule`, `Speakers`, `Sponsors`, `Venue`, `FAQs`, `Contact`), save, and inspect **Full Preview** (`/events/:id/preview`).
- [ ] **6. Publish & Public Registration:** Publish the event, copy the generated public URL (`/events/:slug`), open it in an incognito tab, check SEO title + rendered sections, attempt an invalid/duplicate email (verifying inline server error mapping), then submit a valid registration.
- [ ] **7. Confirmation & QR Ticket:** Inspect `/registrations/EVT-...`, copy Registration ID, and click **Download QR Ticket** to save the PNG QR pass.
- [ ] **8. Event Management & Analytics:** Open `/events/:id/manage` to inspect KPI cards, the **Recharts** Registrations-Over-Time timeline, search/filter participants, open the **Participant Detail Drawer**, and export filtered participants as CSV.
- [ ] **9. Edge States & Admin Moderation:** Close or fill ticket capacity to verify `Closed` / `Sold Out` states on the public page; sign in at `/admin/login` (`/admin`) to view platform stats, deactivate/activate an org, and take down/restore an event.
