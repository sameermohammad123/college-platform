# JITS five-phase delivery matrix

**Working branch:** `stabilization/phase-1-implementation`  
**Current review:** 2026-12-05  
**Rule:** A phase is not called production-complete until its required local/staging checks have actually been run.

| Phase | Scope | Current evidence | Remaining before sign-off |
|---|---|---|---|
| 1. Core stabilization | API startup, environment safeguards, auth/rate limits, MongoDB integration, core defects | Backend MongoDB tests pass in CI; production frontend build and Playwright responsive smoke checks pass | Repeat local verification on the user's Mac after final consolidated pull |
| 2. Admin and content workflows | Colleges, departments, events, notices, facilities, faculty, placements, admissions CRM | CRUD, publishing/visibility, assignment and selected validation flows have MongoDB integration coverage | College staff acceptance test with real JITS workflow and approved data |
| 3. Student and faculty portals | Registration/login, approval, profile, student data, attendance review/sync, faculty submissions | Automated integration coverage for role boundaries, student profile edits/password updates, faculty ownership and attendance approval/recalculation | Confirm attendance/results/hall-ticket rules with the institution and run a full acceptance test with authorized test accounts |
| 4. Public website and responsive UI | About, departments, placements, faculty, campus life, notices, navigation | Frontend production build and Chromium smoke checks across mobile/tablet/desktop; checks include routes, mobile navigation and horizontal overflow | Human visual review of real photos, typography, touch targets, animations and all content; replace unapproved external images |
| 5. Release and deployment | Repeatable staging, container build, production configuration, backups and release checks | Docker Compose staging configuration validates; backend and frontend container builds are included in CI | Run the stack locally, verify admin + portal workflows against its MongoDB, then deploy to a real host with HTTPS, managed uploads, secrets, backups and monitoring |

## Current CI evidence

- MongoDB-backed backend test suite: passing on the latest completed workflow run for the branch.
- Next.js production build: passing on the latest completed workflow run for the branch.
- Playwright responsive browser smoke checks: passing on the latest completed workflow run for the branch.
- Docker Compose configuration and both container images: validation added to the latest workflow; check the newest run before treating this as passed.

## What cannot be completed remotely

The repository can be changed and CI can validate builds, tests and containers. It cannot verify the user's local Docker Desktop, their actual MongoDB data, official JITS content approval, or a public deployment that does not yet exist. Those require the user's environment and authorized institutional details. Do not publish fabricated fees, placements, faculty profiles, accreditation claims or student records.

## Release gate

Do not merge to `main` or issue the final pull command until the latest workflow is green. After the pull, run the local staging steps in [STAGING_WITH_DOCKER.md](STAGING_WITH_DOCKER.md), then complete the visual and workflow acceptance checks above.
