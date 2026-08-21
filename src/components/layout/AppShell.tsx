import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  Blocks,
  Boxes,
  ChevronsLeft,
  ChevronsRight,
  CircuitBoard,
  FileCode2,
  FolderGit2,
  Gauge,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Workflow as WorkflowIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { HealthIndicator } from "@/components/factory/HealthIndicator";
import { DataModeBadge } from "@/components/factory/DataModeBadge";
import { useActivity, useFactoryHealth } from "@/hooks/use-factory";
import { formatRelative } from "@/lib/format";

type NavItem = { to: string; label: string; icon: typeof Gauge };

const NAV: { group: string | null; items: NavItem[] }[] = [
  { group: null, items: [{ to: "/", label: "Overview", icon: LayoutDashboard }] },
  {
    group: "Factory",
    items: [
      { to: "/generation", label: "Generate", icon: Sparkles },
      { to: "/projects", label: "Projects", icon: FolderGit2 },
      { to: "/executions", label: "Executions", icon: Activity },
      { to: "/artifacts", label: "Artifacts", icon: Boxes },
    ],
  },
  {
    group: "Observability",
    items: [
      { to: "/quality", label: "Quality", icon: ShieldCheck },
      { to: "/security", label: "Security", icon: Blocks },
      { to: "/approvals", label: "Approvals", icon: Bell },
      { to: "/validation", label: "Validation", icon: FileCode2 },
    ],
  },
  {
    group: "Operations",
    items: [
      { to: "/finops", label: "FinOps", icon: Gauge },
      { to: "/sla", label: "SLA", icon: Gauge },
      { to: "/agents", label: "Agents", icon: CircuitBoard },
      { to: "/workflows", label: "Workflows", icon: WorkflowIcon },
      { to: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

const TITLES: Record<string, string> = {
  "/": "Overview",
  "/projects": "Projects",
  "/generation": "Generate",
  "/executions": "Executions",
  "/artifacts": "Artifacts",
  "/quality": "Quality",
  "/security": "Security",
  "/approvals": "Approvals",
  "/finops": "FinOps",
  "/sla": "SLA",
  "/validation": "Validation",
  "/agents": "Agents",
  "/workflows": "Workflows",
  "/settings": "Settings",
};

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const health = useFactoryHealth();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const title = useMemo(() => {
    if (pathname.startsWith("/executions/")) return "Execution detail";
    return TITLES[pathname] ?? "Factory Console";
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          pathname={pathname}
          version={health.data?.version}
          status={health.data?.status ?? "unknown"}
        />
        <div className="border-t border-sidebar-border p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center text-muted-foreground"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur sm:px-5">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 border-sidebar-border bg-sidebar p-0">
              <SheetTitle className="sr-only">Factory Console navigation</SheetTitle>
              <SidebarContent
                collapsed={false}
                pathname={pathname}
                version={health.data?.version}
                status={health.data?.status ?? "unknown"}
              />
            </SheetContent>
          </Sheet>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold">{title}</h2>
            <p className="mono-label truncate">Factory Console</p>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="hidden gap-2 text-muted-foreground sm:flex"
            onClick={() => setCommandOpen(true)}
          >
            <Search className="size-3.5" aria-hidden="true" />
            Search
            <kbd className="ml-2 rounded border border-border px-1 font-mono text-[10px]">⌘K</kbd>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden"
            onClick={() => setCommandOpen(true)}
            aria-label="Search the console"
          >
            <Search className="size-4" />
          </Button>

          <ActivityMenu />

          <div className="hidden items-center gap-2 rounded-md border border-border px-2.5 py-1.5 md:flex">
            <HealthIndicator
              status={health.data?.status ?? "unknown"}
              text={
                health.isPending
                  ? "Checking Factory"
                  : health.isError
                    ? "Factory unreachable"
                    : `Factory ${health.data?.status ?? "unknown"}`
              }
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Account menu">
                <UserRound className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel>Factory operator</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/settings">Console settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem disabled>Sign out (backend managed)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="min-w-0 flex-1 px-3 py-5 sm:px-5 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5">{children}</div>
        </main>
      </div>

      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Jump to a console section…" />
        <CommandList>
          <CommandEmpty>No matching console section.</CommandEmpty>
          {NAV.map((section) => (
            <CommandGroup key={section.group ?? "main"} heading={section.group ?? "Console"}>
              {section.items.map((item) => (
                <CommandNavItem
                  key={item.to}
                  to={item.to}
                  label={item.label}
                  onDone={() => setCommandOpen(false)}
                />
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </div>
  );
}

function CommandNavItem({ to, label, onDone }: { to: string; label: string; onDone: () => void }) {
  return (
    <CommandItem asChild value={label}>
      <Link to={to} onClick={onDone}>
        {label}
      </Link>
    </CommandItem>
  );
}

function ActivityMenu() {
  const activity = useActivity();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Recent Factory activity">
          <Bell className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          Activity
          <DataModeBadge />
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {activity.isError && (
          <div className="px-2 py-3 text-xs text-muted-foreground">Activity unavailable.</div>
        )}
        {(activity.data ?? []).slice(0, 6).map((ev) => (
          <DropdownMenuItem key={ev.id} className="flex-col items-start gap-0.5">
            <span className="text-xs">{ev.message}</span>
            <span className="mono-label">{formatRelative(ev.ts)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SidebarContent({
  collapsed,
  pathname,
  version,
  status,
}: {
  collapsed: boolean;
  pathname: string;
  version: string | undefined;
  status: "operational" | "degraded" | "down" | "unknown";
}) {
  return (
    <>
      <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-4">
        <span className="grid size-7 shrink-0 place-items-center rounded-md border border-primary/40 bg-primary/10 text-primary">
          <Blocks className="size-4" aria-hidden="true" />
        </span>
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">Factory Console</span>
            <span className="mono-label block truncate">Universal AI Software Factory</span>
          </span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Console sections">
        {NAV.map((section) => (
          <div key={section.group ?? "main"} className="mb-3">
            {section.group && !collapsed && (
              <div className="mono-label px-2 pb-1.5">{section.group}</div>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_2px_0_0_0_var(--color-primary)]"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <Icon
                        className={cn("size-4 shrink-0", active && "text-primary")}
                        aria-hidden="true"
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn("border-t border-sidebar-border px-4 py-3", collapsed && "px-2")}>
        {collapsed ? (
          <HealthIndicator status={status} text="" className="justify-center" />
        ) : (
          <>
            <div className="mono-label">Factory status</div>
            <HealthIndicator status={status} className="mt-1" />
            <div className="mono-label mt-3">Version</div>
            <div className="font-mono text-xs">{version ?? "unknown"}</div>
            <DataModeBadge className="mt-3" />
          </>
        )}
      </div>
    </>
  );
}
