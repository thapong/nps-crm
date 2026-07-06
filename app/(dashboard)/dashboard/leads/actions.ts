"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { convertLeadToCustomer } from "@/lib/customers";
import {
  addLeadActivity,
  createLead,
  deleteLead,
  isUniqueConstraintError,
  updateLead,
  type LeadActionState,
} from "@/lib/leads";
import {
  leadActivitySchema,
  leadFormSchema,
} from "@/lib/validation/leads";

const leadIdSchema = z.string().trim().min(1, "Lead ID is required.");

const createOrUpdateLeadSchema = z.object({
  leadId: leadIdSchema.optional(),
}).and(leadFormSchema);

const leadActivityActionSchema = z.object({
  leadId: leadIdSchema,
}).and(leadActivitySchema);

function getLeadDetailPath(leadId: string) {
  return `/dashboard/leads/${leadId}`;
}

export async function createLeadAction(
  _prevState: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  const parsed = createOrUpdateLeadSchema.safeParse({
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    contactPhone: formData.get("contactPhone"),
    contactEmail: formData.get("contactEmail"),
    lineId: formData.get("lineId"),
    province: formData.get("province"),
    city: formData.get("city"),
    address: formData.get("address"),
    source: formData.get("source"),
    notes: formData.get("notes"),
    estimatedValue: formData.get("estimatedValue"),
    status: formData.get("status"),
    assigneeId: formData.get("assigneeId"),
    createdById: formData.get("createdById"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    const lead = await createLead(actor, parsed.data);
    revalidatePath(getLeadDetailPath(lead.id));
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "Could not create lead." };
    }

    return {
      message:
        error instanceof Error ? error.message : "Could not create lead.",
    };
  }

  revalidatePath("/dashboard/leads");
  return { ok: true, message: "Lead created." };
}

export async function updateLeadAction(
  _prevState: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  const parsed = createOrUpdateLeadSchema.safeParse({
    leadId: formData.get("leadId"),
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    contactPhone: formData.get("contactPhone"),
    contactEmail: formData.get("contactEmail"),
    lineId: formData.get("lineId"),
    province: formData.get("province"),
    city: formData.get("city"),
    address: formData.get("address"),
    source: formData.get("source"),
    notes: formData.get("notes"),
    estimatedValue: formData.get("estimatedValue"),
    status: formData.get("status"),
    assigneeId: formData.get("assigneeId"),
    createdById: formData.get("createdById"),
  });

  if (!parsed.success || !parsed.data.leadId) {
    return {
      fieldErrors: parsed.success ? { leadId: ["Lead ID is required."] } : parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await updateLead(actor, parsed.data.leadId, parsed.data);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not update lead.",
    };
  }

  revalidatePath("/dashboard/leads");
  revalidatePath(getLeadDetailPath(parsed.data.leadId));
  return { ok: true, message: "Lead updated." };
}

export async function deleteLeadAction(
  _prevState: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  const leadIdResult = leadIdSchema.safeParse(formData.get("leadId"));

  if (!leadIdResult.success) {
    return {
      fieldErrors: { leadId: ["Lead ID is required."] },
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await deleteLead(actor, leadIdResult.data);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not delete lead.",
    };
  }

  revalidatePath("/dashboard/leads");
  revalidatePath(getLeadDetailPath(leadIdResult.data));
  return { ok: true, message: "Lead deleted." };
}

export async function addLeadActivityAction(
  _prevState: LeadActionState,
  formData: FormData,
): Promise<LeadActionState> {
  const parsed = leadActivityActionSchema.safeParse({
    leadId: formData.get("leadId"),
    type: formData.get("type"),
    description: formData.get("description"),
    followUpDate: formData.get("followUpDate"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await addLeadActivity(actor, parsed.data.leadId, parsed.data);
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Could not add lead activity.",
    };
  }

  revalidatePath("/dashboard/leads");
  revalidatePath(getLeadDetailPath(parsed.data.leadId));
  return { ok: true, message: "Activity added." };
}

export async function convertLeadToCustomerAction(formData: FormData) {
  const leadIdResult = leadIdSchema.safeParse(formData.get("leadId"));

  if (!leadIdResult.success) {
    return;
  }

  const actor = await requireSession();

  try {
    const customer = await convertLeadToCustomer(actor, leadIdResult.data);
    revalidatePath("/dashboard/leads");
    revalidatePath(getLeadDetailPath(leadIdResult.data));
    revalidatePath("/dashboard/customers");
    redirect(`/dashboard/customers/${customer.id}`);
  } catch {
    return;
  }
}
