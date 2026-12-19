import { Link } from "@tanstack/react-router";
import {
  Bell,
  BookMarked,
  ChevronsUpDown,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  LogOut,
  Repeat,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePortal } from "@/hooks/use-portal";
import { PORTAL_NAME, ROLES } from "@/lib/portal/roles";
import type { RoleConfig } from "@/lib/portal/types";
import type { Role } from "@/lib/portal/workflow";
import { cn } from "@/lib/utils";

const ROLE_ICONS: Record<Role, LucideIcon> = { principal: Landmark, dean: GraduationCap };
const ROLE_TILE: Record<Role, string> = {
  principal: "bg-role-principal",
  dean: "bg-role-dean",
};
const tabClass =
  "flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";
const activeTab = { className: "bg-accent text-foreground shadow-[inset_0_-2px_0_0_var(--primary)]" };

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="bg-gold grid size-10 shrink-0 place-items-center rounded-xl text-primary-foreground">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-sm font-semibold leading-tight">{PORTAL_NAME}</span>
        <span className="block text-xs text-muted-foreground">Dashboard Menu System</span>
      </span>
    </div>
  );
}

function RoleSwitcher() {
  return (
    <nav className="flex items-center gap-2" aria-label="Choose dashboard role">
      {Object.values(ROLES).map((option) => {
        const Icon = ROLE_ICONS[option.id];
        return (
          <Link
            key={option.id}
            to="/portal/$role"
            params={{ role: option.id }}
            aria-label={`${option.title} dashboard`}
            className="group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-accent sm:px-3"
            activeProps={{ className: "bg-accent ring-1 ring-glass-border" }}
          >
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl text-primary-foreground shadow-sm", ROLE_TILE[option.id])}>
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-semibold leading-tight">{option.title}</span>
              <span className="block text-xs text-muted-foreground">{option.designation}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function Nav({ role }: { role: RoleConfig }) {
  const { requests } = usePortal();
  const waiting = requests.filter((r) => r.stage === role.id).length;
  return (
    <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={`${role.title} sections`}>
      <Link
        to="/portal/$role"
        params={{ role: role.id }}
        activeOptions={{ exact: true }}
        activeProps={activeTab}
        className={tabClass}
      >
        <LayoutDashboard className="size-4 shrink-0" aria-hidden />
        <span>Overview</span>
        {waiting ? (
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{waiting}</span>
        ) : null}
      </Link>
      {role.modules.map((m) => (
        <Link
          key={m.id}
          to="/portal/$role/$module"
          params={{ role: role.id, module: m.id }}
          activeOptions={{ includeSearch: false }}
          activeProps={activeTab}
          className={tabClass}
        >
          <m.icon className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{m.title}</span>
        </Link>
      ))}
      <Link to="/portal/$role/guide" params={{ role: role.id }} activeProps={activeTab} className={tabClass}>
        <BookMarked className="size-4 shrink-0" aria-hidden />
        Workflows &amp; access
      </Link>
    </nav>
  );
}

function Notifications({ role }: { role: RoleConfig }) {
  const { notifications, markRead } = usePortal();
  const mine = notifications.filter((n) => n.to === role.id);
  const unread = mine.filter((n) => !n.read).length;
  return (
    <Popover onOpenChange={(open) => !open && markRead(role.id)}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-xl" aria-label={`Notifications, ${unread} unread`}>
          <Bell aria-hidden />
          {unread ? (
            <span className="absolute -right-0.5 -top-0.5 grid size-4.5 place-items-center rounded-full bg-primary text-[0.65rem] font-bold text-primary-foreground">
              {unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="glass-strong w-80 rounded-2xl p-0">
        <p className="border-b border-glass-border px-4 py-3 text-sm font-semibold">Notifications</p>
        <ul className="max-h-80 overflow-y-auto p-2">
          {mine.length ? (
            mine.map((n) => (
              <li key={n.id} className="flex gap-2.5 rounded-xl px-2.5 py-2.5 text-sm">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-secondary" : "bg-primary")} aria-hidden />
                <span className={n.read ? "text-muted-foreground" : ""}>{n.text}</span>
              </li>
            ))
          ) : (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">No notifications yet.</li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function UserMenu({ role }: { role: RoleConfig }) {
  const other = role.id === "principal" ? ROLES.dean : ROLES.principal;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="glass-soft flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2.5 text-left transition-colors hover:bg-accent">
          <span className="bg-gold grid size-8 place-items-center rounded-lg text-xs font-bold text-primary-foreground">
            {role.initials}
          </span>
          <span className="hidden sm:block">
            <span className="block text-sm font-semibold leading-tight">{role.person}</span>
            <span className="block text-xs text-muted-foreground">{role.designation}</span>
          </span>
          <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-xl backdrop-blur-xl">
        <DropdownMenuLabel>Demo view: {role.title}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/portal/$role" params={{ role: other.id }}>
            <Repeat aria-hidden />
            Switch to {other.title} view
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/">
            <LogOut aria-hidden />
            Exit to role selection
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PortalShell({ role, children }: { role: RoleConfig; children: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-[1600px] px-3 py-3 lg:px-5 lg:py-4">
      <div className="sticky top-3 z-30 space-y-3">
        <header className="glass flex flex-wrap items-center justify-between gap-2 rounded-2xl p-2.5 sm:gap-4 sm:px-4 lg:px-5">
          <Brand />
          <RoleSwitcher />
          <div className="flex shrink-0 items-center gap-1.5">
            <Notifications role={role} />
            <UserMenu role={role} />
          </div>
        </header>

        <div className="glass rounded-2xl p-1.5">
          <Nav role={role} />
        </div>
      </div>

      <main className="py-4 lg:py-5">{children}</main>
    </div>
  );
}
