import { describe, expect, it } from "vitest";
import { adminNavItems } from "@/components/admin/nav-data";

describe("adminNavItems", () => {
  it("places Leads and Users under Settings", () => {
    const settings = adminNavItems.find((item) => item.label === "Settings");

    expect(settings).toBeDefined();
    expect(settings?.children).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          href: "/dashboard/customers",
          label: "Customers",
        }),
        expect.objectContaining({
          href: "/dashboard/leads",
          label: "Leads",
        }),
        expect.objectContaining({
          href: "/dashboard/users",
          label: "Users",
          adminOnly: true,
        }),
      ]),
    );
  });
});
