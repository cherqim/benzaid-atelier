import Link from "next/link";
import { PackageCheck } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { listPurchaseOrders, money } from "@/lib/data/reference-data";

export default async function PurchaseOrdersPage() {
  const purchases = await listPurchaseOrders();

  const receivedCount = purchases.filter((purchase) => purchase.status === "Reçu").length;
  const outstanding = purchases.reduce((total, purchase) => total + purchase.remaining, 0);
  const monthlyTotal = purchases.reduce((total, purchase) => total + purchase.total, 0);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Achats"
        title="Bons d'achat"
        description="Achats de pièces atelier avec validation, réception et effet direct sur le stock et le suivi fournisseur."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/bons-achats/nouveau"><Button>Nouveau bon d&apos;achat</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Bons ouverts" value={String(purchases.length)} icon={<PackageCheck className="h-5 w-5" />} />
        <SummaryCard label="Bons reçus" value={String(receivedCount)} />
        <SummaryCard label="Achats suivis" value={money(monthlyTotal)} />
        <SummaryCard label="Reste à payer" value={money(outstanding)} />
      </div>

      <LinkedTable
        title="Journal des achats"
        subtitle="Ouvrir un bon pour voir les lignes reçues, les mouvements de stock et le reste dû fournisseur."
        headers={["Numéro", "Fournisseur", "Statut", "Date", "Total", "Reste"]}
        rows={purchases.map((purchase) => ({
          id: purchase.id,
          href: `/bons-achats/${purchase.id}`,
          cells: [purchase.number, purchase.supplierName, purchase.status, purchase.date, money(purchase.total), money(purchase.remaining)],
        }))}
      />
    </div>
  );
}
