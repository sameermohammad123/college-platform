# JITS Stabilization Audit — Baseline

**Repository:** `sameermohammad123/college-platform`  
**Baseline branch:** `main`  
**Working branch:** `stabilization/phase-1-baseline`  
**Review type:** GitHub source inspection (read-only review of application behavior; no live database or local runtime access)

## Confirmed repository structure

- `frontend/`: Next.js 14 App Router, React 18, JavaScript, Tailwind CSS, Framer Motion and GSAP.
- `backend/`: Express 4, Mongoose 8, JWT authentication, role middleware, upload routes and MongoDB models.
- Public website routes include About, departments, admissions, campus life, faculty, news, placements and admin/portal entry points.
- Backend data models include administrators, colleges, departments, enquiries, events, facilities, faculty, notices, placements, portal users, faculty records and chat conversations.

## Findings

### P0 — Must verify before production

1. **No automated test suite or CI workflow is present in the repository tree.** A source review cannot prove that frontend builds or backend routes run successfully. Add repeatable build, lint and API smoke-test commands before feature expansion.
2. **Authorization is coarse-grained.** The backend currently has `super_admin` and `editor` roles. Editor access includes broad content operations and student management, while the admissions support staff account is also created as an editor. Introduce least-privilege roles and test every protected route before using real student or admissions data.
3. **Public admissions conversation access is keyed by a browser-generated session ID.** The public GET route returns messages for that ID without a separate visitor verification mechanism. Treat the ID as a bearer secret and add stronger, rate-limited visitor-session controls before production.
4. **Upload validation needs hardening.** The general upload route checks filename extensions; profile-photo upload checks the supplied MIME type. Neither check alone verifies file content. Add content-signature validation, safe storage names, download/content headers and production object storage before accepting public-facing documents.

### P1 — Reliability and correctness

1. **Admissions chat route wiring is internally consistent in the current source.** The visitor UI uses `/public/assistant-conversations/:sessionId`; Express mounts public routes at `/api/public`; the admin inbox uses `/admin/assistant-conversations?channel=admissions`. The backend writes `channel: "admissions"` on each visitor message. End-to-end delivery still requires a live test with the same running backend and MongoDB instance.
2. **Dashboard chat totals are broader than the admissions inbox.** The dashboard count uses all `ChatConversation` documents, while the inbox filters to `channel=admissions`. Label or split these metrics to avoid confusing totals.
3. **The README previously pointed to port 5000 for the health check, but the backend defaults to port 5001.** Corrected in this branch.
4. **The frontend exposes a `lint` script (`next lint`), but the declared frontend devDependencies do not include ESLint.** Verify the lockfile and run lint; add the compatible ESLint packages/config only if the command currently fails.
5. **There is no root package.json.** Install and run frontend/backend commands from their respective folders.

### P2 — Maintainability

1. Some backend route and portal code is compressed into very long lines, making review and debugging harder. Reformat only when touching those files; avoid broad formatting-only churn.
2. The root tree contains two unexpected empty files named `jits-college-backend@1.0.0` and `nodemon`. They are not imported by the application. Confirm their origin before deleting them.
3. Add request validation schemas, structured logs with request IDs, health/readiness checks, database backup/restore procedures and accessibility checks.

## Staged implementation plan

### Stage 1 — Baseline and safe reliability
- Correct setup documentation and health-check port.
- Verify frontend install/build/lint and backend startup/health against a non-production database.
- Add automated smoke tests and CI only after local commands are known to pass.
- Preserve existing page routes, admin CRUD and chat behavior.

### Stage 2 — Security and data integrity
- Add least-privilege roles: super admin, admissions staff, content editor, placement officer and faculty.
- Protect visitor chat sessions with scoped tokens, expiry and rate limiting.
- Validate uploaded file contents, limits and storage behavior.
- Add validation and audit logging for sensitive admin actions.

### Stage 3 — Repair and verify existing workflows
- Test enquiry submission and admin review.
- Test admissions chat visitor → database → admin inbox → staff reply → visitor refresh.
- Test faculty profiles, placements, notices, facilities and admin CRUD.
- Test student/faculty login and portal access boundaries.

### Stage 4 — Complete college platform
- Build admissions CRM and application tracking.
- Complete student academic workflows (attendance, results, timetable, hall tickets).
- Complete faculty academic workflows with approval and publishing controls.
- Add reports, notifications, backups and operational monitoring.

### Stage 5 — Premium experience
- Refine cinematic public pages, performance, responsive behavior, SEO, accessibility and verified institutional content.
- Add real-time chat transport (e.g. WebSocket) only after HTTP delivery is reliable.

## Verification still required

This audit did not execute `npm install`, `npm run build`, `npm run lint`, start Express, connect to MongoDB, or perform browser/API end-to-end tests. Do not treat any workflow as production-verified until those checks pass on a test environment.
