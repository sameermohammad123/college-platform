# JITS College Platform

A standalone single-college full-stack platform for Jayamukhi Institute of Technological Sciences (JITS).

## Stack
- Frontend: Next.js App Router, React, JavaScript, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger, Lucide React
- Backend: Node.js, Express, Mongoose, MongoDB
- Authentication: JWT + bcrypt
- Uploads: Multer with local storage (use managed object storage in production)

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas

## 1. Configure environment
Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`.
Set a long random `JWT_SECRET` and your MongoDB URI. Keep real credentials in local environment files only.

## 2. Install dependencies
Open two terminals.

Backend:
```bash
cd backend
npm install
```

Frontend:
```bash
cd frontend
npm install
```

## 3. Create the first administrator
Start the backend, then run this from `backend`:
```bash
npm run create-admin
```

The seed admin is created from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`.
To reset an existing admin password, set `ADMIN_EMAIL` and a new `ADMIN_PASSWORD` in `backend/.env`, then run `npm run reset-admin`.
Never commit `.env` files or share credentials.

## 4. Run locally
Terminal 1 — backend:
```bash
cd backend
npm run dev
```

Terminal 2 — frontend:
```bash
cd frontend
npm run dev
```

Open http://localhost:3000. The backend health check is http://localhost:5001/api/health (unless `PORT` is overridden).

## Local and staging release checks

After starting MongoDB and both applications, run:
```bash
curl --fail http://localhost:5001/api/health
curl --fail http://localhost:3000/about
cd backend && MONGODB_URI=mongodb://127.0.0.1:27017/jits_college_test npm test
cd ../frontend && npm run build
```
Use a dedicated test database; never run tests against production data.

For staging/production, configure `NODE_ENV=production`, a unique `JWT_SECRET` of at least 32 characters, the staging/production `MONGODB_URI`, and exact deployed frontend origin(s) in comma-separated `CLIENT_ORIGIN`. Set `TRUST_PROXY=1` only when the app is behind exactly one trusted reverse proxy; otherwise leave it at `0`. The API rejects production startup with a weak JWT secret or localhost CORS origin. Verify the deployed API with `curl --fail https://YOUR-STAGING-API/api/health`, then exercise login, admissions chat/enquiries, admin CRUD, faculty approval, student portal, attendance review and uploads using staging-only data. Verify MongoDB backup and restore before production launch.

## Reproducible Docker staging

A local staging stack is available with Docker Compose. Follow [docs/STAGING_WITH_DOCKER.md](docs/STAGING_WITH_DOCKER.md) to start the production-built frontend, API and isolated MongoDB database. The GitHub Actions workflow validates the Compose configuration and builds both container images. This is not a public cloud deployment; domain, HTTPS, cloud backups, object storage and production secrets management still need to be configured before launch.

## Main routes
- `/` Home (redirects to About)
- `/about` About JITS
- `/departments` Colleges and departments
- `/admissions` Admissions enquiry
- `/campus-life` Campus Life
- `/placements` Placement highlights
- `/faculty` Faculty profiles
- `/admin/login` Admin login
- `/admin` Admin workspace
- `/portal` Student portal entry
- `/faculty/dashboard` Faculty workspace

## API overview
- `GET /api/health`
- `GET /api/public/site`
- `GET /api/public/departments`
- `GET /api/public/events`
- `POST /api/public/enquiries`
- `POST /api/auth/login`
- `GET /api/admin/dashboard`
- Admin CRUD routes for departments, events, notices, enquiries, colleges, faculty, placements and facilities
- Student and faculty portal endpoints under `/api/portal`

## Stabilization status
See [STABILIZATION_AUDIT.md](docs/STABILIZATION_AUDIT.md) for the current baseline findings and staged remediation plan. A GitHub source review is not a substitute for installing dependencies, running the production build, and exercising the API against a test database.

## Production checklist
- Use HTTPS and a production domain.
- Set strong, unique secrets and rotate any credential that has been exposed.
- Use managed image/object storage instead of local disk uploads.
- Configure MongoDB network access, backups and restore tests.
- Review role permissions, upload validation, rate limits, monitoring and error handling.
- Add automated tests, privacy policy, terms, accessibility and data-retention controls.
- Verify all accreditation, placement, student and institutional claims with official JITS records before publication.
