"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth";
import { readOptionalFormString } from "@/lib/form-data";
import {
  addCustomerContact,
  addCustomerShipTo,
  createCustomer,
  deleteCustomerContact,
  deleteCustomer,
  deleteCustomerShipTo,
  setDefaultCustomerShipTo,
  setPrimaryCustomerContact,
  updateCustomer,
  updateCustomerContact,
  updateCustomerShipTo,
  type CustomerActionState,
} from "@/lib/customers";
import {
  customerContactSchema,
  customerFormSchema,
  customerShipToSchema,
} from "@/lib/validation/customers";

const customerIdSchema = z.preprocess(
  (value) => (typeof value === "string" ? value : ""),
  z.string().trim().min(1, "Customer ID is required."),
);
const contactIdSchema = z.preprocess(
  (value) => (typeof value === "string" ? value : ""),
  z.string().trim().min(1, "Contact ID is required."),
);
const shipToIdSchema = z.preprocess(
  (value) => (typeof value === "string" ? value : ""),
  z.string().trim().min(1, "Ship-to ID is required."),
);

const createOrUpdateCustomerSchema = z
  .object({
    customerId: customerIdSchema.optional(),
  })
  .and(customerFormSchema);

const customerChildActionSchema = z.object({
  customerId: customerIdSchema,
});

const customerContactChildActionSchema = customerChildActionSchema.extend({
  contactId: contactIdSchema,
});

const customerShipToChildActionSchema = customerChildActionSchema.extend({
  shipToId: shipToIdSchema,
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

function customerContactPayload(formData: FormData) {
  return {
    name: formData.get("name"),
    position: readOptionalFormString(formData, "position"),
    department: readOptionalFormString(formData, "department"),
    phone: readOptionalFormString(formData, "phone"),
    email: readOptionalFormString(formData, "email"),
    lineId: readOptionalFormString(formData, "lineId"),
    type: formData.get("type"),
    isPrimary: formData.get("isPrimary"),
    notes: readOptionalFormString(formData, "notes"),
  };
}

function customerShipToPayload(formData: FormData) {
  return {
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
  const customerIdResult = customerIdSchema.safeParse(
    readOptionalFormString(formData, "customerId"),
  );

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
    customerId: readOptionalFormString(formData, "customerId"),
    ...customerContactPayload(formData),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    const { customerId, ...contactInput } = parsed.data;
    await addCustomerContact(actor, customerId, contactInput);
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

export async function updateCustomerContactAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerContactChildActionSchema
    .and(customerContactSchema)
    .safeParse({
      customerId: readOptionalFormString(formData, "customerId"),
      contactId: readOptionalFormString(formData, "contactId"),
      ...customerContactPayload(formData),
    });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    const { customerId, contactId, ...contactInput } = parsed.data;
    await updateCustomerContact(
      actor,
      customerId,
      contactId,
      contactInput,
    );
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not update contact.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Contact updated." };
}

export async function deleteCustomerContactAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerContactChildActionSchema.safeParse({
    customerId: readOptionalFormString(formData, "customerId"),
    contactId: readOptionalFormString(formData, "contactId"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await deleteCustomerContact(actor, parsed.data.customerId, parsed.data.contactId);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not delete contact.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Contact deleted." };
}

export async function setPrimaryCustomerContactAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerContactChildActionSchema.safeParse({
    customerId: readOptionalFormString(formData, "customerId"),
    contactId: readOptionalFormString(formData, "contactId"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await setPrimaryCustomerContact(
      actor,
      parsed.data.customerId,
      parsed.data.contactId,
    );
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Could not update primary contact.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Primary contact updated." };
}

export async function addCustomerShipToAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerChildActionSchema.and(customerShipToSchema).safeParse({
    customerId: readOptionalFormString(formData, "customerId"),
    ...customerShipToPayload(formData),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    const { customerId, ...shipToInput } = parsed.data;
    await addCustomerShipTo(actor, customerId, shipToInput);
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

export async function updateCustomerShipToAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerShipToChildActionSchema
    .and(customerShipToSchema)
    .safeParse({
      customerId: readOptionalFormString(formData, "customerId"),
      shipToId: readOptionalFormString(formData, "shipToId"),
      ...customerShipToPayload(formData),
    });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    const { customerId, shipToId, ...shipToInput } = parsed.data;
    await updateCustomerShipTo(
      actor,
      customerId,
      shipToId,
      shipToInput,
    );
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not update ship-to.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Ship-to updated." };
}

export async function deleteCustomerShipToAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerShipToChildActionSchema.safeParse({
    customerId: readOptionalFormString(formData, "customerId"),
    shipToId: readOptionalFormString(formData, "shipToId"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await deleteCustomerShipTo(actor, parsed.data.customerId, parsed.data.shipToId);
  } catch (error) {
    return {
      message:
        error instanceof Error ? error.message : "Could not delete ship-to.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Ship-to deleted." };
}

export async function setDefaultCustomerShipToAction(
  _prevState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = customerShipToChildActionSchema.safeParse({
    customerId: readOptionalFormString(formData, "customerId"),
    shipToId: readOptionalFormString(formData, "shipToId"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const actor = await requireSession();

  try {
    await setDefaultCustomerShipTo(
      actor,
      parsed.data.customerId,
      parsed.data.shipToId,
    );
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Could not update default ship-to.",
    };
  }

  revalidatePath("/dashboard/customers");
  revalidatePath(customerPath(parsed.data.customerId));
  return { ok: true, message: "Default ship-to updated." };
}
