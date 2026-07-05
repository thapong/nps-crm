"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Hexagon,
  LogOut,
  Menu,
  Search,
  UserRound,
  X,
} from "lucide-react";
import {
  getVisibleAdminNavItems,
  profileMenuItems,
} from "@/components/admin/nav-data";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { CurrentUser } from "@/lib/auth";

type AdminShellProps = {
  children: ReactNode;
  user: CurrentUser;
  logoutAction: () => Promise<void>;
};

export function AdminShell({ children, user, logoutAction }: AdminShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navItems = useMemo(
    () => getVisibleAdminNavItems(user.role),
    [user.role],
  );

  const sidebar = (forceExpanded = false) => {
    const isCollapsed = forceExpanded ? false : collapsed;

    return (
    <TooltipProvider delayDuration={100}>
      <aside
        className={cn(
          "flex h-full flex-col border-r border-panel-border bg-sidebar text-xs shadow-sm transition-[width]",
          isCollapsed ? "w-[4.5rem]" : "w-56",
        )}
      >
        <div className="flex h-10 items-center justify-center border-b border-panel-border">
          <div className="relative flex h-8 w-8 items-center justify-center text-admin-orange">
            <Hexagon className="absolute h-8 w-8 stroke-[2.5]" />
            <span className="text-sm font-black leading-none">W</span>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const itemKey = "href" in item ? item.href : item.label;

            if (item.children?.length) {
              const groupActive = item.children.some((child) =>
                isActive(pathname, child.href),
              );

              if (isCollapsed) {
                return (
                  <div key={itemKey}>
                    {item.children.map((child) => (
                      <CollapsedNavLink
                        key={child.href}
                        active={isActive(pathname, child.href)}
                        href={child.href}
                        icon={Icon}
                        label={`${item.label} / ${child.label}`}
                        onNavigate={() => setMobileOpen(false)}
                      />
                    ))}
                  </div>
                );
              }

              return (
                <div key={itemKey} className="mb-2">
                  <div
                    className={cn(
                      "mx-2 flex h-9 items-center gap-3 rounded-md px-3 font-semibold text-muted",
                      groupActive && "text-admin-orange",
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  <div className="ml-8">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "mx-2 mb-1 flex h-9 items-center gap-2 rounded-md px-3 font-medium text-muted transition-colors hover:bg-sidebar-active hover:text-admin-orange",
                            isActive(pathname, child.href) &&
                              "bg-sidebar-active text-admin-orange",
                          )}
                        >
                          <ChildIcon className="h-4 w-4 shrink-0" />
                          <span>{child.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            }

            const href = "href" in item ? item.href : undefined;

            if (!href) {
              return null;
            }

            const active = isActive(pathname, href);

            if (isCollapsed) {
              return (
                <CollapsedNavLink
                  key={href}
                  active={active}
                  href={href}
                  icon={Icon}
                  label={item.label}
                  onNavigate={() => setMobileOpen(false)}
                />
              );
            }

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "mx-2 mb-1 flex h-11 items-center gap-3 rounded-md px-3 font-medium text-muted transition-colors hover:bg-sidebar-active hover:text-admin-orange",
                  active && "bg-sidebar-active text-admin-orange",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </TooltipProvider>
    );
  };

  return (
    <div className="min-h-screen bg-workspace">
      <header
        className={cn(
          "fixed right-0 top-0 z-40 flex h-10 items-center bg-admin-orange text-white shadow-sm",
          "left-0 md:left-[4.5rem]",
          !collapsed && "md:left-56",
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-2 h-8 w-8 text-white hover:bg-white/15 hover:text-white md:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-2 hidden h-8 w-8 text-white hover:bg-white/15 hover:text-white md:inline-flex"
          onClick={() => setCollapsed((value) => !value)}
          aria-label="Toggle menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
        <div className="ml-auto flex h-full items-center gap-1 pr-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-white hover:bg-white/15 hover:text-white"
            aria-label="Search"
          >
            <Search className="h-5 w-5 stroke-[1.75]" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="relative h-8 w-8 text-white hover:bg-white/15 hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5 stroke-[1.75]" />
            <span className="absolute right-1 top-0 flex h-3.5 min-w-3.5 items-center justify-center rounded-full border border-admin-orange bg-white px-0.5 text-[9px] font-bold leading-none text-admin-orange">
              1
            </span>
          </Button>
          <div className="relative">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-white/15 hover:text-white"
              onClick={() => setProfileOpen((value) => !value)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
            >
              <UserRound className="h-6 w-6 stroke-[1.75]" />
              <span className="sr-only">{user.name}</span>
            </Button>
            {profileOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-9 w-48 rounded-md border border-panel-border bg-white py-1 text-sm text-foreground shadow-lg"
              >
                <div className="flex items-center gap-2 border-b border-panel-border px-3 py-2 text-xs text-muted">
                  <UserRound className="h-4 w-4" />
                  <span className="truncate">{user.name}</span>
                  <ChevronDown className="ml-auto h-3.5 w-3.5" />
                </div>
                {profileMenuItems.map((item) =>
                  "href" in item ? (
                    <Link
                      key={item.label}
                      href={item.href}
                      role="menuitem"
                      className="flex items-center gap-2 px-3 py-2 hover:bg-workspace"
                      onClick={() => setProfileOpen(false)}
                    >
                      <UserRound className="h-4 w-4 text-muted" />
                      {item.label}
                    </Link>
                  ) : (
                    <form key={item.label} action={logoutAction}>
                      <button
                        type="submit"
                        role="menuitem"
                        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-workspace"
                      >
                        <LogOut className="h-4 w-4 text-muted" />
                        {item.label}
                      </button>
                    </form>
                  ),
                )}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="flex pt-10">
        <div className="fixed bottom-6 top-0 hidden md:block">{sidebar()}</div>
        <main
          className={cn(
            "min-h-[calc(100vh-2.5rem)] flex-1 p-4 transition-[padding] md:p-6",
            collapsed ? "md:pl-[6rem]" : "md:pl-[15.5rem]",
          )}
        >
          {children}
        </main>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 z-30 hidden h-6 items-center bg-admin-orange px-4 text-[11px] text-white md:flex">
        Web Application Starter
      </footer>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-black/35"
            type="button"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-64 bg-white shadow-xl">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </Button>
            {sidebar(true)}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CollapsedNavLink({
  active,
  href,
  icon: Icon,
  label,
  onNavigate,
}: {
  active: boolean;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onNavigate: () => void;
}) {
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "mx-2 mb-1 flex h-11 items-center justify-center rounded-md px-0 font-medium text-muted transition-colors hover:bg-sidebar-active hover:text-admin-orange",
        active && "bg-sidebar-active text-admin-orange",
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
    </Link>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

function isActive(pathname: string, href: string) {
  return (
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
  );
}
