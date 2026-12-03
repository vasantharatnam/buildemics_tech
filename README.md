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
## Student accounts

Generate a signing secret with `openssl rand -hex 32` and set it as `JWT_SECRET` in your local `.env`. Each environment needs its own secret. Visit `/login` to create an account. The signed session cookie expires after seven days, and signing out revokes that session in PostgreSQL. Drafts are private to their owners.

Email addresses are unverified login identifiers. Add sign-in and registration rate limiting before the public launch.
