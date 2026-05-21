"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { atelierConfig } from "@/lib/atelier-config";
import type { SessionUser } from "@/lib/auth/session";
import { navigationItems } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function AppSidebar({ session }: { session: SessionUser }) {
  const pathname = usePathname();

  const primaryItems = navigationItems.filter((item) => !item.group);
  const groupedItems = ["Opérations", "Finance", "Système"].map((group) => ({
    group,
    items: navigationItems.filter((item) => item.group === group),
  }));

  return (
    <aside className="hidden w-[260px] shrink-0 flex-col bg-[var(--color-primary)] px-5 py-6 text-white lg:flex">
      <div className="border-b border-white/10 pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary-soft)]">{atelierConfig.appName}</p>
        <h1 className="mt-2 text-2xl font-semibold">Gestion d&apos;Atelier</h1>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto pr-1">
        {primaryItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-white text-[var(--color-primary)]" : "text-white/80 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {groupedItems.map(({ group, items }) => (
          <div key={group} className="mt-4">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/45">{group}</p>
            <div className="flex flex-col gap-1">
              {items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive ? "bg-white text-[var(--color-primary)]" : "text-white/80 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="text-sm font-semibold text-white">{session.name}</p>
        <p className="mt-1 text-sm text-white/60">{session.role === "OWNER" ? "Administrateur" : "Chef d'atelier"}</p>
      </div>
    </aside>
  );
}
