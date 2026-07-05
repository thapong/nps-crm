"use server";

import { getPrisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { requireSession } from "@/lib/auth";
import {
  changePasswordSchema,
  type ChangePasswordActionState,
} from "@/lib/validation/profile";

export async function changePasswordAction(
  _prevState: ChangePasswordActionState,
  formData: FormData,
): Promise<ChangePasswordActionState> {
  const currentUser = await requireSession();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id: currentUser.id },
    select: { id: true, passwordHash: true },
  });

  if (!user) {
    return { message: "Your account could not be found." };
  }

  const passwordMatches = await verifyPassword(
    parsed.data.currentPassword,
    user.passwordHash,
  );

  if (!passwordMatches) {
    return {
      fieldErrors: {
        currentPassword: ["Old password is incorrect."],
      },
      message: "Old password verification failed.",
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(parsed.data.newPassword),
    },
  });

  return { ok: true, message: "Password changed successfully." };
}
