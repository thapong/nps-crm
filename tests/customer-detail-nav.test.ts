import { describe, expect, it } from "vitest";
import { buildCustomerDetailTabHref } from "@/app/(dashboard)/dashboard/customers/[id]/customer-detail-nav";

describe("buildCustomerDetailTabHref", () => {
  it("builds view tab links from the default customer detail route", () => {
    expect(buildCustomerDetailTabHref("CU-1", "contacts")).toBe(
      "/dashboard/customers/CU-1?tab=contacts",
    );
  });

  it("builds edit tab links when given the edit base path", () => {
    expect(
      buildCustomerDetailTabHref("CU-1", "ship-to", "/dashboard/customers/CU-1/edit"),
    ).toBe("/dashboard/customers/CU-1/edit?tab=ship-to");
  });
});
