import { describe, expect, it } from "vitest";
import {
  customerWorkspaceTabs,
  readCustomerWorkspaceTab,
} from "@/app/(dashboard)/dashboard/customers/[id]/detail-tabs";

describe("readCustomerWorkspaceTab", () => {
  it("defaults to summary when the query value is missing or invalid", () => {
    expect(readCustomerWorkspaceTab(undefined)).toBe("summary");
    expect(readCustomerWorkspaceTab("unknown")).toBe("summary");
  });

  it("accepts the supported workspace tabs", () => {
    expect(customerWorkspaceTabs).toEqual([
      "summary",
      "contacts",
      "ship-to",
      "quotation",
    ]);
    expect(readCustomerWorkspaceTab("contacts")).toBe("contacts");
    expect(readCustomerWorkspaceTab("ship-to")).toBe("ship-to");
  });
});
