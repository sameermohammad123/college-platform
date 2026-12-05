# JITS five-phase delivery matrix

**Working branch:** `stabilization/phase-1-implementation`  
**Review date:** 2026-12-05

| Phase | Scope | Automated evidence | Remaining acceptance |
|---|---|---|---|
| 1. Core stabilization | API startup, environment safeguards, auth/rate limits, MongoDB integration | MongoDB-backed backend test suite passes in CI | Repeat local verification after pulling the consolidated branch |
| 2. Admin and content workflows | Colleges, departments, events, notices, facilities, faculty, placements, admissions CRM | CRUD, publishing visibility, assignment and validation integration tests | College staff acceptance with official institutional data |
| 3. Student and faculty portals | Registration/login, approval, profiles, attendance review/sync, academic records | Role isolation, student profile/password, faculty ownership and attendance tests | Confirm academic policies with JITS and run authorized user acceptance tests |
| 4. Public website and responsive UI | About, departments, placements, faculty, campus life, notices, navigation | Next.js production build and Playwright route/mobile-navigation/overflow checks at phone, tablet and desktop sizes | Human visual approval of photos, typography, touch targets, animation and official content |
| 5. Staging and deployment | Reproducible containers, MongoDB-backed staging, runtime health checks and release preparation | Docker Compose validation, backend/frontend image builds, full local stack startup, API health endpoint and public page checks in CI | Run the same stack on the user's Mac; then deploy to a real host with HTTPS, managed uploads, production secrets, backups and monitoring |

## Latest automated release gate

The CI workflow validates the whole local staging stack, not only individual image builds. It starts MongoDB, Express and Next.js through Docker Compose, checks the API health endpoint and public pages, prints container status, and always tears the stack down afterward.

## Important release boundary

CI staging is an isolated test environment. It does not prove that a public cloud deployment exists, that official JITS information is approved, or that backups and production secrets are configured. Those checks require the institution's approved content and a real deployment target.

## Local staging

Follow [STAGING_WITH_DOCKER.md](STAGING_WITH_DOCKER.md) to run the exact Compose stack locally. Do not point tests at production data. Before launch, verify admin login, admissions workflows, faculty approval, student access, attendance review, notices/uploads, MongoDB backup/restore and HTTPS.
