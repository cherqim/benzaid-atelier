import { Card } from "@/components/ui/card";
import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { getSettingsOverview } from "@/lib/data/reference-data";

export default async function SettingsPage() {
  const settings = await getSettingsOverview();

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Configuration"
        title="Paramètres"
        description="Atelier unique, devise unique et séquences documentaires alignées sur le produit."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Atelier" value={settings.workshop.workshopName} hint={settings.workshop.location} />
        <SummaryCard label="Devise" value={settings.workshop.currency} hint="Une seule devise atelier active." />
        <SummaryCard label="Rôles" value={String(settings.roles.length)} hint="Profils simples pour la V1." />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <DetailList title="Atelier">
          <DetailListItem label="Application" value={settings.workshop.appName} />
          <DetailListItem label="Nom atelier" value={settings.workshop.workshopName} />
          <DetailListItem label="Identifiant" value={settings.workshop.workshopId} />
          <DetailListItem label="Localisation" value={settings.workshop.location} />
          <DetailListItem label="Devise" value={settings.workshop.currency} />
        </DetailList>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-[var(--color-foreground)]">Séquences</h2>
          <div className="mt-5 space-y-3">
            {settings.sequences.map((sequence) => (
              <div key={sequence.label} className="flex items-center justify-between border-b border-[var(--color-outline-soft)] pb-3 text-sm last:border-b-0 last:pb-0">
                <span className="text-[var(--color-foreground-muted)]">{sequence.label}</span>
                <span className="font-medium text-[var(--color-foreground)]">{sequence.current}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-[var(--color-foreground)]">Rôles</h2>
          <div className="mt-5 space-y-3">
            {settings.roles.map((role) => (
              <div key={role} className="rounded-[8px] border border-[var(--color-outline-soft)] bg-[var(--color-surface-low)] px-4 py-3 text-sm font-medium text-[var(--color-foreground)]">
                {role}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
