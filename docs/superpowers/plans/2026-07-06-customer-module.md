# Customer Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Customer module with quotation-ready customer master data, multiple contacts, multiple ship-to locations, and Lead-to-Customer conversion.

**Architecture:** Follow the existing Leads module pattern: Prisma schema and migration, Zod validation, server-only data access in `lib/customers.ts`, server actions under the route folder, and App Router dashboard pages. Access control mirrors Leads: admins see all customers, users see only records they created.

**Tech Stack:** Next.js 16 App Router, React 19 Server Actions, Prisma 7 with MariaDB, Zod, Vitest, Tailwind CSS, local shadcn-style components, lucide-react icons.

---

## File Structure

- Create `lib/validation/customers.ts` for customer, contact, ship-to, and filter schemas.
- Create `lib/customers-policy.ts` for simple role/owner policy tests.
- Create `lib/customers.ts` for code generation, visibility filters, CRUD, child record helpers, and lead conversion.
- Modify `prisma/schema.prisma` to add `Customer`, `CustomerContact`, `CustomerShipTo`, enums, and the optional Lead-to-Customer relation.
- Create a Prisma migration with `npx prisma migrate dev --name customer_module`.
- Modify `components/admin/nav-data.ts` to add Customers under Settings.
- Create `app/(dashboard)/dashboard/customers/page.tsx` for the customer list.
- Create `app/(dashboard)/dashboard/customers/actions.ts` for customer actions.
- Create `app/(dashboard)/dashboard/customers/customer-dialogs.tsx` for create/edit dialogs.
- Create `app/(dashboard)/dashboard/customers/customer-filters.tsx` for list filters.
- Create `app/(dashboard)/dashboard/customers/delete-customer-button.tsx` for delete confirmation.
- Create `app/(dashboard)/dashboard/customers/[id]/page.tsx` for customer detail, contacts, and ship-to sections.
- Create `app/(dashboard)/dashboard/customers/[id]/contact-form.tsx` for adding contacts.
- Create `app/(dashboard)/dashboard/customers/[id]/ship-to-form.tsx` for adding ship-to locations.
- Modify `app/(dashboard)/dashboard/leads/[id]/page.tsx` to show convert action when the lead is not converted.
- Create `app/(dashboard)/dashboard/leads/[id]/convert-lead-button.tsx` for the convert form.
- Add tests in `tests/customers-validation.test.ts`, `tests/customers-actions.test.ts`, `tests/customers-conversion.test.ts`, and update `tests/nav.test.ts` plus `tests/admin-menu.test.ts`.

---

### Task 1: Customer Validation And Policy

**Files:**
- Create: `lib/validation/customers.ts`
- Create: `lib/customers-policy.ts`
- Create: `tests/customers-validation.test.ts`

- [ ] **Step 1: Write failing validation and policy tests**

Create `tests/customers-validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  customerContactSchema,
  customerFormSchema,
  customerListFiltersSchema,
  customerShipToSchema,
} from "@/lib/validation/customers";
import {
  canDeleteCustomer,
  canEditCustomer,
  canViewCustomer,
} from "@/lib/customers-policy";

describe("customerFormSchema", () => {
  it("normalizes customer fields for quotation-ready records", () => {
    const result = customerFormSchema.parse({
      customerType: "company",
      companyName: "  Acme Trading  ",
      taxId: "  0105559999999  ",
      branchType: "head_office",
      branchCode: "",
      branchName: "  Main  ",
      billingAddress: "  99 Rama 9 Road  ",
      billingProvince: "  Bangkok  ",
      billingCity: "  Huai Khwang  ",
      billingPostalCode: "  10310  ",
      source: "  Referral  ",
      status: "active",
      paymentTerms: "  Credit 30  ",
      paymentMethod: "transfer",
      creditLimit: " 50000 ",
      priceLevel: "  Standard  ",
      currency: " thb ",
      vatMode: "excluded",
      withholdingTax: "on",
      defaultValidityDays: "15",
      notes: "  Key account  ",
      assigneeId: "  user-1  ",
    });

    expect(result).toMatchObject({
      customerType: "COMPANY",
      companyName: "Acme Trading",
      taxId: "0105559999999",
      branchType: "HEAD_OFFICE",
      branchCode: undefined,
      branchName: "Main",
      billingAddress: "99 Rama 9 Road",
      status: "ACTIVE",
      paymentTerms: "Credit 30",
      paymentMethod: "TRANSFER",
      creditLimit: 50000,
      priceLevel: "Standard",
      currency: "THB",
      vatMode: "EXCLUDED",
      withholdingTax: true,
      defaultValidityDays: 15,
      notes: "Key account",
      assigneeId: "user-1",
    });
  });

  it("requires billing address and positive validity days", () => {
    const result = customerFormSchema.safeParse({
      customerType: "COMPANY",
      companyName: "Acme Trading",
      billingAddress: "",
      status: "ACTIVE",
      creditLimit: "0",
      defaultValidityDays: "0",
      currency: "THB",
      vatMode: "EXCLUDED",
      withholdingTax: "",
    });

    expect(result.success).toBe(false);
  });
});

describe("customerContactSchema", () => {
  it("requires a contact name and at least one contact channel", () => {
    expect(
      customerContactSchema.safeParse({
        name: "  Jane  ",
        phone: "",
        email: " jane@example.com ",
        type: "purchasing",
        isPrimary: "on",
      }).success,
    ).toBe(true);

    expect(
      customerContactSchema.safeParse({
        name: "Jane",
        phone: "",
        email: "",
        type: "PURCHASING",
      }).success,
    ).toBe(false);
  });
});

describe("customerShipToSchema", () => {
  it("requires ship-to name and address", () => {
    const result = customerShipToSchema.parse({
      name: "  Warehouse Bangna  ",
      contactName: "  Delivery Team  ",
      phone: "  021111111  ",
      address: "  Bangna-Trad Road  ",
      province: "  Bangkok  ",
      city: "  Bang Na  ",
      postalCode: "  10260  ",
      isDefault: "on",
      deliveryInstruction: "  Call before delivery  ",
      notes: "",
    });

    expect(result).toMatchObject({
      name: "Warehouse Bangna",
      address: "Bangna-Trad Road",
      isDefault: true,
      deliveryInstruction: "Call before delivery",
    });
  });
});

describe("customerListFiltersSchema", () => {
  it("normalizes customer list filters", () => {
    const result = customerListFiltersSchema.parse({
      search: "  acme  ",
      status: " active ",
      customerType: " company ",
      source: " referral ",
      assigneeId: " user-1 ",
    });

    expect(result).toMatchObject({
      search: "acme",
      status: "ACTIVE",
      customerType: "COMPANY",
      source: "referral",
      assigneeId: "user-1",
    });
  });
});

describe("customer access policy", () => {
  it("lets admins access every customer", () => {
    expect(
      canViewCustomer({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
    expect(
      canEditCustomer({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
    expect(
      canDeleteCustomer({
        role: "ADMIN",
        userId: "admin-1",
        createdById: "user-1",
      }),
    ).toBe(true);
  });

  it("limits users to their own customers", () => {
    expect(
      canViewCustomer({
        role: "USER",
        userId: "user-1",
        createdById: "user-1",
      }),
    ).toBe(true);
    expect(
      canEditCustomer({
        role: "USER",
        userId: "user-1",
        createdById: "user-2",
      }),
    ).toBe(false);
    expect(
      canDeleteCustomer({
        role: "USER",
        userId: "user-1",
        createdById: "user-2",
      }),
    ).toBe(false);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
npm test -- tests/customers-validation.test.ts
```

Expected: FAIL because `@/lib/validation/customers` and `@/lib/customers-policy` do not exist.

- [ ] **Step 3: Implement customer validation schemas**

Create `lib/validation/customers.ts`:

```ts
import { z } from "zod";

export const customerTypeSchema = z.enum([
  "COMPANY",
  "INDIVIDUAL",
  "GOVERNMENT",
]);

export const customerStatusSchema = z.enum([
  "ACTIVE",
  "INACTIVE",
  "HOLD",
  "BLACKLIST",
]);

export const customerBranchTypeSchema = z.enum([
  "HEAD_OFFICE",
  "BRANCH",
]);

export const customerPaymentMethodSchema = z.enum([
  "CASH",
  "TRANSFER",
  "CHEQUE",
  "CREDIT_CARD",
]);

export const customerVatModeSchema = z.enum([
  "EXCLUDED",
  "INCLUDED",
  "NO_VAT",
]);

export const customerContactTypeSchema = z.enum([
  "PURCHASING",
  "ACCOUNTING",
  "DELIVERY",
  "DECISION_MAKER",
  "OTHER",
]);

const optionalTrimmedString = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z.string().optional());

const requiredTrimmedString = (message: string) =>
  z.string().trim().min(1, message);

const normalizedEnum = <T extends z.ZodEnum>(
  schema: T,
) =>
  z.preprocess((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed ? trimmed.toUpperCase() : value;
  }, schema);

const normalizedCurrency = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed ? trimmed.toUpperCase() : undefined;
}, z.string().default("THB"));

const booleanInput = z.preprocess((value) => {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return false;
  return ["on", "true", "1", "yes"].includes(value.toLowerCase());
}, z.boolean());

const optionalMoney = z.preprocess((value) => {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}, z.number().min(0, "Credit limit must be zero or greater.").optional());

const positiveInteger = z.preprocess((value) => {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}, z.number().int().positive("Validity days must be greater than zero."));

export const customerFormSchema = z.object({
  customerType: normalizedEnum(customerTypeSchema),
  companyName: requiredTrimmedString("Company/customer name is required."),
  taxId: optionalTrimmedString,
  branchType: normalizedEnum(customerBranchTypeSchema).default("HEAD_OFFICE"),
  branchCode: optionalTrimmedString,
  branchName: optionalTrimmedString,
  billingAddress: requiredTrimmedString("Billing address is required."),
  billingProvince: optionalTrimmedString,
  billingCity: optionalTrimmedString,
  billingPostalCode: optionalTrimmedString,
  source: optionalTrimmedString,
  status: normalizedEnum(customerStatusSchema),
  paymentTerms: optionalTrimmedString,
  paymentMethod: normalizedEnum(customerPaymentMethodSchema).optional(),
  creditLimit: optionalMoney,
  priceLevel: optionalTrimmedString,
  currency: normalizedCurrency,
  vatMode: normalizedEnum(customerVatModeSchema),
  withholdingTax: booleanInput,
  defaultValidityDays: positiveInteger.default(15),
  notes: optionalTrimmedString,
  assigneeId: optionalTrimmedString,
});

export const customerContactSchema = z.object({
  name: requiredTrimmedString("Contact name is required."),
  position: optionalTrimmedString,
  department: optionalTrimmedString,
  phone: optionalTrimmedString,
  email: z.preprocess((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed.toLowerCase() : undefined;
  }, z.string().email("Enter a valid email address.").optional()),
  lineId: optionalTrimmedString,
  type: normalizedEnum(customerContactTypeSchema).default("OTHER"),
  isPrimary: booleanInput,
  notes: optionalTrimmedString,
}).refine((value) => value.phone || value.email, {
  message: "Enter at least phone or email.",
  path: ["phone"],
});

export const customerShipToSchema = z.object({
  name: requiredTrimmedString("Ship-to name is required."),
  contactName: optionalTrimmedString,
  phone: optionalTrimmedString,
  address: requiredTrimmedString("Ship-to address is required."),
  province: optionalTrimmedString,
  city: optionalTrimmedString,
  postalCode: optionalTrimmedString,
  isDefault: booleanInput,
  deliveryInstruction: optionalTrimmedString,
  notes: optionalTrimmedString,
});

export const customerListFiltersSchema = z.object({
  search: optionalTrimmedString,
  status: z.preprocess((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed ? trimmed.toUpperCase() : undefined;
  }, customerStatusSchema.optional()),
  customerType: z.preprocess((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed ? trimmed.toUpperCase() : undefined;
  }, customerTypeSchema.optional()),
  source: optionalTrimmedString,
  assigneeId: optionalTrimmedString,
});

export type CustomerType = z.infer<typeof customerTypeSchema>;
export type CustomerStatus = z.infer<typeof customerStatusSchema>;
export type CustomerBranchType = z.infer<typeof customerBranchTypeSchema>;
export type CustomerPaymentMethod = z.infer<typeof customerPaymentMethodSchema>;
export type CustomerVatMode = z.infer<typeof customerVatModeSchema>;
export type CustomerContactType = z.infer<typeof customerContactTypeSchema>;
export type CustomerFormInput = z.infer<typeof customerFormSchema>;
export type CustomerContactInput = z.infer<typeof customerContactSchema>;
export type CustomerShipToInput = z.infer<typeof customerShipToSchema>;
export type CustomerListFiltersInput = z.infer<typeof customerListFiltersSchema>;
```

- [ ] **Step 4: Implement customer policy helpers**

Create `lib/customers-policy.ts`:

```ts
type CustomerAccessInput = {
  role: "ADMIN" | "USER";
  userId: string;
  createdById: string;
};

export function canViewCustomer(input: CustomerAccessInput) {
  return input.role === "ADMIN" || input.userId === input.createdById;
}

export function canEditCustomer(input: CustomerAccessInput) {
  return canViewCustomer(input);
}

export function canDeleteCustomer(input: CustomerAccessInput) {
  return canViewCustomer(input);
}
```

- [ ] **Step 5: Run validation tests**

Run:

```bash
npm test -- tests/customers-validation.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit validation and policy**

Run:

```bash
git add lib/validation/customers.ts lib/customers-policy.ts tests/customers-validation.test.ts
git commit -m "feat: add customer validation"
```

---

### Task 2: Prisma Customer Schema

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/<timestamp>_customer_module/migration.sql`
- Modify: `lib/leads.ts`

- [ ] **Step 1: Update Prisma schema**

Modify `prisma/schema.prisma` to add these enums after `LeadActivityType`:

```prisma
enum CustomerType {
  COMPANY
  INDIVIDUAL
  GOVERNMENT
}

enum CustomerStatus {
  ACTIVE
  INACTIVE
  HOLD
  BLACKLIST
}

enum CustomerBranchType {
  HEAD_OFFICE
  BRANCH
}

enum CustomerPaymentMethod {
  CASH
  TRANSFER
  CHEQUE
  CREDIT_CARD
}

enum CustomerVatMode {
  EXCLUDED
  INCLUDED
  NO_VAT
}

enum CustomerContactType {
  PURCHASING
  ACCOUNTING
  DELIVERY
  DECISION_MAKER
  OTHER
}
```

Modify `User`:

```prisma
  createdCustomers  Customer[] @relation("CustomerCreatedBy")
  assignedCustomers Customer[] @relation("CustomerAssignee")
```

Modify `Lead`:

```prisma
  customerId String?
  customer   Customer? @relation("LeadCustomer", fields: [customerId], references: [id], onDelete: SetNull)

  @@index([customerId])
```

Add models:

```prisma
model Customer {
  id                  String                @id @map("customer_code")
  customerType        CustomerType          @default(COMPANY)
  companyName         String
  taxId               String?
  branchType          CustomerBranchType    @default(HEAD_OFFICE)
  branchCode          String?
  branchName          String?
  billingAddress      String                @db.Text
  billingProvince     String?
  billingCity         String?
  billingPostalCode   String?
  source              String?
  status              CustomerStatus        @default(ACTIVE)
  paymentTerms        String?
  paymentMethod       CustomerPaymentMethod?
  creditLimit         Decimal?              @db.Decimal(18, 2)
  priceLevel          String?
  currency            String                @default("THB")
  vatMode             CustomerVatMode       @default(EXCLUDED)
  withholdingTax      Boolean               @default(false)
  defaultValidityDays Int                   @default(15)
  notes               String?               @db.Text
  createdById         String
  assigneeId          String?
  convertedFromLeadId String?               @unique
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt

  createdBy User              @relation("CustomerCreatedBy", fields: [createdById], references: [id], onDelete: Restrict)
  assignee  User?             @relation("CustomerAssignee", fields: [assigneeId], references: [id], onDelete: SetNull)
  lead      Lead?             @relation("LeadCustomer")
  contacts  CustomerContact[]
  shipTos   CustomerShipTo[]

  @@index([customerType])
  @@index([status])
  @@index([createdById])
  @@index([assigneeId])
  @@map("customers")
}

model CustomerContact {
  id         String              @id @default(cuid())
  customerId String
  name       String
  position   String?
  department String?
  phone      String?
  email      String?
  lineId     String?
  type       CustomerContactType @default(OTHER)
  isPrimary  Boolean             @default(false)
  notes      String?             @db.Text
  createdAt  DateTime            @default(now())
  updatedAt  DateTime            @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)

  @@index([customerId])
  @@index([isPrimary])
  @@map("customer_contacts")
}

model CustomerShipTo {
  id                  String   @id @default(cuid())
  customerId          String
  name                String
  contactName         String?
  phone               String?
  address             String   @db.Text
  province            String?
  city                String?
  postalCode          String?
  isDefault           Boolean  @default(false)
  deliveryInstruction String?  @db.Text
  notes               String?  @db.Text
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)

  @@index([customerId])
  @@index([isDefault])
  @@map("customer_ship_tos")
}
```

- [ ] **Step 2: Generate migration**

Run:

```bash
npx prisma migrate dev --name customer_module
```

Expected: a new migration directory is created, Prisma Client is regenerated, and the command exits successfully.

- [ ] **Step 3: Validate Prisma schema**

Run:

```bash
npx prisma validate
```

Expected: "The schema at prisma\schema.prisma is valid".

- [ ] **Step 4: Update Lead DTO with customer relationship**

Modify `lib/leads.ts` `LeadBaseDTO`:

```ts
  customerId: string | null;
  customer: {
    id: string;
    companyName: string;
  } | null;
```

Modify `leadListSelect`:

```ts
  customerId: true,
  customer: {
    select: {
      id: true,
      companyName: true,
    },
  },
```

Modify `toLeadBaseDto`:

```ts
    customerId: record.customerId,
    customer: record.customer,
```

- [ ] **Step 5: Run typecheck through build**

Run:

```bash
npm run build
```

Expected: build passes.

- [ ] **Step 6: Commit schema**

Run:

```bash
git add prisma/schema.prisma prisma/migrations lib/leads.ts
git commit -m "feat: add customer schema"
```

---

### Task 3: Customer Data Layer

**Files:**
- Create: `lib/customers.ts`
- Create: `tests/customers-actions.test.ts`

- [ ] **Step 1: Write failing customer data tests**

Create `tests/customers-actions.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  buildCustomerCreateData,
  buildCustomerVisibilityWhere,
  generateCustomerCode,
} from "@/lib/customers";

describe("generateCustomerCode", () => {
  it("uses UTC date parts and a zero-padded sequence", () => {
    const result = generateCustomerCode(
      new Date(Date.UTC(2026, 6, 6, 15, 30, 0)),
      8,
    );

    expect(result).toBe("CU-260706008");
  });
});

describe("buildCustomerVisibilityWhere", () => {
  it("returns an empty filter for admins", () => {
    expect(
      buildCustomerVisibilityWhere({ id: "admin-1", role: "ADMIN" }),
    ).toEqual({});
  });

  it("restricts users to their own created customers", () => {
    expect(
      buildCustomerVisibilityWhere({ id: "user-1", role: "USER" }),
    ).toEqual({ createdById: "user-1" });
  });
});

describe("buildCustomerCreateData", () => {
  it("defaults assignee to the creator and creates one primary contact and default ship-to", () => {
    const result = buildCustomerCreateData(
      { id: "user-1", role: "USER" },
      {
        customerType: "COMPANY",
        companyName: "Acme Trading",
        taxId: "0105559999999",
        branchType: "HEAD_OFFICE",
        branchCode: undefined,
        branchName: undefined,
        billingAddress: "99 Rama 9 Road",
        billingProvince: "Bangkok",
        billingCity: "Huai Khwang",
        billingPostalCode: "10310",
        source: "Referral",
        status: "ACTIVE",
        paymentTerms: "Credit 30",
        paymentMethod: "TRANSFER",
        creditLimit: 50000,
        priceLevel: "Standard",
        currency: "THB",
        vatMode: "EXCLUDED",
        withholdingTax: true,
        defaultValidityDays: 15,
        notes: undefined,
        assigneeId: undefined,
      },
      {
        contact: {
          name: "Jane Smith",
          position: undefined,
          department: "Purchasing",
          phone: "0812345678",
          email: "jane@example.com",
          lineId: undefined,
          type: "PURCHASING",
          isPrimary: true,
          notes: undefined,
        },
        shipTo: {
          name: "Default",
          contactName: "Jane Smith",
          phone: "0812345678",
          address: "99 Rama 9 Road",
          province: "Bangkok",
          city: "Huai Khwang",
          postalCode: "10310",
          isDefault: true,
          deliveryInstruction: undefined,
          notes: undefined,
        },
      },
      {
        date: new Date(Date.UTC(2026, 6, 6, 0, 0, 0)),
        sequence: 2,
      },
    );

    expect(result.customer).toMatchObject({
      id: "CU-260706002",
      companyName: "Acme Trading",
      createdById: "user-1",
      assigneeId: "user-1",
      currency: "THB",
    });
    expect(result.contact).toMatchObject({
      name: "Jane Smith",
      isPrimary: true,
    });
    expect(result.shipTo).toMatchObject({
      name: "Default",
      isDefault: true,
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:

```bash
npm test -- tests/customers-actions.test.ts
```

Expected: FAIL because `@/lib/customers` does not exist.

- [ ] **Step 3: Implement customer data layer**

Create `lib/customers.ts` with:

```ts
import "server-only";

import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { CurrentUser } from "@/lib/auth";
import type {
  CustomerContactInput,
  CustomerFormInput,
  CustomerListFiltersInput,
  CustomerShipToInput,
} from "@/lib/validation/customers";

export type CustomerActor = Pick<CurrentUser, "id" | "role">;

export type CustomerActionState = {
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
  ok?: boolean;
};

type CustomerUserRef = {
  id: string;
  name: string;
  email: string;
};

export type CustomerContactDTO = CustomerContactInput & {
  id: string;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerShipToDTO = CustomerShipToInput & {
  id: string;
  customerId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerListDTO = {
  id: string;
  customerType: CustomerFormInput["customerType"];
  companyName: string;
  taxId: string | null;
  branchType: CustomerFormInput["branchType"];
  branchCode: string | null;
  branchName: string | null;
  billingAddress: string;
  billingProvince: string | null;
  billingCity: string | null;
  billingPostalCode: string | null;
  source: string | null;
  status: CustomerFormInput["status"];
  paymentTerms: string | null;
  paymentMethod: CustomerFormInput["paymentMethod"] | null;
  creditLimit: number | null;
  priceLevel: string | null;
  currency: string;
  vatMode: CustomerFormInput["vatMode"];
  withholdingTax: boolean;
  defaultValidityDays: number;
  notes: string | null;
  convertedFromLeadId: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy: CustomerUserRef;
  assignee: CustomerUserRef | null;
  primaryContact: CustomerContactDTO | null;
  defaultShipTo: CustomerShipToDTO | null;
};

export type CustomerDetailDTO = CustomerListDTO & {
  contacts: CustomerContactDTO[];
  shipTos: CustomerShipToDTO[];
};

export type CustomerCreateData = {
  customer: {
    id: string;
    createdById: string;
    assigneeId: string;
  } & CustomerFormInput;
  contact?: CustomerContactInput;
  shipTo?: CustomerShipToInput;
};

const customerListSelect = {
  id: true,
  customerType: true,
  companyName: true,
  taxId: true,
  branchType: true,
  branchCode: true,
  branchName: true,
  billingAddress: true,
  billingProvince: true,
  billingCity: true,
  billingPostalCode: true,
  source: true,
  status: true,
  paymentTerms: true,
  paymentMethod: true,
  creditLimit: true,
  priceLevel: true,
  currency: true,
  vatMode: true,
  withholdingTax: true,
  defaultValidityDays: true,
  notes: true,
  convertedFromLeadId: true,
  createdAt: true,
  updatedAt: true,
  createdBy: { select: { id: true, name: true, email: true } },
  assignee: { select: { id: true, name: true, email: true } },
  contacts: {
    where: { isPrimary: true },
    take: 1,
    orderBy: { createdAt: "asc" },
  },
  shipTos: {
    where: { isDefault: true },
    take: 1,
    orderBy: { createdAt: "asc" },
  },
} satisfies Prisma.CustomerSelect;

const customerDetailSelect = {
  ...customerListSelect,
  contacts: { orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] },
  shipTos: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] },
} satisfies Prisma.CustomerSelect;

type CustomerListRecord = Prisma.CustomerGetPayload<{ select: typeof customerListSelect }>;
type CustomerDetailRecord = Prisma.CustomerGetPayload<{ select: typeof customerDetailSelect }>;

function customerCodePrefix(date: Date) {
  const year = String(date.getUTCFullYear() % 100).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `CU-${year}${month}${day}`;
}

function toDecimal(value?: number) {
  return typeof value === "number" ? new Prisma.Decimal(value) : null;
}

function toCustomerDto(record: CustomerListRecord): CustomerListDTO {
  return {
    ...record,
    creditLimit: record.creditLimit ? record.creditLimit.toNumber() : null,
    primaryContact: record.contacts[0] ?? null,
    defaultShipTo: record.shipTos[0] ?? null,
  };
}

function toCustomerDetailDto(record: CustomerDetailRecord): CustomerDetailDTO {
  return {
    ...toCustomerDto(record),
    contacts: record.contacts,
    shipTos: record.shipTos,
  };
}

export function generateCustomerCode(date = new Date(), sequence = 1) {
  const prefix = customerCodePrefix(date);
  const suffix = String(sequence).padStart(3, "0");
  return `${prefix}${suffix}`;
}

export function buildCustomerVisibilityWhere(actor: CustomerActor): Prisma.CustomerWhereInput {
  return actor.role === "ADMIN" ? {} : { createdById: actor.id };
}

export function buildCustomerCreateData(
  actor: CustomerActor,
  input: CustomerFormInput,
  children: { contact?: CustomerContactInput; shipTo?: CustomerShipToInput } = {},
  options: { date?: Date; sequence?: number } = {},
): CustomerCreateData {
  const id = generateCustomerCode(options.date ?? new Date(), options.sequence ?? 1);
  return {
    customer: {
      ...input,
      id,
      createdById: actor.id,
      assigneeId: input.assigneeId ?? actor.id,
    },
    contact: children.contact,
    shipTo: children.shipTo,
  };
}

function buildCustomerWhere(actor: CustomerActor, filters: CustomerListFiltersInput = {}) {
  const where: Prisma.CustomerWhereInput[] = [buildCustomerVisibilityWhere(actor)];
  if (filters.search) {
    where.push({
      OR: [
        { id: { contains: filters.search } },
        { companyName: { contains: filters.search } },
        { taxId: { contains: filters.search } },
        { contacts: { some: { name: { contains: filters.search } } } },
        { contacts: { some: { phone: { contains: filters.search } } } },
        { contacts: { some: { email: { contains: filters.search } } } },
      ],
    });
  }
  if (filters.status) where.push({ status: filters.status });
  if (filters.customerType) where.push({ customerType: filters.customerType });
  if (filters.source) where.push({ source: filters.source });
  if (filters.assigneeId) where.push({ assigneeId: filters.assigneeId });
  return where.length === 1 ? where[0] : { AND: where };
}

function toCustomerWriteData(data: CustomerCreateData["customer"]) {
  return {
    id: data.id,
    customerType: data.customerType,
    companyName: data.companyName,
    taxId: data.taxId ?? null,
    branchType: data.branchType,
    branchCode: data.branchCode ?? null,
    branchName: data.branchName ?? null,
    billingAddress: data.billingAddress,
    billingProvince: data.billingProvince ?? null,
    billingCity: data.billingCity ?? null,
    billingPostalCode: data.billingPostalCode ?? null,
    source: data.source ?? null,
    status: data.status,
    paymentTerms: data.paymentTerms ?? null,
    paymentMethod: data.paymentMethod ?? null,
    creditLimit: toDecimal(data.creditLimit),
    priceLevel: data.priceLevel ?? null,
    currency: data.currency,
    vatMode: data.vatMode,
    withholdingTax: data.withholdingTax,
    defaultValidityDays: data.defaultValidityDays,
    notes: data.notes ?? null,
    createdById: data.createdById,
    assigneeId: data.assigneeId,
  };
}

export async function listCustomers(actor: CustomerActor, filters: CustomerListFiltersInput = {}) {
  const prisma = getPrisma();
  const customers = await prisma.customer.findMany({
    where: buildCustomerWhere(actor, filters),
    select: customerListSelect,
    orderBy: [{ updatedAt: "desc" }],
  });
  return customers.map(toCustomerDto);
}

export async function getCustomerById(actor: CustomerActor, customerId: string) {
  const prisma = getPrisma();
  const customer = await prisma.customer.findFirst({
    where: { id: customerId, ...buildCustomerVisibilityWhere(actor) },
    select: customerDetailSelect,
  });
  return customer ? toCustomerDetailDto(customer) : null;
}

export async function createCustomer(
  actor: CustomerActor,
  input: CustomerFormInput,
  children: { contact?: CustomerContactInput; shipTo?: CustomerShipToInput } = {},
) {
  const prisma = getPrisma();
  const date = new Date();
  const prefix = customerCodePrefix(date);
  let sequence = await prisma.customer.count({ where: { id: { startsWith: prefix } } });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const data = buildCustomerCreateData(actor, input, children, {
      date,
      sequence: sequence + 1,
    });
    try {
      const customer = await prisma.customer.create({
        data: {
          ...toCustomerWriteData(data.customer),
          contacts: data.contact ? { create: data.contact } : undefined,
          shipTos: data.shipTo ? { create: data.shipTo } : undefined,
        },
        select: customerDetailSelect,
      });
      return toCustomerDetailDto(customer);
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      sequence += 1;
    }
  }
  throw new Error("Could not create customer.");
}

export function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
```

- [ ] **Step 4: Run customer data tests**

Run:

```bash
npm test -- tests/customers-actions.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit customer data layer**

Run:

```bash
git add lib/customers.ts tests/customers-actions.test.ts
git commit -m "feat: add customer data access"
```

---

### Task 4: Customer Navigation

**Files:**
- Modify: `components/admin/nav-data.ts`
- Modify: `tests/nav.test.ts`
- Modify: `tests/admin-menu.test.ts`

- [ ] **Step 1: Update failing nav tests**

Modify `tests/nav.test.ts` expectations so USER settings contain Customers and Leads:

```ts
expect(settings?.children).toEqual(
  expect.arrayContaining([
    expect.objectContaining({
      href: "/dashboard/customers",
      label: "Customers",
    }),
    expect.objectContaining({
      href: "/dashboard/leads",
      label: "Leads",
    }),
  ]),
);
```

Modify the ADMIN expectation the same way.

Modify `tests/admin-menu.test.ts`:

```ts
expect(settings?.children).toEqual(
  expect.arrayContaining([
    expect.objectContaining({
      href: "/dashboard/customers",
      label: "Customers",
    }),
    expect.objectContaining({
      href: "/dashboard/leads",
      label: "Leads",
    }),
    expect.objectContaining({
      href: "/dashboard/users",
      label: "Users",
      adminOnly: true,
    }),
  ]),
);
```

- [ ] **Step 2: Run nav tests to verify they fail**

Run:

```bash
npm test -- tests/nav.test.ts tests/admin-menu.test.ts
```

Expected: FAIL because Customers is not in `adminNavItems`.

- [ ] **Step 3: Add Customers nav item**

Modify `components/admin/nav-data.ts` import:

```ts
import { Building2, LayoutDashboard, Settings, Target, Users } from "lucide-react";
```

Add Customers before Leads under Settings:

```ts
      {
        href: "/dashboard/customers",
        label: "Customers",
        icon: Building2,
      },
```

- [ ] **Step 4: Run nav tests**

Run:

```bash
npm test -- tests/nav.test.ts tests/admin-menu.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit navigation**

Run:

```bash
git add components/admin/nav-data.ts tests/nav.test.ts tests/admin-menu.test.ts
git commit -m "feat: add customers navigation"
```

---

### Task 5: Customer Server Actions

**Files:**
- Create: `app/(dashboard)/dashboard/customers/actions.ts`
- Modify: `lib/customers.ts`

- [ ] **Step 1: Extend `lib/customers.ts` with mutation helpers**

Add:

```ts
async function requireAccessibleCustomer(customerId: string, actor: CustomerActor) {
  const prisma = getPrisma();
  const customer = await prisma.customer.findFirst({
    where: { id: customerId, ...buildCustomerVisibilityWhere(actor) },
    select: { id: true, createdById: true, assigneeId: true },
  });
  if (!customer) throw new Error("Customer not found.");
  return customer;
}

export async function updateCustomer(
  actor: CustomerActor,
  customerId: string,
  input: CustomerFormInput,
) {
  const prisma = getPrisma();
  const existing = await requireAccessibleCustomer(customerId, actor);
  const customer = await prisma.customer.update({
    where: { id: customerId },
    data: {
      ...toCustomerWriteData({
        ...input,
        id: customerId,
        createdById: existing.createdById,
        assigneeId: input.assigneeId ?? existing.assigneeId ?? actor.id,
      }),
    },
    select: customerDetailSelect,
  });
  return toCustomerDetailDto(customer);
}

export async function deleteCustomer(actor: CustomerActor, customerId: string) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);
  await prisma.customer.delete({ where: { id: customerId } });
}

export async function addCustomerContact(
  actor: CustomerActor,
  customerId: string,
  input: CustomerContactInput,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);
  if (input.isPrimary) {
    await prisma.customerContact.updateMany({
      where: { customerId },
      data: { isPrimary: false },
    });
  }
  return prisma.customerContact.create({
    data: { ...input, customerId },
  });
}

export async function addCustomerShipTo(
  actor: CustomerActor,
  customerId: string,
  input: CustomerShipToInput,
) {
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);
  if (input.isDefault) {
    await prisma.customerShipTo.updateMany({
      where: { customerId },
      data: { isDefault: false },
    });
  }
  return prisma.customerShipTo.create({
    data: { ...input, customerId },
  });
}
```

- [ ] **Step 2: Create customer server actions**

Create `app/(dashboard)/dashboard/customers/actions.ts`:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { readOptionalFormString } from "@/lib/form-data";
import {
  addCustomerContact,
  addCustomerShipTo,
  createCustomer,
  deleteCustomer,
  isUniqueConstraintError,
  updateCustomer,
  type CustomerActionState,
} from "@/lib/customers";
import {
  customerContactSchema,
  customerFormSchema,
  customerShipToSchema,
} from "@/lib/validation/customers";

const customerIdSchema = z.string().trim().min(1, "Customer ID is required.");

const customerActionSchema = z.object({
  customerId: customerIdSchema.optional(),
}).and(customerFormSchema);

const customerChildActionSchema = z.object({
  customerId: customerIdSchema,
});

function customerPath(customerId: string) {
  return `/dashboard/customers/${customerId}`;
}

function customerPayload(formData: FormData) {
  return {
    customerId: readOptionalFormString(formData, "customerId"),
    customerType: formData.get("customerType"),
    companyName: formData.get("companyName"),
    taxId: formData.get("taxId"),
    branchType: formData.get("branchType"),
    branchCode: formData.get("branchCode"),
    branchName: formData.get("branchName"),
    billingAddress: formData.get("billingAddress"),
    billingProvince: formData.get("billingProvince"),
    billingCity: formData.get("billingCity"),
    billingPostalCode: formData.get("billingPostalCode"),
    source: formData.get("source"),
    status: formData.get("status"),
    paymentTerms: formData.get("paymentTerms"),
    paymentMethod: formData.get("paymentMethod"),
    creditLimit: formData.get("creditLimit"),
    priceLevel: formData.get("priceLevel"),
    currency: formData.get("currency"),
    vatMode: formData.get("vatMode"),
    withholdingTax: formData.get("withholdingTax"),
    defaultValidityDays: formData.get("defaultValidityDays"),
    notes: formData.get("notes"),
    assigneeId: formData.get("assigneeId"),
  };
}

export async function createCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerActionSchema.safeParse(customerPayload(formData));
  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }
  const actor = await requireSession();
  try {
    await createCustomer(actor, parsed.data);
  } catch (error) {
    if (isUniqueConstraintError(error)) return { message: "Could not create customer." };
    return { message: error instanceof Error ? error.message : "Could not create customer." };
  }
  revalidatePath("/dashboard/customers");
  return { ok: true, message: "Customer created." };
}

export async function updateCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerActionSchema.safeParse(customerPayload(formData));
  if (!parsed.success || !parsed.data.customerId) {
    return {
      fieldErrors: parsed.success
        ? { customerId: ["Customer ID is required."] }
        : parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }
  const actor = await requireSession();
  try {
    await updateCustomer(actor, parsed.data.customerId, parsed.data);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not update customer." };
  }
  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Customer updated." };
}

export async function deleteCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const customerIdResult = customerIdSchema.safeParse(formData.get("customerId"));
  if (!customerIdResult.success) {
    return { fieldErrors: { customerId: ["Customer ID is required."] }, message: "Check the highlighted fields." };
  }
  const actor = await requireSession();
  try {
    await deleteCustomer(actor, customerIdResult.data);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not delete customer." };
  }
  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(customerIdResult.data));
  return { ok: true, message: "Customer deleted." };
}

export async function addCustomerContactAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerChildActionSchema.and(customerContactSchema).safeParse({
    customerId: formData.get("customerId"),
    name: formData.get("name"),
    position: formData.get("position"),
    department: formData.get("department"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    lineId: formData.get("lineId"),
    type: formData.get("type"),
    isPrimary: formData.get("isPrimary"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, message: "Check the highlighted fields." };
  }
  const actor = await requireSession();
  try {
    await addCustomerContact(actor, parsed.data.customerId, parsed.data);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not add contact." };
  }
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Contact added." };
}

export async function addCustomerShipToAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerChildActionSchema.and(customerShipToSchema).safeParse({
    customerId: formData.get("customerId"),
    name: formData.get("name"),
    contactName: formData.get("contactName"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    province: formData.get("province"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    isDefault: formData.get("isDefault"),
    deliveryInstruction: formData.get("deliveryInstruction"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, message: "Check the highlighted fields." };
  }
  const actor = await requireSession();
  try {
    await addCustomerShipTo(actor, parsed.data.customerId, parsed.data);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not add ship-to." };
  }
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Ship-to added." };
}
```

- [ ] **Step 3: Run build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 4: Commit customer actions**

Run:

```bash
git add lib/customers.ts 'app/(dashboard)/dashboard/customers/actions.ts'
git commit -m "feat: add customer server actions"
```

---

### Task 6: Customer List UI

**Files:**
- Create: `app/(dashboard)/dashboard/customers/page.tsx`
- Create: `app/(dashboard)/dashboard/customers/customer-dialogs.tsx`
- Create: `app/(dashboard)/dashboard/customers/customer-filters.tsx`
- Create: `app/(dashboard)/dashboard/customers/delete-customer-button.tsx`

- [ ] **Step 1: Create customer filters**

Create `customer-filters.tsx` with native GET form matching `LeadFilters`. Include fields `search`, `status`, `customerType`, `source`, and `assigneeId`. Use options `ALL`, `ACTIVE`, `INACTIVE`, `HOLD`, `BLACKLIST` and customer types `ALL`, `COMPANY`, `INDIVIDUAL`, `GOVERNMENT`.

- [ ] **Step 2: Create customer dialogs**

Create `customer-dialogs.tsx` following `lead-dialogs.tsx`. Use `useActionState`, `CreateCustomerDialog`, `EditCustomerDialog`, and a shared `CustomerForm`. Include compact fields for:

```tsx
companyName, customerType, status, taxId, branchType, branchCode,
branchName, billingAddress, billingProvince, billingCity,
billingPostalCode, source, paymentTerms, paymentMethod, creditLimit,
priceLevel, currency, vatMode, withholdingTax, defaultValidityDays,
assigneeId, notes
```

Set create defaults:

```tsx
customerType="COMPANY"
status="ACTIVE"
branchType="HEAD_OFFICE"
currency="THB"
vatMode="EXCLUDED"
defaultValidityDays="15"
assigneeId={defaultAssigneeId}
```

Add Cancel button for edit dialogs using the same pattern as Lead edit.

- [ ] **Step 3: Create delete button**

Create `delete-customer-button.tsx` following `delete-lead-button.tsx`. Hidden input is `customerId`, action is `deleteCustomerAction`, and copy says "Delete customer".

- [ ] **Step 4: Create list page**

Create `page.tsx` following `leads/page.tsx`. Load session with `requireSession()`, parse filters through `customerListFiltersSchema`, call `listCustomers(session, filters)`, build assignee options from session and customer assignees, and render KPI tiles plus table.

Use table columns:

```tsx
Customer #, Company, Primary Contact, Tax / Branch, Status,
Payment Terms, Assignee, Updated, Actions
```

Actions include View link, Edit dialog, and Delete button.

- [ ] **Step 5: Run build**

Run:

```bash
npm run build
```

Expected: build route list includes `/dashboard/customers`.

- [ ] **Step 6: Commit customer list UI**

Run:

```bash
git add 'app/(dashboard)/dashboard/customers'
git commit -m "feat: add customers list page"
```

---

### Task 7: Customer Detail UI With Contacts And Ship-To

**Files:**
- Create: `app/(dashboard)/dashboard/customers/[id]/page.tsx`
- Create: `app/(dashboard)/dashboard/customers/[id]/contact-form.tsx`
- Create: `app/(dashboard)/dashboard/customers/[id]/ship-to-form.tsx`

- [ ] **Step 1: Create contact form**

Create `contact-form.tsx` as a client component with `useActionState(addCustomerContactAction, initialState)`. Fields:

```tsx
customerId hidden, name, position, department, phone, email,
lineId, type select, isPrimary checkbox, notes
```

Submit button text: `Add contact`.

- [ ] **Step 2: Create ship-to form**

Create `ship-to-form.tsx` as a client component with `useActionState(addCustomerShipToAction, initialState)`. Fields:

```tsx
customerId hidden, name, contactName, phone, address,
province, city, postalCode, isDefault checkbox,
deliveryInstruction, notes
```

Submit button text: `Add ship-to`.

- [ ] **Step 3: Create customer detail page**

Create `[id]/page.tsx`. Load `id` from params, call `getCustomerById(session, id)`, `notFound()` when null. Render:

- Back to Customers button
- Summary header with customer code, company name, status
- Quotation defaults section: payment terms, credit limit, price level, currency, VAT mode, withholding tax, validity days
- Billing section: tax id, branch, billing address
- Contacts table/cards
- Ship-to table/cards
- Contact form
- Ship-to form

- [ ] **Step 4: Run build**

Run:

```bash
npm run build
```

Expected: build route list includes `/dashboard/customers/[id]`.

- [ ] **Step 5: Commit detail UI**

Run:

```bash
git add 'app/(dashboard)/dashboard/customers/[id]'
git commit -m "feat: add customer detail page"
```

---

### Task 8: Lead Conversion

**Files:**
- Modify: `lib/customers.ts`
- Create: `tests/customers-conversion.test.ts`
- Modify: `app/(dashboard)/dashboard/leads/[id]/page.tsx`
- Create: `app/(dashboard)/dashboard/leads/[id]/convert-lead-button.tsx`
- Modify: `app/(dashboard)/dashboard/leads/actions.ts`

- [ ] **Step 1: Add conversion test for pure mapper**

Create `tests/customers-conversion.test.ts`:

```ts
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buildCustomerFromLeadData } from "@/lib/customers";

describe("buildCustomerFromLeadData", () => {
  it("creates customer, primary contact, and default ship-to inputs from a lead", () => {
    const result = buildCustomerFromLeadData(
      { id: "user-1", role: "USER" },
      {
        id: "LD-260706001",
        companyName: "Lead Co",
        contactName: "Lead Person",
        contactPhone: "0812345678",
        contactEmail: "lead@example.com",
        lineId: "lead-line",
        province: "Bangkok",
        city: "Bang Rak",
        address: "1 Silom Road",
        source: "Referral",
        notes: "Warm lead",
        assignee: { id: "user-2", name: "Sales", email: "sales@example.com" },
      },
      {
        date: new Date(Date.UTC(2026, 6, 6)),
        sequence: 4,
      },
    );

    expect(result.customer).toMatchObject({
      id: "CU-260706004",
      companyName: "Lead Co",
      source: "Referral",
      convertedFromLeadId: "LD-260706001",
      assigneeId: "user-2",
    });
    expect(result.contact).toMatchObject({
      name: "Lead Person",
      phone: "0812345678",
      email: "lead@example.com",
      lineId: "lead-line",
      isPrimary: true,
    });
    expect(result.shipTo).toMatchObject({
      name: "Lead Co",
      address: "1 Silom Road",
      isDefault: true,
    });
  });
});
```

- [ ] **Step 2: Run conversion test to verify it fails**

Run:

```bash
npm test -- tests/customers-conversion.test.ts
```

Expected: FAIL because `buildCustomerFromLeadData` does not exist.

- [ ] **Step 3: Add conversion builder and transaction**

Modify `lib/customers.ts` to add `LeadConversionInput`, `buildCustomerFromLeadData`, and `convertLeadToCustomer`. The transaction should:

- Load accessible lead by id and visibility.
- Throw `Lead already converted.` if lead has `customerId`.
- Count customer codes for the day.
- Create customer with contact and ship-to.
- Update lead status to `CONVERTED` and `customerId`.
- Return the created customer detail.

- [ ] **Step 4: Add convert server action**

Modify `app/(dashboard)/dashboard/leads/actions.ts`:

```ts
import { redirect } from "next/navigation";
import { convertLeadToCustomer } from "@/lib/customers";
```

Add:

```ts
export async function convertLeadToCustomerAction(formData: FormData) {
  const leadIdResult = leadIdSchema.safeParse(formData.get("leadId"));
  if (!leadIdResult.success) {
    return;
  }
  const actor = await requireSession();
  const customer = await convertLeadToCustomer(actor, leadIdResult.data);
  revalidatePath("/dashboard/leads");
  revalidatePath(getLeadDetailPath(leadIdResult.data));
  revalidatePath("/dashboard/customers");
  redirect(`/dashboard/customers/${customer.id}`);
}
```

- [ ] **Step 5: Create convert button**

Create `convert-lead-button.tsx`:

```tsx
"use client";

import { ArrowRightLeft } from "lucide-react";
import { convertLeadToCustomerAction } from "../actions";
import { Button } from "@/components/ui/button";

export function ConvertLeadButton({ leadId }: { leadId: string }) {
  return (
    <form action={convertLeadToCustomerAction}>
      <input type="hidden" name="leadId" value={leadId} />
      <Button type="submit">
        <ArrowRightLeft className="h-4 w-4" />
        Convert to customer
      </Button>
    </form>
  );
}
```

- [ ] **Step 6: Show convert button on lead detail**

Modify `app/(dashboard)/dashboard/leads/[id]/page.tsx`:

```tsx
import { ConvertLeadButton } from "./convert-lead-button";
```

In the header actions, render:

```tsx
{lead.customerId ? (
  <Button asChild variant="outline">
    <Link href={`/dashboard/customers/${lead.customerId}`}>View customer</Link>
  </Button>
) : (
  <ConvertLeadButton leadId={lead.id} />
)}
```

- [ ] **Step 7: Run conversion test and build**

Run:

```bash
npm test -- tests/customers-conversion.test.ts
npm run build
```

Expected: both pass.

- [ ] **Step 8: Commit lead conversion**

Run:

```bash
git add lib/customers.ts tests/customers-conversion.test.ts 'app/(dashboard)/dashboard/leads/[id]' 'app/(dashboard)/dashboard/leads/actions.ts'
git commit -m "feat: add lead customer conversion"
```

---

### Task 9: Manual Verification And Final Checks

**Files:**
- No source files expected unless verification reveals a bug.

- [ ] **Step 1: Apply migration locally**

Run:

```bash
npx prisma migrate deploy
```

Expected: all migrations are applied.

- [ ] **Step 2: Start dev server**

Run:

```bash
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Expected: app starts at `http://127.0.0.1:3000`.

- [ ] **Step 3: Verify Customer CRUD in browser**

In browser:

1. Sign in as admin.
2. Open `/dashboard/customers`.
3. Click Create Customer.
4. Fill company name, billing address, status, customer type, currency, VAT mode, and validity days.
5. Save.
6. Confirm the table shows one customer.
7. Open the customer detail.
8. Add one contact.
9. Add one ship-to.
10. Confirm both appear in detail sections.

- [ ] **Step 4: Verify Lead conversion in browser**

In browser:

1. Open `/dashboard/leads`.
2. Create a lead.
3. Open lead detail.
4. Click Convert to customer.
5. Confirm browser navigates to `/dashboard/customers/<customerId>`.
6. Confirm customer detail contains the converted contact and default ship-to.
7. Return to the lead detail.
8. Confirm it shows View customer instead of Convert to customer.

- [ ] **Step 5: Run full verification**

Run:

```bash
npm test
npm run lint
npm run build
```

Expected:

- All Vitest files pass.
- ESLint exits successfully.
- Next build exits successfully and route list includes `/dashboard/customers` plus `/dashboard/customers/[id]`.

- [ ] **Step 6: Commit verification fixes when needed**

If verification required fixes, commit only those changed files:

```bash
git status --short
git add <fixed-files>
git commit -m "fix: stabilize customer module"
```

If no fixes were required, do not create an empty commit.
