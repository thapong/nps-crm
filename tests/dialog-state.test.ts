import { describe, expect, it } from "vitest";
import { getUserDialogOpen } from "@/lib/dialog-state";

describe("getUserDialogOpen", () => {
  it("closes a user dialog after a successful action", () => {
    expect(getUserDialogOpen(true, { ok: true })).toBe(false);
  });

  it("keeps a user dialog open after validation errors", () => {
    expect(
      getUserDialogOpen(true, {
        message: "Check fields.",
        fieldErrors: { email: ["Email is required."] },
      }),
    ).toBe(true);
  });
});
