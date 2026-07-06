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
  updateCustomer,
  type CustomerActionState,
} from "@/lib/customers";
import {
  customerContactSchema,
  customerFormSchema,
  customerShipToSchema,
} from "@/lib/validation/customers";

const customerIdSchema = z.string().trim().min(1, "Customer ID is required.");

const createOrUpdateCustomerSchema = z
  .object({
    customerId: customerIdSchema.optional(),
  })
  .and(customerFormSchema);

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
    taxId: readOptionalFormString(formData, "taxId"),
    branchType: formData.get("branchType"),
    branchCode: readOptionalFormString(formData, "branchCode"),
    branchName: readOptionalFormString(formData, "branchName"),
    billingAddress: formData.get("billingAddress"),
    billingProvince: readOptionalFormString(formData, "billingProvince"),
    billingCity: readOptionalFormString(formData, "billingCity"),
    billingPostalCode: readOptionalFormString(formData, "billingPostalCode"),
    source: readOptionalFormString(formData, "source"),
    status: formData.get("status"),
    paymentTerms: readOptionalFormString(formData, "paymentTerms"),
    paymentMethod: readOptionalFormString(formData, "paymentMethod"),
    creditLimit: readOptionalFormString(formData, "creditLimit"),
    priceLevel: readOptionalFormString(formData, "priceLevel"),
    currency: readOptionalFormString(formData, "currency"),
    vatMode: formData.get("vatMode"),
    withholdingTax: formData.get("withholdingTax"),
    defaultValidityDays: readOptionalFormString(formData, "defaultValidityDays"),
    notes: readOptionalFormString(formData, "notes"),
    assigneeId: readOptionalFormString(formData, "assigneeId"),
  };
}

export async function createCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = createOrUpdateCustomerSchema.safeParse(customerPayload(formData));

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    const customer = await createCustomer(actor, parsed.data);
    revalidatePath(customerPath(customer.id));
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not create customer.",
    };
  }

  revalidatePath("/dashboard/customers");
  return { ok: true, message: "Customer created." };
}

export async function updateCustomerAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = createOrUpdateCustomerSchema.safeParse(customerPayload(formData));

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
    return {
      message:
        error instanceof Error ? error.message : "Could not update customer.",
    };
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
    return {
      fieldErrors: { customerId: ["Customer ID is required."] },
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await deleteCustomer(actor, customerIdResult.data);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not delete customer.",
    };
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
    position: readOptionalFormString(formData, "position"),
    department: readOptionalFormString(formData, "department"),
    phone: readOptionalFormString(formData, "phone"),
    email: readOptionalFormString(formData, "email"),
    lineId: readOptionalFormString(formData, "lineId"),
    type: formData.get("type"),
    isPrimary: formData.get("isPrimary"),
    notes: readOptionalFormString(formData, "notes"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await addCustomerContact(actor, parsed.data.customerId, parsed.data);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not add contact.",
    };
  }

  revalidatePath("/dashboard/customers");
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
    contactName: readOptionalFormString(formData, "contactName"),
    phone: readOptionalFormString(formData, "phone"),
    address: formData.get("address"),
    province: readOptionalFormString(formData, "province"),
    city: readOptionalFormString(formData, "city"),
    postalCode: readOptionalFormString(formData, "postalCode"),
    isDefault: formData.get("isDefault"),
    deliveryInstruction: readOptionalFormString(formData, "deliveryInstruction"),
    notes: readOptionalFormString(formData, "notes"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await addCustomerShipTo(actor, parsed.data.customerId, parsed.data);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not add ship-to.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Ship-to added." };
}
