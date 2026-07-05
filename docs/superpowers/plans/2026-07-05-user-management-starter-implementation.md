# User Management Starter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reusable Next.js starter with MySQL-backed Prisma auth, login, protected dashboard, Admin user management, and a Magento-inspired collapsible admin shell.

**Architecture:** Server Components load protected data through server-only modules. Client Components are limited to interactive forms, dialogs, and sidebar state. Server Actions own login/logout/user mutations and enforce authentication plus Admin authorization before touching Prisma.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS 4, Prisma MySQL, jose sessions, bcryptjs passwords, zod validation, Radix/shadcn-style UI primitives, lucide-react icons, Vitest unit tests.

---

## File Structure

- `prisma/schema.prisma`: MySQL schema with `User`, `Role`, and `UserStatus`.
- `prisma/seed.ts`: Creates default Admin user from environment variables.
- `.env.example`: Documents MySQL and session/admin seed variables.
- `lib/prisma.ts`: Singleton Prisma client, server-only.
- `lib/session.ts`: Signed HTTP-only cookie creation, reading, and clearing.
- `lib/password.ts`: Password hash and verify helpers.
- `lib/validation/auth.ts`: Login schema and state types.
- `lib/validation/users.ts`: Create/edit user schemas and state types.
- `lib/auth.ts`: Current session/user helpers and Admin guard.
- `lib/users.ts`: User DTO queries and Admin-only mutation helpers.
- `app/(auth)/login/page.tsx`: Public login screen.
- `app/(auth)/login/login-form.tsx`: Client form using `useActionState`.
- `app/(auth)/actions.ts`: Login action.
- `app/(dashboard)/layout.tsx`: Protected admin shell.
- `app/(dashboard)/dashboard/page.tsx`: Dashboard landing page with KPI tiles.
- `app/(dashboard)/dashboard/users/page.tsx`: Admin-only user list.
- `app/(dashboard)/dashboard/users/user-dialogs.tsx`: Client create/edit dialogs.
- `app/(dashboard)/dashboard/users/actions.ts`: User management Server Actions.
- `components/admin/admin-shell.tsx`: Orange header, collapsible sidebar, responsive drawer.
- `components/admin/nav-data.ts`: Sidebar menu items.
- `components/ui/*.tsx`: Local shadcn-style primitives.
- `tests/auth.test.ts`: Unit tests for auth validation and session/password helpers.
- `tests/users.test.ts`: Unit tests for user validation and lockout guard helpers.
- `README.md`: Setup, migration, seed, and credentials docs.

## Task 1: Tooling And Dependencies

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `vitest.config.ts`

- [ ] **Step 1: Install dependencies**

Run:

```powershell
npm install @prisma/client bcryptjs jose zod server-only lucide-react class-variance-authority clsx tailwind-merge @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-tooltip @radix-ui/react-label
npm install -D prisma vitest tsx @types/bcryptjs
```

Expected: npm updates `package.json` and `package-lock.json`.

- [ ] **Step 2: Add test script and Vitest config**

Add `test` script:

```json
"test": "vitest run"
```

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
```

- [ ] **Step 3: Verify baseline tests command**

Run:

```powershell
npm test -- --passWithNoTests
```

Expected: command exits 0 while there are no tests yet.

## Task 2: Prisma Schema And Seed

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `.env.example`
- Modify: `package.json`

- [ ] **Step 1: Add Prisma schema**

Create `prisma/schema.prisma` with MySQL datasource, Prisma client generator, `Role`, `UserStatus`, and `User`.

- [ ] **Step 2: Add seed script**

Create `prisma/seed.ts` that hashes `SEED_ADMIN_PASSWORD` and upserts `SEED_ADMIN_EMAIL` as an active Admin.

- [ ] **Step 3: Add Prisma package config**

Add:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

- [ ] **Step 4: Verify Prisma generate**

Run:

```powershell
npx prisma generate
```

Expected: Prisma client generated without requiring a live database connection.

## Task 3: Auth And User Domain Tests

**Files:**
- Create: `tests/auth.test.ts`
- Create: `tests/users.test.ts`
- Create: `lib/validation/auth.ts`
- Create: `lib/validation/users.ts`
- Create: `lib/users-policy.ts`

- [ ] **Step 1: Write failing auth tests**

Tests should assert:

- login schema normalizes lowercase trimmed email
- invalid email fails
- short password fails
- session payload rejects invalid roles/status-like values

- [ ] **Step 2: Run auth tests and verify RED**

Run:

```powershell
npm test -- tests/auth.test.ts
```

Expected: FAIL because validation modules do not exist yet.

- [ ] **Step 3: Implement auth validation**

Create `lib/validation/auth.ts` with `loginSchema`, `LoginActionState`, and `sessionPayloadSchema`.

- [ ] **Step 4: Write failing user policy tests**

Tests should assert:

- create user schema accepts `ADMIN`/`USER`
- create user schema accepts `ACTIVE`, `PENDING`, `INACTIVE`, `SUSPENDED`
- edit user schema allows optional blank password
- `canChangeOwnAdminAccess` rejects removing the only active Admin

- [ ] **Step 5: Run user tests and verify RED**

Run:

```powershell
npm test -- tests/users.test.ts
```

Expected: FAIL because user validation/policy modules do not exist yet.

- [ ] **Step 6: Implement user validation and policy**

Create `lib/validation/users.ts` and `lib/users-policy.ts`.

- [ ] **Step 7: Verify GREEN**

Run:

```powershell
npm test
```

Expected: all tests pass.

## Task 4: Server Auth Foundation

**Files:**
- Create: `lib/prisma.ts`
- Create: `lib/password.ts`
- Create: `lib/session.ts`
- Create: `lib/auth.ts`

- [ ] **Step 1: Implement server-only Prisma client**

Create singleton Prisma client guarded by `server-only`.

- [ ] **Step 2: Implement password helpers**

Create `hashPassword(password)` and `verifyPassword(password, hash)` using `bcryptjs`.

- [ ] **Step 3: Implement session helpers**

Use `jose` to sign and verify session payloads. Store cookie name `starter_session`.

- [ ] **Step 4: Implement auth guards**

Create helpers:

- `getSession()`
- `requireSession()`
- `requireAdmin()`
- `getCurrentUser()`

- [ ] **Step 5: Verify tests and lint**

Run:

```powershell
npm test
npm run lint
```

Expected: both exit 0.

## Task 5: UI Primitives And Theme

**Files:**
- Modify: `app/globals.css`
- Create: `lib/utils.ts`
- Create: `components/ui/button.tsx`
- Create: `components/ui/input.tsx`
- Create: `components/ui/label.tsx`
- Create: `components/ui/badge.tsx`
- Create: `components/ui/table.tsx`
- Create: `components/ui/dialog.tsx`
- Create: `components/ui/select.tsx`
- Create: `components/ui/tooltip.tsx`
- Create: `components/ui/alert.tsx`

- [ ] **Step 1: Add shadcn-style utilities**

Create `cn()` using `clsx` and `tailwind-merge`.

- [ ] **Step 2: Add Tailwind 4 theme tokens**

Update CSS variables for orange header, neutral workspace, sidebar, and semantic status colors.

- [ ] **Step 3: Add UI primitives**

Add local shadcn-style primitives with 8px-or-less rounded corners and accessible labels/roles from Radix where needed.

- [ ] **Step 4: Verify lint**

Run:

```powershell
npm run lint
```

Expected: exits 0.

## Task 6: Login Flow

**Files:**
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/login/login-form.tsx`
- Create: `app/(auth)/actions.ts`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Implement login action**

Validate form with `loginSchema`, fetch user by email, reject non-active users, verify password, set session, redirect to `/dashboard`.

- [ ] **Step 2: Implement login UI**

Use an orange-accented admin login screen matching the app chrome without a marketing hero.

- [ ] **Step 3: Redirect root**

Make `/` redirect to `/dashboard`.

- [ ] **Step 4: Verify build reaches auth pages**

Run:

```powershell
npm run lint
```

Expected: exits 0.

## Task 7: Collapsible Admin Shell And Dashboard

**Files:**
- Create: `components/admin/nav-data.ts`
- Create: `components/admin/admin-shell.tsx`
- Create: `app/(dashboard)/layout.tsx`
- Create: `app/(dashboard)/dashboard/page.tsx`

- [ ] **Step 1: Implement nav data**

Include Dashboard and Users entries with lucide icons.

- [ ] **Step 2: Implement client shell**

Build orange top bar, hamburger sidebar toggle, collapsible white icon rail, tooltips in collapsed mode, and mobile drawer behavior.

- [ ] **Step 3: Protect dashboard layout**

Call `requireSession()` in the dashboard layout and pass current user data into shell.

- [ ] **Step 4: Build dashboard page**

Render KPI tiles for total users, active users, pending users, and suspended users using bright screenshot-inspired colors.

- [ ] **Step 5: Verify lint**

Run:

```powershell
npm run lint
```

Expected: exits 0.

## Task 8: User Management

**Files:**
- Create: `lib/users.ts`
- Create: `app/(dashboard)/dashboard/users/page.tsx`
- Create: `app/(dashboard)/dashboard/users/user-dialogs.tsx`
- Create: `app/(dashboard)/dashboard/users/actions.ts`

- [ ] **Step 1: Implement user data access**

Create DTO list/count helpers and Admin-only create/edit helpers. Exclude `passwordHash` from DTOs.

- [ ] **Step 2: Implement Server Actions**

Create actions for user creation, profile/role/status edit, optional password update, and logout.

- [ ] **Step 3: Implement user table**

Render search/filter form, role/status badges, and dense table matching admin theme.

- [ ] **Step 4: Implement create/edit dialogs**

Use Client Components for modal state and Server Actions for submission.

- [ ] **Step 5: Verify tests and lint**

Run:

```powershell
npm test
npm run lint
```

Expected: both exit 0.

## Task 9: Documentation And Final Verification

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Document setup**

Document:

- `DATABASE_URL`
- `SESSION_SECRET`
- seed Admin environment variables
- `npm install`
- `npx prisma generate`
- `npx prisma migrate dev --name init`
- `npm run db:seed`
- `npm run dev`

- [ ] **Step 2: Final verification**

Run:

```powershell
npm test
npm run lint
npm run build
npx prisma generate
```

Expected: all commands exit 0, except MySQL migration is documented but not run unless a database URL is configured.

---

## Self-Review

Spec coverage:

- Real MySQL Prisma auth: Tasks 2, 4, 6.
- Login page: Task 6.
- Protected dashboard: Task 7.
- User management with roles/statuses and no delete: Tasks 3, 8.
- Magento-inspired theme and collapsible sidebar: Tasks 5, 7.
- Documentation and verification: Task 9.

No placeholders remain. Type names are shared across validation, session, auth, users, and UI tasks.
