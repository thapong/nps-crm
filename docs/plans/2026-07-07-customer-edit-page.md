# Customer Edit Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn customer edit into a full page at `/dashboard/customers/[id]/edit` that can edit the complete customer profile and still manage contacts, ship-to locations, and quotation defaults.

**Architecture:** Reuse the existing customer form and customer detail data model. Keep the current view page intact, add a dedicated edit route, and make the shared tab navigation aware of the current base path so the same workspace tabs can work on either the view or edit page.

**Tech Stack:** Next.js App Router, React client components, Tailwind CSS, shadcn/ui, Prisma-backed server actions.

---

### Task 1: Make the customer form reusable outside the dialog

**Files:**
- Modify: `app/(dashboard)/dashboard/customers/customer-dialogs.tsx`
- Test: `tests/customer-detail-nav.test.ts`

**Step 1: Write the failing test**

```ts
expect(buildCustomerDetailTabHref("CU-1", "ship-to", "/dashboard/customers/CU-1/edit"))
  .toBe("/dashboard/customers/CU-1/edit?tab=ship-to");
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/customer-detail-nav.test.ts`
Expected: FAIL because the helper still hard-codes the view route.

**Step 3: Write minimal implementation**

- Export the shared `CustomerForm`
- Add a tab href helper that accepts an optional base path

**Step 4: Run test to verify it passes**

Run: `npm test -- tests/customer-detail-nav.test.ts`
Expected: PASS

### Task 2: Add the customer edit page

**Files:**
- Create: `app/(dashboard)/dashboard/customers/[id]/edit/page.tsx`
- Create: `app/(dashboard)/dashboard/customers/[id]/edit/customer-edit-form.tsx`
- Modify: `app/(dashboard)/dashboard/customers/[id]/customer-detail-nav.tsx`

**Step 1: Write the failing test**

```ts
// Navigation links on the edit page should stay under /edit.
```

**Step 2: Run test to verify it fails**

Run: `npm test -- tests/customer-detail-nav.test.ts`
Expected: FAIL until the helper supports a base path.

**Step 3: Write minimal implementation**

- Render the full customer edit form in a page layout
- Reuse the existing contacts and ship-to management sections
- Keep a back link to the view page

**Step 4: Run test to verify it passes**

Run: `npm run build`
Expected: Build succeeds with the new route.

### Task 3: Point list actions to the new edit page

**Files:**
- Modify: `app/(dashboard)/dashboard/customers/page.tsx`

**Step 1: Write the failing test**

```ts
expect(edit link).to point to /dashboard/customers/[id]/edit
```

**Step 2: Run test to verify it fails**

Run: `npm test`
Expected: Existing row action still opens the dialog.

**Step 3: Write minimal implementation**

- Replace the inline edit dialog trigger with a link to the edit page

**Step 4: Run test to verify it passes**

Run: `npm test && npm run build`
Expected: Both pass.
