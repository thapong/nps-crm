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

export const customerBranchTypeSchema = z.enum(["HEAD_OFFICE", "BRANCH"]);

export const customerPaymentMethodSchema = z.enum([
  "CASH",
  "TRANSFER",
  "CHEQUE",
  "CREDIT_CARD",
]);

export const customerVatModeSchema = z.enum(["EXCLUDED", "INCLUDED", "NO_VAT"]);

export const customerContactTypeSchema = z.enum([
  "PURCHASING",
  "ACCOUNTING",
  "DELIVERY",
  "DECISION_MAKER",
  "OTHER",
]);

const optionalTrimmedString = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z.string().optional());

const normalizedCurrencySchema = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.toUpperCase() : undefined;
}, z.string().default("THB"));

function normalizedEnum<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    return value.trim().toUpperCase();
  }, schema);
}

function optionalNormalizedEnum<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = value.trim();
    return trimmed ? trimmed.toUpperCase() : undefined;
  }, schema.optional());
}

const booleanInputSchema = z.preprocess((value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value === 1;
  }

  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value !== "string") {
    return false;
  }

  return ["on", "true", "1", "yes"].includes(value.trim().toLowerCase());
}, z.boolean().default(false));

const optionalNonNegativeNumberSchema = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}, z.number().nonnegative("Credit limit must be zero or greater.").optional());

const defaultValidityDaysSchema = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed ? Number(trimmed) : undefined;
}, z.number().int().positive("Validity days must be positive.").default(15));

const optionalEmailSchema = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.toLowerCase() : undefined;
}, z.string().email("Enter a valid email address.").optional());

export const customerFormSchema = z.object({
  customerType: normalizedEnum(customerTypeSchema),
  companyName: z.string().trim().min(1, "Company name is required."),
  taxId: optionalTrimmedString,
  branchType: optionalNormalizedEnum(customerBranchTypeSchema).default(
    "HEAD_OFFICE",
  ),
  branchCode: optionalTrimmedString,
  branchName: optionalTrimmedString,
  billingAddress: z.string().trim().min(1, "Billing address is required."),
  billingProvince: optionalTrimmedString,
  billingCity: optionalTrimmedString,
  billingPostalCode: optionalTrimmedString,
  source: optionalTrimmedString,
  status: normalizedEnum(customerStatusSchema),
  paymentTerms: optionalTrimmedString,
  paymentMethod: optionalNormalizedEnum(customerPaymentMethodSchema),
  creditLimit: optionalNonNegativeNumberSchema,
  priceLevel: optionalTrimmedString,
  currency: normalizedCurrencySchema,
  vatMode: normalizedEnum(customerVatModeSchema),
  withholdingTax: booleanInputSchema,
  defaultValidityDays: defaultValidityDaysSchema,
  notes: optionalTrimmedString,
  assigneeId: optionalTrimmedString,
});

export const customerContactSchema = z
  .object({
    name: z.string().trim().min(1, "Contact name is required."),
    position: optionalTrimmedString,
    department: optionalTrimmedString,
    phone: optionalTrimmedString,
    email: optionalEmailSchema,
    lineId: optionalTrimmedString,
    type: optionalNormalizedEnum(customerContactTypeSchema).default("OTHER"),
    isPrimary: booleanInputSchema,
    notes: optionalTrimmedString,
  })
  .superRefine((value, ctx) => {
    if (value.phone || value.email) {
      return;
    }

    ctx.addIssue({
      code: "custom",
      message: "Enter at least one contact channel.",
      path: ["phone"],
    });
  });

export const customerShipToSchema = z.object({
  name: z.string().trim().min(1, "Ship-to name is required."),
  contactName: optionalTrimmedString,
  phone: optionalTrimmedString,
  address: z.string().trim().min(1, "Ship-to address is required."),
  province: optionalTrimmedString,
  city: optionalTrimmedString,
  postalCode: optionalTrimmedString,
  isDefault: booleanInputSchema,
  deliveryInstruction: optionalTrimmedString,
  notes: optionalTrimmedString,
});

export const customerListFiltersSchema = z.object({
  search: optionalTrimmedString,
  status: optionalNormalizedEnum(customerStatusSchema),
  customerType: optionalNormalizedEnum(customerTypeSchema),
  source: optionalTrimmedString,
  assigneeId: optionalTrimmedString,
});

export type CustomerType = z.infer<typeof customerTypeSchema>;
export type CustomerStatus = z.infer<typeof customerStatusSchema>;
export type CustomerBranchType = z.infer<typeof customerBranchTypeSchema>;
export type CustomerPaymentMethod = z.infer<
  typeof customerPaymentMethodSchema
>;
export type CustomerVatMode = z.infer<typeof customerVatModeSchema>;
export type CustomerContactType = z.infer<typeof customerContactTypeSchema>;
export type CustomerFormInput = z.infer<typeof customerFormSchema>;
export type CustomerContactInput = z.infer<typeof customerContactSchema>;
export type CustomerShipToInput = z.infer<typeof customerShipToSchema>;
export type CustomerListFiltersInput = z.infer<
  typeof customerListFiltersSchema
>;
