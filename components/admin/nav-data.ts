import { Building2, LayoutDashboard, Settings, Target, Users } from "lucide-react";

type UserRole = "ADMIN" | "USER";

export const adminNavItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Settings",
    icon: Settings,
    children: [
      {
        href: "/dashboard/customers",
        label: "Customers",
        icon: Building2,
      },
      {
        href: "/dashboard/leads",
        label: "Leads",
        icon: Target,
      },
      {
        href: "/dashboard/users",
        label: "Users",
        icon: Users,
        adminOnly: true,
      },
    ],
  },
];

export const profileMenuItems = [
  { label: "Profile", href: "/dashboard/profile" },
  { label: "Logout", action: "logout" },
] as const;

export function getVisibleAdminNavItems(role: UserRole) {
  return adminNavItems
    .map((item) => ({
      ...item,
      children: item.children?.filter(
        (child) => !child.adminOnly || role === "ADMIN",
      ),
    }))
    .filter((item) => "href" in item || (item.children?.length ?? 0) > 0);
}
