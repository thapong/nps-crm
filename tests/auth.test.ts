import { describe, expect, it } from "vitest";
import { loginSchema, sessionPayloadSchema } from "@/lib/validation/auth";

describe("loginSchema", () => {
  it("normalizes trimmed lowercase email", () => {
    const result = loginSchema.parse({
      email: "  ADMIN@Example.COM ",
      password: "Admin123!@#",
    });

    expect(result.email).toBe("admin@example.com");
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "Admin123!@#",
    });

    expect(result.success).toBe(false);
  });

  it("rejects short password", () => {
    const result = loginSchema.safeParse({
      email: "admin@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });
});

describe("sessionPayloadSchema", () => {
  it("accepts a minimal Admin session payload", () => {
    const result = sessionPayloadSchema.parse({
      userId: "ck-test-user",
      role: "ADMIN",
      exp: 4_102_444_800,
    });

    expect(result.role).toBe("ADMIN");
  });

  it("rejects invalid roles", () => {
    const result = sessionPayloadSchema.safeParse({
      userId: "ck-test-user",
      role: "OWNER",
      exp: 4_102_444_800,
    });

    expect(result.success).toBe(false);
  });
});
