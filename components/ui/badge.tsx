import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-workspace text-foreground",
        active: "bg-status-active/10 text-status-active",
        pending: "bg-status-pending/10 text-status-pending",
        inactive: "bg-status-inactive/10 text-status-inactive",
        suspended: "bg-status-suspended/10 text-status-suspended",
        admin: "bg-admin-orange/10 text-admin-orange",
        user: "bg-tile-blue/10 text-tile-blue",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
