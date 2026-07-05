import "server-only";

import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { requireAdmin } from "@/lib/auth";
import { canChangeOwnAdminAccess } from "@/lib/users-policy";
import type {
  CreateUserInput,
  EditUserInput,
  UserRole,
  UserStatus,
} from "@/lib/validation/users";

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type UserDTO = Prisma.UserGetPayload<{ select: typeof userSelect }>;

export type UserFilters = {
  query?: string;
  role?: UserRole | "ALL";
  status?: UserStatus | "ALL";
};

export async function getUserStats() {
  const prisma = getPrisma();
  const [total, active, pending, inactive, suspended] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.user.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { status: "INACTIVE" } }),
    prisma.user.count({ where: { status: "SUSPENDED" } }),
  ]);

  return { total, active, pending, inactive, suspended };
}

export async function listUsers(filters: UserFilters = {}) {
  await requireAdmin();

  const prisma = getPrisma();
  const where: Prisma.UserWhereInput = {};
  const query = filters.query?.trim();

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { email: { contains: query } },
    ];
  }

  if (filters.role && filters.role !== "ALL") {
    where.role = filters.role;
  }

  if (filters.status && filters.status !== "ALL") {
    where.status = filters.status;
  }

  return prisma.user.findMany({
    where,
    select: userSelect,
    orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function createUserAsAdmin(input: CreateUserInput) {
  await requireAdmin();

  const prisma = getPrisma();
  const passwordHash = await hashPassword(input.password);

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      status: input.status,
    },
    select: userSelect,
  });
}

export async function updateUserAsAdmin(input: EditUserInput) {
  const currentUser = await requireAdmin();
  const prisma = getPrisma();

  const target = await prisma.user.findUnique({
    where: { id: input.id },
    select: { id: true },
  });

  if (!target) {
    throw new Error("User not found.");
  }

  const activeAdminCount = await prisma.user.count({
    where: { role: "ADMIN", status: "ACTIVE" },
  });
  const accessChange = canChangeOwnAdminAccess({
    isSelf: currentUser.id === input.id,
    activeAdminCount,
    nextRole: input.role,
    nextStatus: input.status,
  });

  if (!accessChange.allowed) {
    throw new Error(accessChange.reason);
  }

  return prisma.user.update({
    where: { id: input.id },
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
      status: input.status,
      ...(input.password
        ? { passwordHash: await hashPassword(input.password) }
        : {}),
    },
    select: userSelect,
  });
}

export function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
