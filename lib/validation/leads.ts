import { z } from "zod";
import { roleSchema } from "@/lib/validation/auth";

export const leadStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "LOST",
  "CONVERTED",
]);

export const leadActivityTypeSchema = z.enum([
  "NOTE",
  "CALL",
  "EMAIL",
  "MEETING",
]);

const normalizedLeadStatusSchema = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.toUpperCase() : value;
}, leadStatusSchema);

const normalizedLeadActivityTypeSchema = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed ? trimmed.toUpperCase() : value;
}, leadActivityTypeSchema);

const optionalTrimmedString = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z.string().optional());

const dateInputSchema = z.preprocess((value) => {
  if (value instanceof Date) {
    return value;
  }

  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  return new Date(trimmed);
}, z.date().optional());

const estimatedValueSchema = z.preprocess((value) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? Number(trimmed) : value;
  }

  return value;
}, z.number());

export const leadFormSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required."),
  contactName: z.string().trim().min(1, "Contact name is required."),
  contactPhone: z.string().trim().min(1, "Contact phone is required."),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  lineId: optionalTrimmedString,
  province: optionalTrimmedString,
  city: optionalTrimmedString,
  address: optionalTrimmedString,
  source: optionalTrimmedString,
  notes: optionalTrimmedString,
  estimatedValue: estimatedValueSchema,
  status: normalizedLeadStatusSchema,
  assigneeId: optionalTrimmedString,
  createdById: optionalTrimmedString,
});

export const leadActivitySchema = z.object({
  type: normalizedLeadActivityTypeSchema,
  description: z.string().trim().min(1, "Description is required."),
  followUpDate: dateInputSchema,
});

export const leadListFiltersSchema = z.object({
  search: optionalTrimmedString,
  status: z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    const trimmed = value.trim();
    return trimmed ? trimmed.toUpperCase() : value;
  }, leadStatusSchema.optional()),
  source: optionalTrimmedString,
  assigneeId: optionalTrimmedString,
  createdById: optionalTrimmedString,
  from: dateInputSchema,
  to: dateInputSchema,
});

export type LeadStatus = z.infer<typeof leadStatusSchema>;
export type LeadActivityType = z.infer<typeof leadActivityTypeSchema>;
export type LeadFormInput = z.infer<typeof leadFormSchema>;
export type LeadActivityInput = z.infer<typeof leadActivitySchema>;
export type LeadListFiltersInput = z.infer<typeof leadListFiltersSchema>;
