# Buildemics Student Directory

A public directory for student research and projects, built with Next.js and PostgreSQL.

## Local setup

Install Node.js 24 and start Docker Desktop. From the repository root, run:

```bash
npm ci
cp .env.example .env
docker compose up -d --wait
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000. PostgreSQL is available at `127.0.0.1:5433`.

## Local commands

- `npm run lint` checks the app with ESLint.
- `npm run build` builds the production app.
- `docker compose ps` shows database health.
- `docker compose down` stops the database and preserves its data.