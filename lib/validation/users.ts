import { z } from "zod";
import { roleSchema } from "@/lib/validation/auth";

export const userStatusSchema = z.enum([
  "ACTIVE",
  "PENDING",
  "INACTIVE",
  "SUSPENDED",
]);

const baseUserFields = {
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  role: roleSchema,
  status: userStatusSchema,
};

export const createUserSchema = z.object({
  ...baseUserFields,
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const editUserSchema = z.object({
  id: z.string().min(1),
  ...baseUserFields,
  password: z
    .string()
    .optional()
    .transform((value) => (value?.trim() ? value : undefined))
    .pipe(
      z
        .string()
        .min(8, "Password must be at least 8 characters.")
        .optional(),
    ),
});

export type UserRole = z.infer<typeof roleSchema>;
export type UserStatus = z.infer<typeof userStatusSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type EditUserInput = z.infer<typeof editUserSchema>;

export type UserActionState = {
  fieldErrors?: Record<string, string[] | undefined>;
  message?: string;
  ok?: boolean;
};
