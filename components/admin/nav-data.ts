import { LayoutDashboard, Users } from "lucide-react";

export const adminNavItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/users",
    label: "Users",
    icon: Users,
    adminOnly: true,
  },
];
