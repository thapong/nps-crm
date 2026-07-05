# Next.js Prisma User Management Starter Design

Date: 2026-07-05
Status: Approved for specification review

## Goal

Create a reusable starter web application in the existing Next.js app. The starter provides real database-backed login and a protected user management area for future projects.

The selected stack is:

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- shadcn-style UI components
- Prisma
- MySQL

## Confirmed Scope

The first version includes:

- Login page backed by real users in MySQL
- Protected dashboard area
- User management for Admin users
- User roles: `ADMIN`, `USER`
- User statuses: `ACTIVE`, `PENDING`, `INACTIVE`, `SUSPENDED`
- User create and edit flows
- Status-based account control
- No hard delete from the UI
- Seeded default Admin user
- Magento-inspired admin theme based on the provided screenshot
- Collapsible sidebar navigation

The first version does not include:

- Public registration
- OAuth/social login
- Email verification
- Password reset email delivery
- Organization or tenant support
- Audit log UI

## Architecture

Use the existing `app` directory with App Router conventions.

Routes:

- `/login`: public login page
- `/dashboard`: protected dashboard home
- `/dashboard/users`: protected Admin user management page

Recommended route organization:

- `app/(auth)/login/page.tsx`
- `app/(dashboard)/dashboard/page.tsx`
- `app/(dashboard)/dashboard/users/page.tsx`
- `app/(dashboard)/layout.tsx`

Server-only code should live outside route components in shared modules such as `lib/auth`, `lib/session`, `lib/users`, and `lib/prisma`. Interactive forms and dialogs should be small Client Components that call Server Actions.

## Authentication And Sessions

Use custom credentials authentication:

1. User submits email and password on `/login`.
2. Server Action validates the form.
3. Server checks the user by email through Prisma.
4. Server verifies the password hash.
5. Server denies login unless status is `ACTIVE`.
6. Server creates a signed, HTTP-only session cookie.
7. User is redirected to `/dashboard`.

The session payload should contain only the minimum needed fields:

- user id
- role
- issued/expiry metadata

Session verification should be server-only. Pages, data access functions, and Server Actions must verify the current session before returning protected data or mutating users.

## Authorization

Authorization is role-based:

- `ADMIN`: can access user management and create/edit users.
- `USER`: can log in and access protected non-admin dashboard surfaces, but cannot access user management.

Server Actions for user management must check both:

- authenticated session exists
- session role is `ADMIN`

UI hiding is not enough. Every mutation must enforce authorization on the server.

## Data Model

Prisma should target MySQL.

`User` fields:

- `id`: string primary key
- `email`: unique string
- `name`: string
- `passwordHash`: string
- `role`: enum, `ADMIN` or `USER`
- `status`: enum, `ACTIVE`, `PENDING`, `INACTIVE`, or `SUSPENDED`
- `createdAt`: datetime
- `updatedAt`: datetime

Enum behavior:

- `ACTIVE`: user can sign in.
- `PENDING`: user exists but cannot sign in yet.
- `INACTIVE`: user is disabled and cannot sign in.
- `SUSPENDED`: user is blocked and cannot sign in.

No user deletion is exposed in the UI. Access is controlled by changing status.

## User Management

The `/dashboard/users` page should provide:

- User table with name, email, role, status, and last updated date
- Search by name or email
- Filter by role and status
- Create user action
- Edit user action

Create user form:

- name
- email
- password
- role
- status

Edit user form:

- name
- email
- role
- status
- optional password change

The application should prevent accidental lockout by disallowing an Admin from changing their own role away from `ADMIN` or status away from `ACTIVE` if they are the only active Admin.

## UI Design

The app should feel like an operational admin starter, not a marketing page. The visual reference is the provided Magento-style admin screenshot: orange application chrome, white icon navigation, light gray workspace, dense dashboard panels, and bright metric tiles.

Visual direction:

- compact dashboard layout
- orange top application bar
- white left sidebar with icon-first navigation
- sidebar menu can collapse and expand from a hamburger/menu button
- collapsed sidebar keeps icons visible and hides menu labels
- expanded sidebar shows icons and labels
- light gray page workspace with white panels
- thin borders and subtle shadows rather than large rounded cards
- bright dashboard KPI tiles using blue, red, cyan, purple, and yellow accents
- role and status badges
- dialogs or focused panels for create/edit
- accessible form labels and validation messages

Primary layout:

- fixed-height orange header with app logo, sidebar toggle, search icon, notification icon, and user/profile menu area
- left sidebar containing dashboard and user management navigation
- main content area with page header, summary cards, filters, and tables
- orange footer bar may be used to echo the screenshot, but it should not interfere with dashboard usability

Sidebar behavior:

- desktop default: expanded or icon rail depending on saved client preference
- collapsed state: narrow rail with icons and tooltips
- mobile: sidebar opens as an overlay sheet/drawer
- menu state is client-side UI state and should not affect authentication or authorization

Use shadcn-style primitives for:

- button
- input
- label
- form or field helpers
- table
- badge
- dialog
- select
- alert
- sheet or drawer for mobile sidebar
- tooltip for collapsed sidebar icons

Use lucide-react icons for the sidebar, header actions, and user-management controls where possible.

Tailwind 4 should remain CSS-first, following the existing global stylesheet setup.

## Error Handling

Login errors:

- invalid email/password: show generic credential error
- inactive, pending, or suspended account: show account status error
- validation errors: show field-level messages

Authorization errors:

- unauthenticated protected page access redirects to `/login`
- non-admin user management access redirects to `/dashboard` or shows forbidden state
- unauthorized Server Action calls return a safe error response

User mutation errors:

- duplicate email returns a field-level error
- invalid role/status returns validation error
- database errors return a generic failure message

## Security Notes

Passwords must be hashed before storage. Password hashes must never be returned to Client Components.

Session cookies must be:

- HTTP-only
- same-site
- secure in production
- expiring

Use server-only modules for Prisma, session verification, and password/session helpers. Return DTOs from data access functions rather than full Prisma user records.

## Seed Data

Add a Prisma seed script that creates one default Admin user.

The README should document:

- required MySQL `DATABASE_URL`
- how to run Prisma generation/migration
- how to seed the database
- default Admin credentials for local development
- instruction to change the default password before production use

## Testing And Verification

Minimum verification:

- `npm run lint`
- `npm run build`
- `npx prisma generate`
- Prisma migration applies against configured MySQL database

Manual flows:

- Admin can log in.
- Inactive, pending, and suspended users cannot log in.
- Admin can create a user.
- Admin can edit a user's role/status.
- Admin cannot accidentally remove the only active Admin.
- Non-admin user cannot access `/dashboard/users`.

## Implementation Notes

Follow the local Next.js 16 docs from `node_modules/next/dist/docs/` before writing implementation code. The relevant guidance already reviewed for this spec includes App Router project structure, layouts/pages, Server and Client Components, authentication, forms, and Route Handlers.

Prefer Server Components for data loading and small Client Components for interactive controls. Keep session checks close to protected data access and mutations.
