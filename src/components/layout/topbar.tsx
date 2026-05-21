import { logoutAction } from "@/app/(auth)/connexion/actions";
import { Bell, CircleHelp, Search } from "lucide-react";

import type { SessionUser } from "@/lib/auth/session";

export function Topbar({ session }: { session: SessionUser }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-[var(--color-outline-soft)] bg-[var(--color-background)] px-8 py-5">
      <label className="flex min-w-0 flex-1 items-center gap-3 rounded-[4px] border border-[var(--color-outline-soft)] bg-white px-4 py-3 text-sm text-[var(--color-foreground-muted)]">
        <Search className="h-4 w-4 shrink-0" />
        <input
          className="w-full border-none bg-transparent text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-foreground-muted)]"
          placeholder="Rechercher un client, un camion, une facture..."
        />
      </label>

      <div className="flex items-center gap-3">
        <button className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--color-outline-soft)] bg-white text-[var(--color-foreground-muted)]">
          <Bell className="h-4 w-4" />
        </button>
        <button className="flex h-11 w-11 items-center justify-center rounded-[4px] border border-[var(--color-outline-soft)] bg-white text-[var(--color-foreground-muted)]">
          <CircleHelp className="h-4 w-4" />
        </button>
        <form action={logoutAction}>
          <button className="rounded-[4px] border border-[var(--color-outline-soft)] bg-white px-4 py-2.5 text-sm text-[var(--color-foreground-muted)]" type="submit">
            Déconnexion
          </button>
        </form>
        <div className="rounded-[4px] border border-[var(--color-outline-soft)] bg-white px-4 py-2.5 text-sm">
          <p className="font-semibold text-[var(--color-foreground)]">{session.name}</p>
          <p className="text-[var(--color-foreground-muted)]">{session.role === "OWNER" ? "Administrateur" : "Chef d'atelier"}</p>
        </div>
      </div>
    </header>
  );
}
