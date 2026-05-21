import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getCustomer, money } from "@/lib/data/reference-data";

export default async function CustomerDetailPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = await params;
  const customer = await getCustomer(customerId);

  if (!customer) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={customer.code}
        title={customer.name}
        description="Vue détaillée client avec parc, réparations et factures liées."
        actions={
          <>
            <Link href={`/clients/${customer.id}/modifier`}><Button variant="secondary">Modifier</Button></Link>
            <Link href="/clients"><Button>Retour liste clients</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Solde client" value={money(customer.balance)} />
        <SummaryCard label="Camions rattachés" value={String(customer.fleetSize)} />
        <SummaryCard label="Factures ouvertes" value={String(customer.invoices.filter((invoice) => invoice.remaining > 0).length)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Informations client">
          <DetailListItem label="Code" value={customer.code} />
          <DetailListItem label="Téléphone" value={customer.phone} />
          <DetailListItem label="Email" value={customer.email ?? "-"} />
          <DetailListItem label="Adresse" value={customer.address} />
          <DetailListItem label="Notes" value={customer.notes ?? "Aucune note"} />
        </DetailList>

        <LinkedTable
          title="Parc rattaché"
          headers={["Immatriculation", "Véhicule"]}
          rows={customer.vehicles.map((vehicle) => ({
            id: vehicle.id,
            href: `/camions/${vehicle.id}`,
            cells: [vehicle.plateNumber, vehicle.label],
          }))}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <LinkedTable
          title="Réparations"
          headers={["Numéro", "Camion", "Statut", "Date", "Montant"]}
          rows={customer.repairs.map((repair) => ({
            id: repair.id,
            cells: [repair.number, repair.vehicle, repair.status, repair.date, money(repair.total)],
          }))}
        />

        <LinkedTable
          title="Factures"
          headers={["Numéro", "Statut", "Date", "Total", "Reste"]}
          rows={customer.invoices.map((invoice) => ({
            id: invoice.id,
            cells: [invoice.number, invoice.status, invoice.issueDate, money(invoice.total), money(invoice.remaining)],
          }))}
        />
      </div>
    </div>
  );
}
