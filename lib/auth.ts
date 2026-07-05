import "server-only";

import { redirect } from "next/navigation";
import { getPrisma } from "@/lib/prisma";
import { getSessionCookie } from "@/lib/session";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  status: "ACTIVE" | "PENDING" | "INACTIVE" | "SUSPENDED";
};

export async function getSession() {
  return getSessionCookie();
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  return user;
}

export async function requireSession() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireSession();

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return user;
}
