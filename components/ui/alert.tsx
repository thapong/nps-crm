import * as React from "react";
import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "destructive";
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-md border border-panel-border bg-white px-3 py-2 text-sm",
        variant === "destructive" &&
          "border-destructive/30 bg-destructive/5 text-destructive",
        className,
      )}
      {...props}
    />
  );
}
