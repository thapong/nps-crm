"use server";

import { redirect } from "next/navigation";
import { getPrisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/session";
import { loginSchema, type LoginActionState } from "@/lib/validation/auth";

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      status: true,
    },
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { message: "Invalid email or password." };
  }

  if (user.status !== "ACTIVE") {
    return {
      message: `This account is ${user.status.toLowerCase()} and cannot sign in.`,
    };
  }

  await setSessionCookie({
    userId: user.id,
    role: user.role,
  });

  redirect("/dashboard");
}
