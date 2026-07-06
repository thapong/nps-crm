import "server-only";

import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import type {
  LeadActivityInput,
  LeadFormInput,
  LeadListFiltersInput,
  LeadStatus,
} from "@/lib/validation/leads";
import type { CurrentUser } from "@/lib/auth";

export type LeadActor = Pick<CurrentUser, "id" | "role">;

export type LeadActionState = {
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
  ok?: boolean;
};

type LeadUserRef = {
  id: string;
  name: string;
  email: string;
};

type LeadBaseDTO = {
  id: string;
  companyName: string;
  contactName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  lineId: string | null;
  province: string | null;
  city: string | null;
  address: string | null;
  status: LeadStatus;
  source: string | null;
  estimatedValue: number | null;
  notes: string | null;
  customerId: string | null;
  customer: {
    id: string;
    companyName: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy: LeadUserRef;
  assignee: LeadUserRef | null;
};

export type LeadActivityDTO = {
  id: string;
  leadId: string;
  type: LeadActivityInput["type"];
  description: string;
  followUpDate: Date | null;
  createdAt: Date;
};

export type LeadImageDTO = {
  id: string;
  leadId: string;
  filePath: string;
  fileName: string;
  createdAt: Date;
};

export type LeadListDTO = LeadBaseDTO;

export type LeadDetailDTO = LeadBaseDTO & {
  activities: LeadActivityDTO[];
  images: LeadImageDTO[];
};

export type LeadCreateData = {
  id: string;
  companyName: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  lineId: string | null;
  province: string | null;
  city: string | null;
  address: string | null;
  source: string | null;
  notes: string | null;
  estimatedValue: number;
  status: LeadStatus;
  createdById: string;
  assigneeId: string;
};

const leadListSelect = {
  id: true,
  companyName: true,
  contactName: true,
  contactPhone: true,
  contactEmail: true,
  lineId: true,
  province: true,
  city: true,
  address: true,
  status: true,
  source: true,
  estimatedValue: true,
  notes: true,
  customerId: true,
  customer: {
    select: {
      id: true,
      companyName: true,
    },
  },
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  assignee: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.LeadSelect;

const leadDetailSelect = {
  ...leadListSelect,
  activities: {
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      leadId: true,
      type: true,
      description: true,
      followUpDate: true,
      createdAt: true,
    },
  },
  images: {
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      leadId: true,
      filePath: true,
      fileName: true,
      createdAt: true,
    },
  },
} satisfies Prisma.LeadSelect;

type LeadListRecord = Prisma.LeadGetPayload<{ select: typeof leadListSelect }>;
type LeadDetailRecord = Prisma.LeadGetPayload<{ select: typeof leadDetailSelect }>;

function leadNumberPrefix(date: Date) {
  const year = String(date.getUTCFullYear() % 100).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `LD-${year}${month}${day}`;
}

function toLeadNumberDate(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function toUtcDayStart(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function toUtcDayEnd(date: Date) {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );
}

function toLeadBaseDto(record: LeadListRecord): LeadBaseDTO {
  return {
    id: record.id,
    companyName: record.companyName,
    contactName: record.contactName,
    contactPhone: record.contactPhone,
    contactEmail: record.contactEmail,
    lineId: record.lineId,
    province: record.province,
    city: record.city,
    address: record.address,
    status: record.status,
    source: record.source,
    estimatedValue: record.estimatedValue ? record.estimatedValue.toNumber() : null,
    notes: record.notes,
    customerId: record.customerId,
    customer: record.customer,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    createdBy: record.createdBy,
    assignee: record.assignee,
  };
}

function toLeadDetailDto(record: LeadDetailRecord): LeadDetailDTO {
  return {
    ...toLeadBaseDto(record),
    activities: record.activities,
    images: record.images,
  };
}

function normalizeLeadSearchTerm(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function buildLeadWhere(
  actor: LeadActor,
  filters: LeadListFiltersInput = {},
): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput[] = [buildLeadVisibilityWhere(actor)];

  const search = normalizeLeadSearchTerm(filters.search);
  if (search) {
    where.push({
      OR: [
        { companyName: { contains: search } },
        { contactName: { contains: search } },
        { contactPhone: { contains: search } },
        { contactEmail: { contains: search } },
        { lineId: { contains: search } },
        { source: { contains: search } },
        { notes: { contains: search } },
      ],
    });
  }

  if (filters.status) {
    where.push({ status: filters.status });
  }

  if (filters.source) {
    where.push({ source: filters.source });
  }

  if (filters.assigneeId) {
    where.push({ assigneeId: filters.assigneeId });
  }

  if (filters.createdById) {
    where.push({ createdById: filters.createdById });
  }

  if (filters.from || filters.to) {
    where.push({
      createdAt: {
        ...(filters.from ? { gte: toUtcDayStart(filters.from) } : {}),
        ...(filters.to ? { lte: toUtcDayEnd(filters.to) } : {}),
      },
    });
  }

  return where.length === 1 ? where[0] : { AND: where };
}

function toLeadWriteData(
  data: LeadCreateData,
) {
  return {
    id: data.id,
    companyName: data.companyName,
    contactName: data.contactName,
    contactPhone: data.contactPhone,
    contactEmail: data.contactEmail,
    lineId: data.lineId,
    province: data.province,
    city: data.city,
    address: data.address,
    source: data.source,
    notes: data.notes,
    estimatedValue: new Prisma.Decimal(data.estimatedValue),
    status: data.status,
    createdById: data.createdById,
    assigneeId: data.assigneeId,
  };
}

async function requireAccessibleLead(leadId: string, actor: LeadActor) {
  const prisma = getPrisma();
  const lead = await prisma.lead.findFirst({
    where: {
      id: leadId,
      ...buildLeadVisibilityWhere(actor),
    },
    select: {
      id: true,
      createdById: true,
      assigneeId: true,
    },
  });

  if (!lead) {
    throw new Error("Lead not found.");
  }

  return lead;
}

export function generateLeadNumber(date = new Date(), sequence = 1) {
  const normalizedDate = toLeadNumberDate(date);
  const prefix = leadNumberPrefix(normalizedDate);
  const suffix = String(sequence).padStart(3, "0");

  return `${prefix}${suffix}`;
}

export function buildLeadVisibilityWhere(actor: LeadActor): Prisma.LeadWhereInput {
  return actor.role === "ADMIN" ? {} : { createdById: actor.id };
}

export function buildLeadCreateData(
  actor: LeadActor,
  input: LeadFormInput,
  options: { date?: Date; sequence?: number } = {},
): LeadCreateData {
  const date = options.date ?? new Date();
  const sequence = options.sequence ?? 1;
  const assigneeId = input.assigneeId ?? actor.id;
  const createdById = actor.id;
  const id = generateLeadNumber(date, sequence);

  return {
    id,
    companyName: input.companyName,
    contactName: input.contactName,
    contactPhone: input.contactPhone,
    contactEmail: input.contactEmail,
    lineId: input.lineId ?? null,
    province: input.province ?? null,
    city: input.city ?? null,
    address: input.address ?? null,
    source: input.source ?? null,
    notes: input.notes ?? null,
    estimatedValue: input.estimatedValue,
    status: input.status,
    createdById,
    assigneeId,
  };
}

export async function listLeads(
  actor: LeadActor,
  filters: LeadListFiltersInput = {},
) {
  const prisma = getPrisma();
  const leads = await prisma.lead.findMany({
    where: buildLeadWhere(actor, filters),
    select: leadListSelect,
    orderBy: [{ createdAt: "desc" }, { updatedAt: "desc" }],
  });

  return leads.map(toLeadBaseDto);
}

export async function getLeadById(actor: LeadActor, leadId: string) {
  const prisma = getPrisma();
  const lead = await prisma.lead.findFirst({
    where: {
      id: leadId,
      ...buildLeadVisibilityWhere(actor),
    },
    select: leadDetailSelect,
  });

  return lead ? toLeadDetailDto(lead) : null;
}

export async function createLead(actor: LeadActor, input: LeadFormInput) {
  const prisma = getPrisma();
  const date = new Date();
  const prefix = leadNumberPrefix(date);
  let sequence = await prisma.lead.count({
    where: {
      id: {
        startsWith: prefix,
      },
    },
  });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const data = buildLeadCreateData(actor, input, {
      date,
      sequence: sequence + 1,
    });

    try {
      const lead = await prisma.lead.create({
        data: toLeadWriteData(data),
        select: leadDetailSelect,
      });

      return toLeadDetailDto(lead);
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }

      sequence += 1;
    }
  }

  throw new Error("Could not create lead.");
}

export async function updateLead(
  actor: LeadActor,
  leadId: string,
  input: LeadFormInput,
) {
  const prisma = getPrisma();
  const existing = await requireAccessibleLead(leadId, actor);
  const lead = await prisma.lead.update({
    where: { id: leadId },
    data: {
      companyName: input.companyName,
      contactName: input.contactName,
      contactPhone: input.contactPhone,
      contactEmail: input.contactEmail,
      lineId: input.lineId ?? null,
      province: input.province ?? null,
      city: input.city ?? null,
      address: input.address ?? null,
      source: input.source ?? null,
      notes: input.notes ?? null,
      estimatedValue: new Prisma.Decimal(input.estimatedValue),
      status: input.status,
      assigneeId: input.assigneeId ?? existing.assigneeId ?? actor.id,
    },
    select: leadDetailSelect,
  });

  return toLeadDetailDto(lead);
}

export async function deleteLead(actor: LeadActor, leadId: string) {
  const prisma = getPrisma();
  await requireAccessibleLead(leadId, actor);
  await prisma.lead.delete({ where: { id: leadId } });
}

export async function addLeadActivity(
  actor: LeadActor,
  leadId: string,
  input: LeadActivityInput,
) {
  const prisma = getPrisma();
  await requireAccessibleLead(leadId, actor);
  const activity = await prisma.leadActivity.create({
    data: {
      leadId,
      type: input.type,
      description: input.description,
      followUpDate: input.followUpDate ?? null,
    },
    select: {
      id: true,
      leadId: true,
      type: true,
      description: true,
      followUpDate: true,
      createdAt: true,
    },
  });

  return activity;
}

export async function addLeadImage(
  actor: LeadActor,
  leadId: string,
  input: { filePath: string; fileName: string },
) {
  const prisma = getPrisma();
  await requireAccessibleLead(leadId, actor);
  const image = await prisma.leadImage.create({
    data: {
      leadId,
      filePath: input.filePath,
      fileName: input.fileName,
    },
    select: {
      id: true,
      leadId: true,
      filePath: true,
      fileName: true,
      createdAt: true,
    },
  });

  return image;
}

export function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
