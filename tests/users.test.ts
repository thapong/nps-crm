import { describe, expect, it } from "vitest";
import { createUserSchema, editUserSchema } from "@/lib/validation/users";
import { canChangeOwnAdminAccess } from "@/lib/users-policy";

describe("createUserSchema", () => {
  it("accepts supported roles and statuses", () => {
    const result = createUserSchema.parse({
      name: "Jane Admin",
      email: "JANE@Example.COM",
      password: "Password123!",
      role: "ADMIN",
      status: "SUSPENDED",
    });

    expect(result.email).toBe("jane@example.com");
    expect(result.role).toBe("ADMIN");
    expect(result.status).toBe("SUSPENDED");
  });

  it("rejects unsupported roles", () => {
    const result = createUserSchema.safeParse({
      name: "Jane",
      email: "jane@example.com",
      password: "Password123!",
      role: "OWNER",
      status: "ACTIVE",
    });

    expect(result.success).toBe(false);
  });
});

describe("editUserSchema", () => {
  it("allows an empty optional password", () => {
    const result = editUserSchema.parse({
      id: "ck-test-user",
      name: "Jane User",
      email: "jane@example.com",
      password: "",
      role: "USER",
      status: "ACTIVE",
    });

    expect(result.password).toBeUndefined();
  });
});

describe("canChangeOwnAdminAccess", () => {
  it("rejects removing the only active Admin from active admin access", () => {
    const result = canChangeOwnAdminAccess({
      isSelf: true,
      activeAdminCount: 1,
      nextRole: "USER",
      nextStatus: "ACTIVE",
    });

    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("only active Admin");
  });

  it("allows changing another user", () => {
    const result = canChangeOwnAdminAccess({
      isSelf: false,
      activeAdminCount: 1,
      nextRole: "USER",
      nextStatus: "INACTIVE",
    });

    expect(result.allowed).toBe(true);
  });
});
