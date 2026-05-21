import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getVehicle, money } from "@/lib/data/reference-data";

export default async function VehicleDetailPage({ params }: { params: Promise<{ vehicleId: string }> }) {
  const { vehicleId } = await params;
  const vehicle = await getVehicle(vehicleId);

  if (!vehicle) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={vehicle.plateNumber}
        title={`${vehicle.brand} ${vehicle.model}`}
        description="Fiche véhicule avec rattachement client et historique des interventions atelier."
        actions={
          <>
            <Link href={`/camions/${vehicle.id}/modifier`}><Button variant="secondary">Modifier</Button></Link>
            <Link href="/camions"><Button>Retour parc camions</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Client" value={vehicle.customerName} />
        <SummaryCard label="Interventions" value={String(vehicle.interventionCount)} />
        <SummaryCard label="Année" value={String(vehicle.year)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Informations véhicule">
          <DetailListItem label="Immatriculation" value={vehicle.plateNumber} />
          <DetailListItem label="Marque" value={vehicle.brand} />
          <DetailListItem label="Modèle" value={vehicle.model} />
          <DetailListItem label="Année" value={vehicle.year} />
          <DetailListItem label="VIN" value={vehicle.vin} />
          <DetailListItem label="Client" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/clients/${vehicle.customerId}`}>{vehicle.customerName}</Link>} />
        </DetailList>

        <LinkedTable
          title="Historique atelier"
          headers={["Bon réparation", "Statut", "Date", "Montant"]}
          rows={vehicle.repairs.map((repair) => ({
            id: repair.id,
            cells: [repair.number, repair.status, repair.date, money(repair.total)],
          }))}
        />
      </div>
    </div>
  );
}
