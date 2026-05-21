import Link from "next/link";
import { Hammer } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getReferenceStats, listServices, money } from "@/lib/data/reference-data";

export default async function ServicesPage() {
  const [stats, services] = await Promise.all([getReferenceStats(), listServices()]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Référentiel"
        title="Services"
        description="Catalogue de services atelier facturés comme montants fixes, jamais comme heures de main d'oeuvre."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/services/nouveau"><Button>Nouveau service</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Services actifs" value={String(stats.serviceCount)} icon={<Hammer className="h-5 w-5" />} />
        <SummaryCard label="Tarif moyen" value={money(Math.round(services.reduce((sum, service) => sum + service.defaultPrice, 0) / services.length))} />
        <SummaryCard label="Règle produit" value="Montant fixe" hint="Aucune modélisation en heures n'est autorisée." />
      </div>

      <LinkedTable
        title="Catalogue services"
        subtitle="Base de services utilisables dans les bons de réparation et les factures dérivées."
        headers={["Code", "Service", "Montant", "Description"]}
        rows={services.map((service) => ({
          id: service.id,
          href: `/services/${service.id}/modifier`,
          cells: [service.code, service.name, money(service.defaultPrice), service.description],
        }))}
      />
    </div>
  );
}
