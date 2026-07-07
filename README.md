# Web Application Starter

Reusable Next.js starter with Prisma/MySQL login, protected dashboard, user management, CRM leads, roles, statuses, and a Magento-inspired admin theme with a collapsible sidebar.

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

## CRM Leads

Lead pages:

- `/dashboard/leads` for the lead list, filters, and create/edit actions.
- `/dashboard/leads/[id]` for the lead detail view, activity timeline, and image uploads.

Ownership rules:

- `ADMIN` sees all leads.
- `USER` sees only the leads they created.

Supported lead statuses:

- `NEW`
- `CONTACTED`
- `QUALIFIED`
- `LOST`
- `CONVERTED`

Supported activity types:

- `NOTE`
- `CALL`
- `EMAIL`
- `MEETING`

Lead images are stored under `public/uploads/leads/[leadId]/` and served through `/api/leads/[id]/images`.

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
`npm test`, `npm run lint`, `npm run build`, and `npx prisma generate` are the current verification commands for the finished starter.
