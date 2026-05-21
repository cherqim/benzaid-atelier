import { Lock, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { LoginForm } from "@/app/(auth)/connexion/login-form";
import { atelierConfig } from "@/lib/atelier-config";
import { getOptionalSession } from "@/lib/auth/session";

export default async function LoginPage() {
  const session = await getOptionalSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="grid min-h-screen bg-[var(--color-background)] lg:grid-cols-[1.2fr_0.8fr]">
      <section className="hidden bg-[linear-gradient(160deg,#012535_0%,#1b3b4b_55%,#172333_100%)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-primary-soft)]">{atelierConfig.appName}</p>
          <h1 className="mt-4 max-w-xl text-5xl font-semibold leading-[1.05] tracking-[-0.03em]">
            Gestion atelier camion, stock et facturation dans une seule interface.
          </h1>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <div className="rounded-[8px] border border-white/10 bg-white/5 p-5">
            <ShieldCheck className="h-5 w-5 text-[var(--color-primary-soft)]" />
            <p className="mt-4 text-lg font-semibold">Flux atelier fiables</p>
            <p className="mt-2 text-sm text-white/75">Bons d&apos;achat, réparations, factures et paiements avec la même logique visuelle.</p>
          </div>
          <div className="rounded-[8px] border border-white/10 bg-white/5 p-5">
            <Lock className="h-5 w-5 text-[var(--color-primary-soft)]" />
            <p className="mt-4 text-lg font-semibold">Documents prêts à imprimer</p>
            <p className="mt-2 text-sm text-white/75">Une présentation inspirée des documents atelier réels, claire à l&apos;écran comme sur papier.</p>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12 lg:px-12">
        <div className="w-full max-w-md rounded-[8px] border border-[var(--color-outline-soft)] bg-white p-8 shadow-[0_20px_40px_rgba(26,28,27,0.06)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Connexion</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">Accéder à l&apos;atelier</h2>
          <p className="mt-3 text-sm text-[var(--color-foreground-muted)]">Identifiez-vous pour accéder aux flux atelier, stock, facturation et rapports.</p>

          <LoginForm />
        </div>
      </section>
    </main>
  );
}
