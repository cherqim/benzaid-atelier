import Link from "next/link";
import { Truck } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getReferenceStats, listVehicles } from "@/lib/data/reference-data";

export default async function VehiclesPage() {
  const [stats, vehicles] = await Promise.all([getReferenceStats(), listVehicles()]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Référentiel"
        title="Camions"
        description="Parc véhicules de l'atelier, lié aux clients et à l'historique des interventions."
        actions={
          <>
            <Button variant="secondary">Filtrer</Button>
            <Link href="/camions/nouveau"><Button>Nouveau camion</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Camions enregistrés" value={String(stats.vehicleCount)} icon={<Truck className="h-5 w-5" />} />
        <SummaryCard label="Réparations liées" value="37" hint="Flux atelier actif sur la période." />
        <SummaryCard label="Clients couverts" value={String(stats.customerCount)} hint="Nombre de comptes clients liés au parc." />
      </div>

      <LinkedTable
        title="Parc camions"
        subtitle="Accès direct aux fiches véhicule et à leur historique d'intervention."
        headers={["Immatriculation", "Marque", "Modèle", "Client", "Historique"]}
        rows={vehicles.map((vehicle) => ({
          id: vehicle.id,
          href: `/camions/${vehicle.id}`,
          cells: [vehicle.plateNumber, vehicle.brand, vehicle.model, vehicle.customerName, `${vehicle.interventionCount} interventions`],
        }))}
      />
    </div>
  );
}
