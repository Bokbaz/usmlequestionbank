"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ADMIN_ITEM, NAV_GROUPS, SETTINGS_ITEM } from "@/components/app/nav-config";
import { UserMenu } from "@/components/app/user-menu";
import { cn } from "@/lib/utils";

type ShellUser = { name: string; email: string; plan: "free" | "core" | "argo"; isAdmin: boolean; streak: number };

function NavLink({ href, label, icon: Icon, onNavigate }: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; onNavigate?: () => void }) {
  const path = usePathname();
  const active = href === "/dashboard" ? path === href : path === href || path.startsWith(href + "/");
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-9 items-center gap-2.5 rounded-[4px] px-2.5 text-[14px] font-bold transition-colors duration-150",
        active ? "bg-ink text-on-ink dark:ring-1 dark:ring-border-strong" : "text-muted hover:bg-sunken hover:text-text",
      )}
    >
      <Icon className={cn("size-[17px] shrink-0", active ? "text-signal" : "text-faint group-hover:text-muted")} />
      <span className="truncate">{label}</span>
    </Link>
  );
}

function SidebarBody({ user, onNavigate }: { user: ShellUser; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-4">
        <Link href="/dashboard" onClick={onNavigate} aria-label="Dashboard">
          <Logo size="sm" />
        </Link>
      </div>
      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-4" aria-label="App">
        {NAV_GROUPS.map((g) => (
          <div key={g.label} className="mt-4 first:mt-1">
            <p className="eyebrow px-2.5 pb-1.5 text-faint">{g.label}</p>
            <div className="grid gap-0.5">
              {g.items.map((it) => (
                <NavLink key={it.href} {...it} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}
        <div className="mt-4 grid gap-0.5 border-t border-border pt-4">
          {user.isAdmin && <NavLink {...ADMIN_ITEM} onNavigate={onNavigate} />}
          <NavLink {...SETTINGS_ITEM} onNavigate={onNavigate} />
        </div>
      </nav>
      <div className="border-t border-border p-3">
        <UserMenu user={user} />
      </div>
    </div>
  );
}

export function Sidebar({ user }: { user: ShellUser }) {
  return (
    <aside className="sticky top-0 hidden h-svh w-[248px] shrink-0 border-r border-border bg-panel lg:block">
      <SidebarBody user={user} />
    </aside>
  );
}

export function MobileTopbar({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface px-4 lg:hidden">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>
          <button className="grid size-9 place-items-center rounded-[8px] text-text hover:bg-panel" aria-label="Open navigation">
            <Menu className="size-5" />
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[280px] border-r border-border bg-panel shadow-[var(--shadow-float)]">
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            <Dialog.Close className="absolute right-3 top-3.5 grid size-9 place-items-center rounded-[8px] text-muted hover:bg-sunken" aria-label="Close navigation">
              <X className="size-5" />
            </Dialog.Close>
            <SidebarBody user={user} onNavigate={() => setOpen(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Link href="/dashboard" aria-label="Dashboard">
        <Logo />
      </Link>
    </div>
  );
}
