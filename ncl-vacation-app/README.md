# Norwegian Prima Vacation Tracker

Shared trip tracker for Liz and Bryce. Anyone with the exact site URL can view and edit. There is no login.

## Local development

1. Start Postgres:

```bash
docker start ncl-vacation-pg
```

If the container does not exist yet:

```bash
docker run --name ncl-vacation-pg -e POSTGRES_PASSWORD=nclvacation -e POSTGRES_DB=ncl_vacation -p 54329:5432 -d postgres:16
```

2. Copy `.env.example` to `.env.local` and keep the local `DATABASE_URL`.
3. Push the schema and seed the migrated trip:

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

The first page load also creates tables and seeds the 29 migrated expenses if the database is empty.

## Vercel deploy

1. Create a Vercel project with this folder as the root: `ncl-vacation-app`.
2. Add Neon Postgres from the Vercel Marketplace. Hobby plans can use Neon.
3. Confirm `DATABASE_URL` is set for Production, Preview, and Development.
4. Deploy. The app creates tables and seeds the migrated trip on first load if needed.

Anyone who has the deployed URL can open and update the tracker.
