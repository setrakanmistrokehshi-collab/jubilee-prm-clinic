# Jubilee Clinic PRM

A production-oriented MERN Patient Relationship Management application preserving the original patient flow, WhatsApp inbox, scheduling, billing, campaigns, doctor management, reports, search, dark mode, responsive layout, and toast/modal workflows.

## Project structure

```text
jubilee-clinic-prm/
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── context/
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── backend/
│   └── src/
│       ├── config/
│       ├── models/
│       ├── routes/
│       ├── controllers/
│       ├── middleware/
│       ├── utils/
│       ├── server.js
│       └── seed.js
├── api/index.js
├── vercel.json
├── render.yaml
└── SECURITY.md
```

## Run locally

Requirements: Node.js 22+, npm 10+, and MongoDB.

1. Copy `backend/.env.example` to `backend/.env` and set all required values.
2. Generate a 64-character hex encryption key: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
3. Set `SEED_ADMIN_*` to a unique first administrator identity and strong password.
4. Run `npm run install:all`, `npm run seed`, and `npm run dev`.
5. Open `http://localhost:5173`. 

The seed script creates the administrator only when it does not exist. Set `SEED_DEMO_DATA=true` only for a disposable development database. The seed adds the original fictional patient/doctor/message roster and the three named invoices.

## Project maintenance

The frontend and backend are independent npm projects:

```text
client/package.json + client/package-lock.json
backend/package.json + backend/package-lock.json
```

Run root convenience commands or work inside each project:

```bash
npm run install:all
npm run dev
npm run build
npm run seed
npm run audit

cd client && npm ci && npm run dev
cd backend && npm ci && npm run dev
```

## Endpoint authorization

All operational API routes require an authenticated HttpOnly session. `POST /api/auth/login`, `GET /api/health`, and the WhatsApp webhook routes are intentionally public; the webhook POST is protected by HMAC signature verification.

| Role | Access |
|---|---|
| Admin | All clinic, billing, reporting, user, and audit operations |
| Doctor | Assigned patients and appointments, clinical notes/vitals, schedule, and own reports |
| Receptionist | Patient flow, appointments, billing, messages, campaigns, and schedule |
| Nurse | Patient and appointment views plus vital updates |

Sensitive delete, ban, and role changes require password re-authentication. Authentication and authorization are enforced by each router as well as by the application entry point.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `MONGODB_URI` | Yes | MongoDB Atlas/local connection string |
| `JWT_SECRET` | Yes | 32+ character signing secret |
| `ENCRYPTION_KEY` | Yes | 64-character hex AES-256-GCM key |
| `CLIENT_ORIGIN` | Yes | Exact comma-separated frontend origins |
| `COOKIE_SAME_SITE` | Yes | `lax` for same-site or `none` for cross-site HTTPS |
| `COOKIE_SECURE` | Yes | `true` in production |
| `SEED_ADMIN_NAME/EMAIL/PASSWORD` | Seed only | Initial admin provisioning |
| `SEED_DEMO_DATA` | No | Set `true` only for demo seeding |
| `WHATSAPP_TOKEN` | Production send | Meta access token |
| `WHATSAPP_PHONE_ID` | Production send | Meta phone number ID |
| `WHATSAPP_VERIFY_TOKEN` | Yes for webhook | Meta webhook verification token |
| `WHATSAPP_APP_SECRET` | Yes for webhook | HMAC signature verification secret |
| `VITE_API_URL` | Cross-origin only | API origin; leave blank for local proxy |

Never commit `.env` files. Rotate secrets after any suspected exposure.

## WhatsApp Cloud API

1. Create a Meta app and add WhatsApp.
2. Add a phone number and copy its Phone Number ID.
3. Create an access token and set `WHATSAPP_TOKEN`.
4. Set `WHATSAPP_VERIFY_TOKEN` and `WHATSAPP_APP_SECRET`.
5. Configure webhook callback `https://<api-host>/api/webhooks/whatsapp` and subscribe to `messages`.
6. Register the allowlisted templates `well_child_reminder`, `annual_recall`, and `flu_shot_drive` with Meta.

The API rejects unknown templates and validates Nigerian `234` phone numbers. Development can simulate sends only while credentials are absent; production fails closed.

## Deploy

### Vercel (default)

- Import the repository, use the repository root, and deploy with the included `vercel.json`. It builds the client from `client/dist` and exposes the API from `api/index.js`.
- Set backend variables in the Vercel project environment.
- For separate frontend and API projects, set `VITE_API_URL` on the frontend to the API HTTPS origin without a trailing slash.
- Set `CLIENT_ORIGIN` on the API project to the exact frontend origin (or a comma-separated list), with `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true`.
- Keep the API project's root directory set to the repository root. A `backend` root directory does not contain `api/index.js`.

### Render

- Create a Blueprint from `render.yaml` and set the secret variables marked `sync: false`.
- Set `CLIENT_ORIGIN` to the exact Vercel/frontend origin.
- Deploy `backend/` as the Node service and use `/api/health` as the health check.

## Security audit

```bash
npm audit --audit-level=high
```

Run OWASP ZAP against a staging deployment. Authenticate through `/login`, scan only test data, and verify:

- no High/Medium findings;
- CSP, HSTS, frame denial, nosniff, referrer policy, permissions policy;
- CORS rejects unknown origins;
- login and send/broadcast limits respond with `ERR_RATE_LIMITED`;
- invalid webhook signatures are rejected;
- protected endpoints return 401/403 as appropriate.

## MongoDB backup

Use MongoDB Atlas continuous backups with point-in-time restore, encrypted snapshots, a tested restore procedure, and alerts for backup failures. Store restore evidence outside the application. Database credentials and backups must be restricted to operations staff.

## Verification checklist

### Security

- [x] Helmet CSP/HSTS/frame/referrer/permissions headers
- [x] Exact-origin CORS with credentials
- [x] HTTPS enforcement in production
- [x] HttpOnly JOSE HS256 cookie; no browser token storage
- [x] Argon2id password hashing (64 MiB, cost 3, parallelism 4)
- [x] Login lockout/rate limiting
- [x] RBAC for admin, doctor, receptionist, nurse
- [x] Zod validation and unknown-field rejection
- [x] Mongo sanitization and safe query construction
- [x] HTML sanitization
- [x] AES-256-GCM PII encryption and phone hash
- [x] Immutable audit log for sensitive actions
- [x] Patient soft delete
- [x] WhatsApp signature verification and idempotency
- [x] Template allowlist and recipient limits
- [x] Global, login, send, broadcast, and search limits
- [x] Dependency audit with zero high/critical findings

### Functional

- [ ] Login and session refresh
- [ ] Create patient and auto-create invoice
- [ ] Move patient through flow stages
- [ ] Send WhatsApp message
- [ ] Collect payment and generate receipt
- [ ] Export PDF and Excel reports
- [ ] Admin create, role-change, and ban user
- [ ] Verify doctor/nurse/receptionist permissions
- [ ] Confirm mobile navigation and dark mode
