import "server-only";

import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import { buildLeadVisibilityWhere, type LeadActor } from "@/lib/leads";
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
    convertedFromLeadId?: string | null;
  } & CustomerFormInput;
  contact?: CustomerContactInput;
  shipTo?: CustomerShipToInput;
};

export type LeadConversionInput = {
  id: string;
  companyName: string;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  lineId: string | null;
  province: string | null;
  city: string | null;
  address: string | null;
  source: string | null;
  notes: string | null;
  assignee: CustomerUserRef | null;
};

const customerUserSelect = {
  id: true,
  name: true,
  email: true,
} satisfies Prisma.UserSelect;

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
  createdBy: {
    select: customerUserSelect,
  },
  assignee: {
    select: customerUserSelect,
  },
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
  contacts: {
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
  },
  shipTos: {
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  },
} satisfies Prisma.CustomerSelect;

type CustomerListRecord = Prisma.CustomerGetPayload<{
  select: typeof customerListSelect;
}>;
type CustomerDetailRecord = Prisma.CustomerGetPayload<{
  select: typeof customerDetailSelect;
}>;

function customerCodePrefix(date: Date) {
  const year = String(date.getUTCFullYear() % 100).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `CU-${year}${month}${day}`;
}

function toDecimal(value: number | undefined) {
  return typeof value === "number" ? new Prisma.Decimal(value) : null;
}

function toCustomerContactDto(
  record: CustomerListRecord["contacts"][number] | CustomerDetailRecord["contacts"][number],
): CustomerContactDTO {
  return {
    id: record.id,
    customerId: record.customerId,
    name: record.name,
    position: record.position ?? undefined,
    department: record.department ?? undefined,
    phone: record.phone ?? undefined,
    email: record.email ?? undefined,
    lineId: record.lineId ?? undefined,
    type: record.type,
    isPrimary: record.isPrimary,
    notes: record.notes ?? undefined,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function toCustomerShipToDto(
  record: CustomerListRecord["shipTos"][number] | CustomerDetailRecord["shipTos"][number],
): CustomerShipToDTO {
  return {
    id: record.id,
    customerId: record.customerId,
    name: record.name,
    contactName: record.contactName ?? undefined,
    phone: record.phone ?? undefined,
    address: record.address,
    province: record.province ?? undefined,
    city: record.city ?? undefined,
    postalCode: record.postalCode ?? undefined,
    isDefault: record.isDefault,
    deliveryInstruction: record.deliveryInstruction ?? undefined,
    notes: record.notes ?? undefined,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function toCustomerDto(record: CustomerListRecord): CustomerListDTO {
  return {
    id: record.id,
    customerType: record.customerType,
    companyName: record.companyName,
    taxId: record.taxId,
    branchType: record.branchType,
    branchCode: record.branchCode,
    branchName: record.branchName,
    billingAddress: record.billingAddress,
    billingProvince: record.billingProvince,
    billingCity: record.billingCity,
    billingPostalCode: record.billingPostalCode,
    source: record.source,
    status: record.status,
    paymentTerms: record.paymentTerms,
    paymentMethod: record.paymentMethod,
    creditLimit: record.creditLimit === null ? null : record.creditLimit.toNumber(),
    priceLevel: record.priceLevel,
    currency: record.currency,
    vatMode: record.vatMode,
    withholdingTax: record.withholdingTax,
    defaultValidityDays: record.defaultValidityDays,
    notes: record.notes,
    convertedFromLeadId: record.convertedFromLeadId,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    createdBy: record.createdBy,
    assignee: record.assignee,
    primaryContact: record.contacts[0] ? toCustomerContactDto(record.contacts[0]) : null,
    defaultShipTo: record.shipTos[0] ? toCustomerShipToDto(record.shipTos[0]) : null,
  };
}

function toCustomerDetailDto(record: CustomerDetailRecord): CustomerDetailDTO {
  return {
    ...toCustomerDto(record),
    contacts: record.contacts.map(toCustomerContactDto),
    shipTos: record.shipTos.map(toCustomerShipToDto),
  };
}

function customerVisibilitySearchTerm(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function buildCustomerWhere(
  actor: CustomerActor,
  filters: CustomerListFiltersInput = {},
): Prisma.CustomerWhereInput {
  const where: Prisma.CustomerWhereInput[] = [buildCustomerVisibilityWhere(actor)];

  const search = customerVisibilitySearchTerm(filters.search);
  if (search) {
    where.push({
      OR: [
        { id: { contains: search } },
        { companyName: { contains: search } },
        { taxId: { contains: search } },
        { contacts: { some: { name: { contains: search } } } },
        { contacts: { some: { phone: { contains: search } } } },
        { contacts: { some: { email: { contains: search } } } },
      ],
    });
  }

  if (filters.status) {
    where.push({ status: filters.status });
  }

  if (filters.customerType) {
    where.push({ customerType: filters.customerType });
  }

  if (filters.source) {
    where.push({ source: filters.source });
  }

  if (filters.assigneeId) {
    where.push({ assigneeId: filters.assigneeId });
  }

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
    convertedFromLeadId: data.convertedFromLeadId ?? null,
  };
}

async function requireAccessibleCustomer(customerId: string, actor: CustomerActor) {
  const prisma = getPrisma();
  const customer = await prisma.customer.findFirst({
    where: {
      id: customerId,
      ...buildCustomerVisibilityWhere(actor),
    },
    select: {
      id: true,
      createdById: true,
      assigneeId: true,
      convertedFromLeadId: true,
    },
  });

  if (!customer) {
    throw new Error("Customer not found.");
  }

  return customer;
}

export function generateCustomerCode(date = new Date(), sequence = 1) {
  const prefix = customerCodePrefix(date);
  const suffix = String(sequence).padStart(3, "0");

  return `${prefix}${suffix}`;
}

export function buildCustomerVisibilityWhere(
  actor: CustomerActor,
): Prisma.CustomerWhereInput {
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

export function buildCustomerFromLeadData(
  actor: CustomerActor,
  lead: LeadConversionInput,
  options: { date?: Date; sequence?: number } = {},
) {
  const base = buildCustomerCreateData(
    actor,
    {
      customerType: "COMPANY",
      companyName: lead.companyName,
      taxId: undefined,
      branchType: "HEAD_OFFICE",
      branchCode: undefined,
      branchName: undefined,
      billingAddress: lead.address ?? lead.companyName,
      billingProvince: lead.province ?? undefined,
      billingCity: lead.city ?? undefined,
      billingPostalCode: undefined,
      source: lead.source ?? undefined,
      status: "ACTIVE",
      paymentTerms: undefined,
      paymentMethod: undefined,
      creditLimit: undefined,
      priceLevel: undefined,
      currency: "THB",
      vatMode: "EXCLUDED",
      withholdingTax: false,
      defaultValidityDays: 15,
      notes: lead.notes ?? undefined,
      assigneeId: lead.assignee?.id ?? actor.id,
    },
    {
      contact: {
        name: lead.contactName ?? lead.companyName,
        position: undefined,
        department: undefined,
        phone: lead.contactPhone ?? undefined,
        email: lead.contactEmail ?? undefined,
        lineId: lead.lineId ?? undefined,
        type: "PURCHASING",
        isPrimary: true,
        notes: lead.notes ?? undefined,
      },
      shipTo: {
        name: lead.companyName,
        contactName: lead.contactName ?? undefined,
        phone: lead.contactPhone ?? undefined,
        address: lead.address ?? lead.companyName,
        province: lead.province ?? undefined,
        city: lead.city ?? undefined,
        postalCode: undefined,
        isDefault: true,
        deliveryInstruction: undefined,
        notes: lead.notes ?? undefined,
      },
    },
    options,
  );

  return {
    customer: {
      ...base.customer,
      convertedFromLeadId: lead.id,
    },
    contact: base.contact,
    shipTo: base.shipTo,
  };
}

async function requireAccessibleLeadForConversion(
  prisma: Prisma.TransactionClient,
  leadId: string,
  actor: LeadActor,
) {
  const lead = await prisma.lead.findFirst({
    where: {
      id: leadId,
      ...buildLeadVisibilityWhere(actor),
    },
    select: {
      id: true,
      customerId: true,
      companyName: true,
      contactName: true,
      contactPhone: true,
      contactEmail: true,
      lineId: true,
      province: true,
      city: true,
      address: true,
      source: true,
      notes: true,
      assignee: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!lead) {
    throw new Error("Lead not found.");
  }

  if (lead.customerId) {
    throw new Error("Lead already converted.");
  }

  return lead;
}

export async function listCustomers(
  actor: CustomerActor,
  filters: CustomerListFiltersInput = {},
) {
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
    where: {
      id: customerId,
      ...buildCustomerVisibilityWhere(actor),
    },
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
  let sequence = await prisma.customer.count({
    where: {
      id: {
        startsWith: prefix,
      },
    },
  });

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
      if (!isUniqueConstraintError(error)) {
        throw error;
      }

      sequence += 1;
    }
  }

  throw new Error("Could not create customer.");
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
        convertedFromLeadId: existing.convertedFromLeadId,
      }),
    },
    select: customerDetailSelect,
  });

  return toCustomerDetailDto(customer);
}

export async function deleteCustomer(
  actor: CustomerActor,
  customerId: string,
) {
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
  const prisma = getPrisma();
  await requireAccessibleCustomer(customerId, actor);

  const contact = await prisma.customerContact.findFirst({
    where: { id: contactId, customerId },
  });

  if (!contact) {
    throw new Error("Contact not found.");
  }

  await prisma.customerContact.updateMany({
    where: { customerId },
    data: { isPrimary: false },
  });

  return prisma.customerContact.update({
    where: { id: contactId },
    data: { isPrimary: true },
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

export async function convertLeadToCustomer(
  actor: CustomerActor,
  leadId: string,
) {
  const prisma = getPrisma();

  return prisma.$transaction(async (tx) => {
    const lead = await requireAccessibleLeadForConversion(tx, leadId, actor);
    const date = new Date();
    const prefix = customerCodePrefix(date);
    const sequence = await tx.customer.count({
      where: {
        id: {
          startsWith: prefix,
        },
      },
    });
    const data = buildCustomerFromLeadData(
      actor,
      {
        ...lead,
        assignee: lead.assignee,
      },
      {
        date,
        sequence: sequence + 1,
      },
    );

    const customer = await tx.customer.create({
      data: {
        ...toCustomerWriteData(data.customer),
        contacts: data.contact ? { create: data.contact } : undefined,
        shipTos: data.shipTo ? { create: data.shipTo } : undefined,
      },
      select: customerDetailSelect,
    });

    await tx.lead.update({
      where: { id: leadId },
      data: {
        status: "CONVERTED",
        customerId: customer.id,
      },
    });

    return toCustomerDetailDto(customer);
  });
}

export function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
