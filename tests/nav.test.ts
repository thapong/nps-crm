import { describe, expect, it } from "vitest";
import {
  getVisibleAdminNavItems,
  profileMenuItems,
} from "@/components/admin/nav-data";

describe("getVisibleAdminNavItems", () => {
  it("shows Leads for user roles", () => {
    const navItems = getVisibleAdminNavItems("USER");
    const settings = navItems.find((item) => item.label === "Settings");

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
      ]),
    );
  });

  it("hides Users menu for non-admin roles", () => {
    const navItems = getVisibleAdminNavItems("USER");
    const labels = JSON.stringify(navItems);

    expect(labels).not.toContain("Users");
    expect(labels).not.toContain("/dashboard/users");
  });

  it("shows Leads and Users under Settings for admin roles", () => {
    const navItems = getVisibleAdminNavItems("ADMIN");
    const settings = navItems.find((item) => item.label === "Settings");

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
        }),
      ]),
    );
  });
});

describe("profileMenuItems", () => {
  it("contains Profile and Logout menu entries", () => {
    expect(profileMenuItems).toEqual([
      { label: "Profile", href: "/dashboard/profile" },
      { label: "Logout", action: "logout" },
    ]);
  });
});
