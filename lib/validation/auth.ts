import { z } from "zod";

export const roleSchema = z.enum(["ADMIN", "USER"]);

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const sessionPayloadSchema = z.object({
  userId: z.string().min(1),
  role: roleSchema,
  exp: z.number().int().positive(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

export type LoginActionState = {
  fieldErrors?: Partial<Record<keyof LoginInput, string[]>>;
  message?: string;
};
