# Node.js JavaScript Boilerplate

A modern Node.js boilerplate with Express.js and ES modules support.

## Setup

1. Copy `.env.example` to `.env` and fill values.
2. Select your database in `.env` via `DB_TYPE`.
3. Optional: set `USE_PRISMA=true` to use Prisma instead of native drivers and define `DATABASE_URL`.

### Database
- MySQL/PostgreSQL (native): run `npm run init-schema` to create tables.
- Prisma: run `npm run prisma:generate` then `npm run prisma:db-push` to create tables.
