import { LayoutDashboard, Settings, Users } from "lucide-react";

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
        href: "/dashboard/users",
        label: "Users",
        icon: Users,
        adminOnly: true,
      },
    ],
  },
];
