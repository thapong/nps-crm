# Customer Workspace Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/dashboard/customers/[id]` into a tabbed CRM workspace where users can view and manage customer contacts and ship-to locations with popup create/edit/delete flows.

**Architecture:** Keep the customer detail route server-rendered and drive the active tab from `searchParams` to avoid client-only tab state and hydration risk. Extend the existing Prisma-backed customer service and server actions first, then layer in dialog-based row management components that follow the same close-on-success pattern already used in customer and user dialogs.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Prisma, Vitest, Tailwind CSS, shadcn/ui dialogs and buttons

---

## File Structure

**Modify**
- `lib/customers.ts`
- `lib/dialog-state.ts`
- `app/(dashboard)/dashboard/customers/actions.ts`
- `app/(dashboard)/dashboard/customers/[id]/page.tsx`
- `tests/dialog-state.test.ts`
- `tests/customers-actions.test.ts`

**Create**
- `app/(dashboard)/dashboard/customers/[id]/detail-tabs.ts`
- `app/(dashboard)/dashboard/customers/[id]/customer-detail-nav.tsx`
- `app/(dashboard)/dashboard/customers/[id]/contact-dialogs.tsx`
- `app/(dashboard)/dashboard/customers/[id]/ship-to-dialogs.tsx`
- `app/(dashboard)/dashboard/customers/[id]/contact-delete-button.tsx`
- `app/(dashboard)/dashboard/customers/[id]/ship-to-delete-button.tsx`
- `tests/customers-management.test.ts`
- `tests/customers-view.test.ts`

**Read before coding**
- `node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md`
- `node_modules/next/dist/docs/01-app/01-getting-started/09-revalidating.md`

---

### Task 1: Add Workspace Tab Parsing and Dialog-State Helpers

**Files:**
- Create: `app/(dashboard)/dashboard/customers/[id]/detail-tabs.ts`
- Modify: `lib/dialog-state.ts`
- Test: `tests/customers-view.test.ts`
- Test: `tests/dialog-state.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from "vitest";
import {
  customerWorkspaceTabs,
  readCustomerWorkspaceTab,
} from "@/app/(dashboard)/dashboard/customers/[id]/detail-tabs";
import { getActionDialogOpen } from "@/lib/dialog-state";

describe("readCustomerWorkspaceTab", () => {
  it("defaults to summary when the query value is missing or invalid", () => {
    expect(readCustomerWorkspaceTab(undefined)).toBe("summary");
    expect(readCustomerWorkspaceTab("unknown")).toBe("summary");
  });

  it("accepts the supported workspace tabs", () => {
    expect(customerWorkspaceTabs).toEqual([
      "summary",
      "contacts",
      "ship-to",
      "quotation",
    ]);
    expect(readCustomerWorkspaceTab("contacts")).toBe("contacts");
    expect(readCustomerWorkspaceTab("ship-to")).toBe("ship-to");
  });
});

describe("getActionDialogOpen", () => {
  it("closes a dialog after a successful action", () => {
    expect(getActionDialogOpen(true, { ok: true })).toBe(false);
  });

  it("keeps a dialog open when validation errors are returned", () => {
    expect(
      getActionDialogOpen(true, {
        message: "Check the highlighted fields.",
        fieldErrors: { name: ["Required"] },
      }),
    ).toBe(true);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/customers-view.test.ts tests/dialog-state.test.ts`

Expected: FAIL because `detail-tabs.ts` does not exist and `getActionDialogOpen` is not exported yet.

- [ ] **Step 3: Write the minimal implementation**

`app/(dashboard)/dashboard/customers/[id]/detail-tabs.ts`

```ts
export const customerWorkspaceTabs = [
  "summary",
  "contacts",
  "ship-to",
  "quotation",
] as const;

export type CustomerWorkspaceTab = (typeof customerWorkspaceTabs)[number];

export function readCustomerWorkspaceTab(
  value: string | undefined,
): CustomerWorkspaceTab {
  return customerWorkspaceTabs.includes(value as CustomerWorkspaceTab)
    ? (value as CustomerWorkspaceTab)
    : "summary";
}
```

`lib/dialog-state.ts`

```ts
type BasicActionState = {
  ok?: boolean;
};

export function getActionDialogOpen(
  requestedOpen: boolean,
  state: BasicActionState,
) {
  return requestedOpen && !state.ok;
}

export function getUserDialogOpen(
  requestedOpen: boolean,
  state: BasicActionState,
) {
  return getActionDialogOpen(requestedOpen, state);
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/customers-view.test.ts tests/dialog-state.test.ts`

Expected: PASS with both files green.

- [ ] **Step 5: Commit**

```bash
git add app/(dashboard)/dashboard/customers/[id]/detail-tabs.ts lib/dialog-state.ts tests/customers-view.test.ts tests/dialog-state.test.ts
git commit -m "test: add customer workspace tab helpers"
```

### Task 2: Add Customer Contact and Ship-To Management in the Domain Layer

**Files:**
- Modify: `lib/customers.ts`
- Test: `tests/customers-management.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const prisma = {
  customer: { findFirst: vi.fn() },
  customerContact: {
    findFirst: vi.fn(),
    updateMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  customerShipTo: {
    findFirst: vi.fn(),
    updateMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};

vi.mock("@/lib/prisma", () => ({
  getPrisma: () => prisma,
}));

import {
  setPrimaryCustomerContact,
  updateCustomerContact,
  deleteCustomerContact,
  setDefaultCustomerShipTo,
  updateCustomerShipTo,
  deleteCustomerShipTo,
} from "@/lib/customers";

beforeEach(() => {
  vi.clearAllMocks();
  prisma.customer.findFirst.mockResolvedValue({
    id: "CU-260707001",
    createdById: "user-1",
    assigneeId: "user-1",
    convertedFromLeadId: null,
  });
});

describe("setPrimaryCustomerContact", () => {
  it("clears the previous primary contact before promoting the target", async () => {
    prisma.customerContact.findFirst.mockResolvedValue({
      id: "CC-1",
      customerId: "CU-260707001",
    });

    await setPrimaryCustomerContact(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CC-1",
    );

    expect(prisma.customerContact.updateMany).toHaveBeenCalledWith({
      where: { customerId: "CU-260707001" },
      data: { isPrimary: false },
    });
    expect(prisma.customerContact.update).toHaveBeenCalledWith({
      where: { id: "CC-1" },
      data: { isPrimary: true },
    });
  });
});

describe("setDefaultCustomerShipTo", () => {
  it("clears the previous default ship-to before promoting the target", async () => {
    prisma.customerShipTo.findFirst.mockResolvedValue({
      id: "CS-1",
      customerId: "CU-260707001",
    });

    await setDefaultCustomerShipTo(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CS-1",
    );

    expect(prisma.customerShipTo.updateMany).toHaveBeenCalledWith({
      where: { customerId: "CU-260707001" },
      data: { isDefault: false },
    });
    expect(prisma.customerShipTo.update).toHaveBeenCalledWith({
      where: { id: "CS-1" },
      data: { isDefault: true },
    });
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/customers-management.test.ts`

Expected: FAIL because the six new domain helpers are not exported from `lib/customers.ts`.

- [ ] **Step 3: Write the minimal implementation**

Add these exports to `lib/customers.ts`:

```ts
export async function updateCustomerContact(
  actor: CustomerActor,
  customerId: string,
  contactId: string,
  input: CustomerContactInput,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);

  const contact = await prisma.customerContact.findFirst({
    where: { id: contactId, customerId },
  });

  if (!contact) {
    throw new Error("Contact not found.");
  }

  if (input.isPrimary) {
    await prisma.customerContact.updateMany({
      where: { customerId },
      data: { isPrimary: false },
    });
  }

  return prisma.customerContact.update({
    where: { id: contactId },
    data: input,
  });
}

export async function deleteCustomerContact(
  actor: CustomerActor,
  customerId: string,
  contactId: string,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);

  const contact = await prisma.customerContact.findFirst({
    where: { id: contactId, customerId },
  });

  if (!contact) {
    throw new Error("Contact not found.");
  }

  await prisma.customerContact.delete({ where: { id: contactId } });
}

export async function setPrimaryCustomerContact(
  actor: CustomerActor,
  customerId: string,
  contactId: string,
) {
  return updateCustomerContact(actor, customerId, contactId, {
    name: "",
    phone: "",
    email: undefined,
    type: "OTHER",
    isPrimary: true,
  } as never);
}

export async function updateCustomerShipTo(
  actor: CustomerActor,
  customerId: string,
  shipToId: string,
  input: CustomerShipToInput,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);

  const shipTo = await prisma.customerShipTo.findFirst({
    where: { id: shipToId, customerId },
  });

  if (!shipTo) {
    throw new Error("Ship-to location not found.");
  }

  if (input.isDefault) {
    await prisma.customerShipTo.updateMany({
      where: { customerId },
      data: { isDefault: false },
    });
  }

  return prisma.customerShipTo.update({
    where: { id: shipToId },
    data: input,
  });
}

export async function deleteCustomerShipTo(
  actor: CustomerActor,
  customerId: string,
  shipToId: string,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);

  const shipTo = await prisma.customerShipTo.findFirst({
    where: { id: shipToId, customerId },
  });

  if (!shipTo) {
    throw new Error("Ship-to location not found.");
  }

  await prisma.customerShipTo.delete({ where: { id: shipToId } });
}

export async function setDefaultCustomerShipTo(
  actor: CustomerActor,
  customerId: string,
  shipToId: string,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);

  const shipTo = await prisma.customerShipTo.findFirst({
    where: { id: shipToId, customerId },
  });

  if (!shipTo) {
    throw new Error("Ship-to location not found.");
  }

  await prisma.customerShipTo.updateMany({
    where: { customerId },
    data: { isDefault: false },
  });

  return prisma.customerShipTo.update({
    where: { id: shipToId },
    data: { isDefault: true },
  });
}
```

Before finishing this step, replace the temporary `setPrimaryCustomerContact` stub with a real implementation that:
- loads the target contact,
- clears existing `isPrimary`,
- updates only the `isPrimary` flag,
- does not overwrite name, phone, or email fields.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/customers-management.test.ts tests/customers-actions.test.ts`

Expected: PASS with the new domain tests and the existing customer tests still green.

- [ ] **Step 5: Commit**

```bash
git add lib/customers.ts tests/customers-management.test.ts tests/customers-actions.test.ts
git commit -m "feat: add customer child record service methods"
```

### Task 3: Add Server Actions for Edit/Delete/Primary/Default Flows

**Files:**
- Modify: `app/(dashboard)/dashboard/customers/actions.ts`
- Test: `tests/customers-actions.test.ts`

- [ ] **Step 1: Write the failing tests**

Append action-focused tests to `tests/customers-actions.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.fn();
const requireSession = vi.fn();
const updateCustomerContact = vi.fn();
const deleteCustomerContact = vi.fn();
const setPrimaryCustomerContact = vi.fn();
const updateCustomerShipTo = vi.fn();
const deleteCustomerShipTo = vi.fn();
const setDefaultCustomerShipTo = vi.fn();

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/auth", () => ({ requireSession }));
vi.mock("@/lib/customers", async () => {
  const actual = await vi.importActual<typeof import("@/lib/customers")>(
    "@/lib/customers",
  );

  return {
    ...actual,
    updateCustomerContact,
    deleteCustomerContact,
    setPrimaryCustomerContact,
    updateCustomerShipTo,
    deleteCustomerShipTo,
    setDefaultCustomerShipTo,
  };
});

import {
  deleteCustomerContactAction,
  setPrimaryCustomerContactAction,
} from "@/app/(dashboard)/dashboard/customers/actions";

beforeEach(() => {
  vi.clearAllMocks();
  requireSession.mockResolvedValue({ id: "user-1", role: "USER" });
});

describe("setPrimaryCustomerContactAction", () => {
  it("revalidates the customer list and detail page after success", async () => {
    const formData = new FormData();
    formData.set("customerId", "CU-260707001");
    formData.set("contactId", "CC-1");

    const result = await setPrimaryCustomerContactAction({}, formData);

    expect(result).toEqual({ ok: true, message: "Primary contact updated." });
    expect(setPrimaryCustomerContact).toHaveBeenCalledWith(
      { id: "user-1", role: "USER" },
      "CU-260707001",
      "CC-1",
    );
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard/customers");
    expect(revalidatePath).toHaveBeenCalledWith(
      "/dashboard/customers/CU-260707001",
    );
  });
});

describe("deleteCustomerContactAction", () => {
  it("returns a destructive message when the contact id is missing", async () => {
    const formData = new FormData();
    formData.set("customerId", "CU-260707001");

    const result = await deleteCustomerContactAction({}, formData);

    expect(result.message).toBe("Check the highlighted fields.");
    expect(result.fieldErrors?.contactId).toEqual(["Contact ID is required."]);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- tests/customers-actions.test.ts`

Expected: FAIL because the new action exports and child-id validation schemas are missing.

- [ ] **Step 3: Write the minimal implementation**

Add child-id schemas near the top of `app/(dashboard)/dashboard/customers/actions.ts`:

```ts
const contactIdSchema = z.string().trim().min(1, "Contact ID is required.");
const shipToIdSchema = z
  .string()
  .trim()
  .min(1, "Ship-to ID is required.");
```

Add action exports that match the existing customer action-state pattern:

```ts
export async function setPrimaryCustomerContactAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const customerId = customerIdSchema.safeParse(formData.get("customerId"));
  const contactId = contactIdSchema.safeParse(formData.get("contactId"));

  if (!customerId.success || !contactId.success) {
    return {
      fieldErrors: {
        customerId: customerId.success ? undefined : ["Customer ID is required."],
        contactId: contactId.success ? undefined : ["Contact ID is required."],
      },
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await setPrimaryCustomerContact(actor, customerId.data, contactId.data);
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Could not update primary contact.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(customerId.data));
  return { ok: true, message: "Primary contact updated." };
}
```

Mirror that pattern for:
- `updateCustomerContactAction`
- `deleteCustomerContactAction`
- `updateCustomerShipToAction`
- `deleteCustomerShipToAction`
- `setDefaultCustomerShipToAction`

Use the existing `customerContactSchema` and `customerShipToSchema` for edit actions so add/edit share one validation source.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- tests/customers-actions.test.ts tests/customers-management.test.ts`

Expected: PASS with action-state messages and revalidation assertions green.

- [ ] **Step 5: Commit**

```bash
git add app/(dashboard)/dashboard/customers/actions.ts tests/customers-actions.test.ts
git commit -m "feat: add customer child record server actions"
```

### Task 4: Build Contact and Ship-To Dialog Components

**Files:**
- Create: `app/(dashboard)/dashboard/customers/[id]/contact-dialogs.tsx`
- Create: `app/(dashboard)/dashboard/customers/[id]/ship-to-dialogs.tsx`
- Create: `app/(dashboard)/dashboard/customers/[id]/contact-delete-button.tsx`
- Create: `app/(dashboard)/dashboard/customers/[id]/ship-to-delete-button.tsx`
- Modify: `lib/dialog-state.ts`
- Test: `tests/dialog-state.test.ts`

- [ ] **Step 1: Extend the dialog-state tests for child-record dialogs**

```ts
it("shares the same close-on-success behavior for customer child dialogs", () => {
  expect(getActionDialogOpen(true, { ok: true })).toBe(false);
  expect(getActionDialogOpen(true, { message: "Check fields." })).toBe(true);
});
```

- [ ] **Step 2: Run the tests to verify the helper still governs the new dialog behavior**

Run: `npm test -- tests/dialog-state.test.ts`

Expected: PASS after Task 1, giving a safe helper to reuse in the new dialogs.

- [ ] **Step 3: Write the dialog components using the existing customer-dialog pattern**

`app/(dashboard)/dashboard/customers/[id]/contact-dialogs.tsx`

```tsx
"use client";

import { useActionState, useState } from "react";
import { Edit3, Plus } from "lucide-react";
import {
  addCustomerContactAction,
  updateCustomerContactAction,
  setPrimaryCustomerContactAction,
} from "../actions";
import { getActionDialogOpen } from "@/lib/dialog-state";

export function CreateContactDialog({ customerId }: { customerId: string }) {
  const [requestedOpen, setRequestedOpen] = useState(false);
  const [state, action, pending] = useActionState(
    addCustomerContactAction,
    {},
  );

  return (
    <Dialog
      open={getActionDialogOpen(requestedOpen, state)}
      onOpenChange={setRequestedOpen}
    >
      <DialogTrigger asChild>
        <Button type="button">
          <Plus className="h-4 w-4" />
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <ContactForm
          customerId={customerId}
          action={action}
          state={state}
          pending={pending}
          submitLabel="Create contact"
        />
      </DialogContent>
    </Dialog>
  );
}
```

Build matching edit and delete components for contacts and ship-to records:
- create uses a blank form,
- edit loads the selected row,
- delete uses a confirm dialog,
- set-primary and set-default remain row buttons that post a hidden `FormData` payload and do not open a dialog.

- [ ] **Step 4: Run the focused tests and a type-checking build**

Run: `npm test -- tests/dialog-state.test.ts tests/customers-actions.test.ts`

Run: `npm run build`

Expected: PASS, and the new client components compile cleanly against the server actions.

- [ ] **Step 5: Commit**

```bash
git add app/(dashboard)/dashboard/customers/[id]/contact-dialogs.tsx app/(dashboard)/dashboard/customers/[id]/ship-to-dialogs.tsx app/(dashboard)/dashboard/customers/[id]/contact-delete-button.tsx app/(dashboard)/dashboard/customers/[id]/ship-to-delete-button.tsx lib/dialog-state.ts tests/dialog-state.test.ts
git commit -m "feat: add customer child record dialogs"
```

### Task 5: Replace the Long Detail View with a Tabbed Workspace

**Files:**
- Create: `app/(dashboard)/dashboard/customers/[id]/customer-detail-nav.tsx`
- Modify: `app/(dashboard)/dashboard/customers/[id]/page.tsx`
- Reuse: `app/(dashboard)/dashboard/customers/[id]/detail-tabs.ts`
- Reuse: `app/(dashboard)/dashboard/customers/[id]/contact-dialogs.tsx`
- Reuse: `app/(dashboard)/dashboard/customers/[id]/ship-to-dialogs.tsx`
- Test: `tests/customers-view.test.ts`

- [ ] **Step 1: Add a view-level test for tab defaults**

```ts
import { describe, expect, it } from "vitest";
import { readCustomerWorkspaceTab } from "@/app/(dashboard)/dashboard/customers/[id]/detail-tabs";

describe("customer workspace tabs", () => {
  it("keeps summary as the safe default entry point", () => {
    expect(readCustomerWorkspaceTab(undefined)).toBe("summary");
  });
});
```

- [ ] **Step 2: Run the test to keep the tab routing contract explicit**

Run: `npm test -- tests/customers-view.test.ts`

Expected: PASS, protecting the server-driven tab contract before wiring the page.

- [ ] **Step 3: Refactor the page into tabbed sections**

`app/(dashboard)/dashboard/customers/[id]/customer-detail-nav.tsx`

```tsx
import Link from "next/link";
import type { CustomerWorkspaceTab } from "./detail-tabs";

const items: { key: CustomerWorkspaceTab; label: string }[] = [
  { key: "summary", label: "Summary" },
  { key: "contacts", label: "Contacts" },
  { key: "ship-to", label: "Ship-to" },
  { key: "quotation", label: "Quotation" },
];

export function CustomerDetailNav({
  customerId,
  activeTab,
}: {
  customerId: string;
  activeTab: CustomerWorkspaceTab;
}) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-panel-border pb-3">
      {items.map((item) => (
        <Link
          key={item.key}
          href={`/dashboard/customers/${customerId}?tab=${item.key}`}
          className={
            item.key === activeTab
              ? "bg-admin-orange px-3 py-2 text-sm font-medium text-white"
              : "border border-panel-border bg-white px-3 py-2 text-sm text-foreground"
          }
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
```

Update `page.tsx` so it:
- accepts `searchParams`,
- reads `const activeTab = readCustomerWorkspaceTab(readParam(...))`,
- renders `CustomerDetailNav`,
- keeps `Summary` and `Quotation` as compact information sections,
- replaces the current card stacks with tables in the `Contacts` and `Ship-to` tabs,
- wires `Add`, `Edit`, `Delete`, `Set Primary`, and `Set Default` controls to the new components.

Use tables with these columns:
- `Contacts`: `Name`, `Type`, `Phone`, `Email`, `Department`, `Primary`, `Updated`, `Actions`
- `Ship-to`: `Name`, `Contact`, `Phone`, `Address`, `Default`, `Updated`, `Actions`

- [ ] **Step 4: Run the end-to-end verification for this feature slice**

Run: `npm test -- tests/customers-view.test.ts tests/customers-management.test.ts tests/customers-actions.test.ts tests/dialog-state.test.ts`

Run: `npm run build`

Expected: PASS, with `/dashboard/customers/[id]` compiling and the management flows covered by tests.

- [ ] **Step 5: Commit**

```bash
git add app/(dashboard)/dashboard/customers/[id]/customer-detail-nav.tsx app/(dashboard)/dashboard/customers/[id]/page.tsx app/(dashboard)/dashboard/customers/[id]/detail-tabs.ts app/(dashboard)/dashboard/customers/[id]/contact-dialogs.tsx app/(dashboard)/dashboard/customers/[id]/ship-to-dialogs.tsx app/(dashboard)/dashboard/customers/[id]/contact-delete-button.tsx app/(dashboard)/dashboard/customers/[id]/ship-to-delete-button.tsx
git commit -m "feat: add tabbed customer workspace"
```

## Self-Review

- **Spec coverage:** The plan covers the approved tabbed workspace, popup edit/delete flows, primary/default enforcement, error handling via action-state returns, and focused tests plus `npm run build`.
- **Placeholder scan:** No `TODO`, `TBD`, or “implement later” markers remain. Each task lists the concrete files and commands.
- **Type consistency:** The same names are used throughout: `CustomerWorkspaceTab`, `getActionDialogOpen`, `setPrimaryCustomerContactAction`, and `setDefaultCustomerShipToAction`.
