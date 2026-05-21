import Link from "next/link";
import { Wrench } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { listRepairOrders, money } from "@/lib/data/reference-data";

export default async function RepairOrdersPage() {
  const repairs = await listRepairOrders();

  const inProgress = repairs.filter((repair) => repair.status === "En cours").length;
  const invoiced = repairs.filter((repair) => repair.invoiceNumber).length;
  const monthlyRevenue = repairs.reduce((sum, repair) => sum + repair.total, 0);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Atelier"
        title="Bons de réparation"
        description="Documents centraux de l'atelier. Les lignes service représentent des montants fixes, jamais des heures de main d'oeuvre."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/bons-reparations/nouveau"><Button>Nouveau bon de réparation</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="En cours" value={String(inProgress)} icon={<Wrench className="h-5 w-5" />} />
        <SummaryCard label="Facturés" value={String(invoiced)} />
        <SummaryCard label="Terminés" value={String(repairs.filter((repair) => repair.status === "Terminé").length)} />
        <SummaryCard label="CA atelier" value={money(monthlyRevenue)} hint="Montants agrégés des bons atelier suivis." />
      </div>

      <LinkedTable
        title="Journal des réparations"
        subtitle="Chaque bon pilote les pièces consommées, les services atelier et la future facture dérivée."
        headers={["Numéro", "Client", "Camion", "Statut", "Date", "Montant", "Facture"]}
        rows={repairs.map((repair) => ({
          id: repair.id,
          href: `/bons-reparations/${repair.id}`,
          cells: [
            repair.number,
            repair.customerName,
            repair.vehiclePlate,
            repair.status,
            repair.date,
            money(repair.total),
            repair.invoiceNumber ?? "Non générée",
          ],
        }))}
      />
    </div>
  );
}
