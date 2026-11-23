# JITS College Platform

A standalone single-college full-stack starter for Jayamukhi Institute of Technological Sciences (JITS).

## Stack
- Frontend: Next.js App Router, React, JavaScript, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger, Lucide React
- Backend: Node.js, Express, Mongoose, MongoDB
- Auth: JWT + bcrypt
- Uploads: Multer (local uploads directory; use object storage for production)

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas

## 1. Configure environment
Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`.
Set a long random `JWT_SECRET` and your MongoDB URI.

## 2. Install dependencies
Open two terminals:

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

## 3. Create the first administrator
Start the backend, then run this from `backend`:

```bash
npm run create-admin
```

The default seed admin is created from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`.
Change the password immediately and never commit `.env`.

## 4. Run locally
Terminal 1:
```bash
cd backend
npm run dev
```

Terminal 2:
```bash
cd frontend
npm run dev
```

Open http://localhost:3000. Backend health check: http://localhost:5000/api/health

## Main routes
- `/` Home
- `/about` About JITS
- `/departments` Departments
- `/admissions` Admissions enquiry
- `/campus-life` Campus Life (overview, events, sports & recreation, student clubs)
- `/admin/login` Admin login
- `/admin` Admin content dashboard

## API overview
- `GET /api/public/site`
- `GET /api/public/departments`
- `GET /api/public/events`
- `POST /api/public/enquiries`
- `POST /api/auth/login`
- `GET /api/admin/dashboard`
- CRUD `/api/admin/departments`
- CRUD `/api/admin/events`
- `GET /api/admin/enquiries`

All demo text, photos, statistics, placement figures and historical milestones must be verified and replaced with official JITS information before launch.

## Production checklist
- Use HTTPS and a production domain.
- Set secure, strong secrets and rotate credentials.
- Use a managed image/object storage provider instead of local disk uploads.
- Configure MongoDB network access and backups.
- Add rate limiting, monitoring, email delivery, CSRF/origin controls as appropriate.
- Review privacy policy, terms, accessibility and data retention.
- Do not publish unverified accreditation, placement or student data.
