# Web Application Starter

Reusable Next.js starter with Prisma/MySQL login, protected dashboard, user management, roles, statuses, and a Magento-inspired admin theme with a collapsible sidebar.

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- shadcn-style local UI primitives
- Prisma 7
- MySQL / MariaDB adapter
- jose HTTP-only session cookie
- bcryptjs password hashing
- Vitest unit tests

## Environment

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Set these values:

```env
DATABASE_URL="mysql://user:password@localhost:3306/wep_application"
SESSION_SECRET="replace-with-at-least-32-random-characters"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="Admin123!@#"
SEED_ADMIN_NAME="System Admin"
```

Change the seeded password before production use.

## Setup

Install dependencies:

```bash
npm install
```

Generate Prisma Client:

```bash
npx prisma generate
```

Create the MySQL database, then run the first migration:

```bash
npx prisma migrate dev --name init
```

Seed the default Admin:

```bash
npm run db:seed
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/dashboard`; unauthenticated users are sent to `/login`.

## Auth And Roles

Roles:

- `ADMIN`: can access User Management and create/edit users.
- `USER`: can access protected dashboard pages but not User Management.

Statuses:

- `ACTIVE`: can sign in.
- `PENDING`: cannot sign in yet.
- `INACTIVE`: disabled.
- `SUSPENDED`: blocked.

Users are not hard-deleted from the UI. Admins control access through status changes.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm test
npm run db:seed
```

## Verification

Run:

```bash
npm test
npm run lint
npm run build
npx prisma generate
```

`npx prisma migrate dev --name init` requires a reachable MySQL database configured by `DATABASE_URL`.
