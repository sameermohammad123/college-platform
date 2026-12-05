# JITS local staging with Docker Compose

This starts a production-built Next.js frontend, the Express API, and an isolated MongoDB database. It is a local staging environment, not a public deployment.

## Requirements

- Docker Desktop with Docker Compose v2
- Ports 3000 and 5001 available

## Start

From the repository root, create a temporary strong secret and start the stack:

```bash
export JWT_SECRET="$(openssl rand -hex 32)"
docker compose -f docker-compose.staging.yml up --build -d
docker compose -f docker-compose.staging.yml ps
```

Open the site at http://localhost:3000 and check the API at http://localhost:5001/api/health.

To use a different frontend origin or API URL, set `CLIENT_ORIGIN` and `NEXT_PUBLIC_API_URL` before building. The frontend API URL is embedded at build time.

## Create the first admin

```bash
docker compose -f docker-compose.staging.yml exec backend sh
```

Run the seed command with your own credentials (replace the example values; never commit or share them):

\`\`\`bash
docker compose -f docker-compose.staging.yml exec -e ADMIN_NAME='JITS Administrator' -e ADMIN_EMAIL='your-admin-email@example.com' -e ADMIN_PASSWORD='your-unique-strong-password' backend npm run create-admin
\`\`\`

Use a unique password and change it if it has been exposed.

## Stop and reset

```bash
docker compose -f docker-compose.staging.yml down
```

To delete the staging database and uploaded files too (destructive):

```bash
docker compose -f docker-compose.staging.yml down -v
```

The named volumes persist MongoDB data and uploaded files between restarts. This local stack does not configure a public domain, HTTPS, cloud backups, object storage, monitoring, or production secrets management. Those remain required before public launch.
