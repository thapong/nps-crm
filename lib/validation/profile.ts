import { z } from "zod";

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(8, "Current password must be at least 8 characters."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters."),
    confirmPassword: z
      .string()
      .min(8, "Confirm password must be at least 8 characters."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Confirm password must match the new password.",
  })
  .refine((value) => value.currentPassword !== value.newPassword, {
    path: ["newPassword"],
    message: "New password must be different from the old password.",
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type ChangePasswordActionState = {
  fieldErrors?: Partial<Record<keyof ChangePasswordInput, string[]>>;
  message?: string;
  ok?: boolean;
};
