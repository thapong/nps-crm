import { describe, expect, it } from "vitest";
import { changePasswordSchema } from "@/lib/validation/profile";

describe("changePasswordSchema", () => {
  it("accepts matching old and new password fields", () => {
    const result = changePasswordSchema.parse({
      currentPassword: "OldPassword123!",
      newPassword: "NewPassword123!",
      confirmPassword: "NewPassword123!",
    });

    expect(result.currentPassword).toBe("OldPassword123!");
    expect(result.newPassword).toBe("NewPassword123!");
  });

  it("rejects mismatched confirmation password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "OldPassword123!",
      newPassword: "NewPassword123!",
      confirmPassword: "Different123!",
    });

    expect(result.success).toBe(false);
  });

  it("rejects reusing the old password", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "SamePassword123!",
      newPassword: "SamePassword123!",
      confirmPassword: "SamePassword123!",
    });

    expect(result.success).toBe(false);
  });
});
