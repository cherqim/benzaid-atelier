import Link from "next/link";
import { Users } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getReferenceStats, listCustomers, money } from "@/lib/data/reference-data";

export default async function ClientsPage() {
  const [stats, customers] = await Promise.all([getReferenceStats(), listCustomers()]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Référentiel"
        title="Clients"
        description="Fiches clients, soldes atelier et accès rapide à l'historique des interventions et factures."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/clients/nouveau"><Button>Nouveau client</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Clients actifs" value={String(stats.customerCount)} icon={<Users className="h-5 w-5" />} />
        <SummaryCard label="À encaisser" value={money(stats.customerBalance)} hint="Montant agrégé des factures non soldées." />
        <SummaryCard label="Camions suivis" value={String(stats.vehicleCount)} hint="Parc total rattaché aux clients atelier." />
      </div>

      <LinkedTable
        title="Base clients"
        subtitle="Cliquer sur un client pour accéder à sa fiche détaillée."
        headers={["Code", "Client", "Téléphone", "Parc", "Solde"]}
        rows={customers.map((customer) => ({
          id: customer.id,
          href: `/clients/${customer.id}`,
          cells: [customer.code, customer.name, customer.phone, `${customer.fleetSize} camions`, money(customer.balance)],
        }))}
      />
    </div>
  );
}
