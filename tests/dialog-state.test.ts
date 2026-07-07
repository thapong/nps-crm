import { describe, expect, it } from "vitest";
import { getActionDialogOpen, getUserDialogOpen } from "@/lib/dialog-state";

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

describe("getActionDialogOpen", () => {
  it("closes a dialog after a successful action", () => {
    expect(getActionDialogOpen(true, { ok: true })).toBe(false);
  });

  it("keeps a dialog open when validation errors are returned", () => {
    expect(
      getActionDialogOpen(true, {
        message: "Check the highlighted fields.",
        fieldErrors: { name: ["Required"] },
      }),
    ).toBe(true);
  });
});
