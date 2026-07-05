"use server";

import { revalidatePath } from "next/cache";
import {
  createUserAsAdmin,
  isUniqueConstraintError,
  updateUserAsAdmin,
} from "@/lib/users";
import {
  createUserSchema,
  editUserSchema,
  type UserActionState,
} from "@/lib/validation/users";

export async function createUserAction(
  _prevState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  try {
    await createUserAsAdmin(parsed.data);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        fieldErrors: { email: ["Email is already in use."] },
        message: "Could not create user.",
      };
    }

    return { message: "Could not create user." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/users");
  return { ok: true, message: "User created." };
}

export async function updateUserAction(
  _prevState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const parsed = editUserSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      message: "Check the highlighted fields.",
    };
  }

  try {
    await updateUserAsAdmin(parsed.data);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        fieldErrors: { email: ["Email is already in use."] },
        message: "Could not update user.",
      };
    }

    return {
      message:
        error instanceof Error ? error.message : "Could not update user.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/users");
  return { ok: true, message: "User updated." };
}
