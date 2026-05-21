import { ArrowDownToLine, ArrowUpFromLine, ScanSearch } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getStockOverview, money } from "@/lib/data/reference-data";

export default async function StockPage() {
  const overview = await getStockOverview();

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Stock"
        title="Mouvements de stock"
        description="Vue source de vérité du stock atelier. Les entrées viennent des réceptions achat, les sorties des réparations et des livraisons, les ajustements restent tracés."
        actions={
          <>
            <Button variant="secondary">Imprimer le rapport</Button>
            <Button>Entrée de stock</Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Entrées" value={String(overview.totals.inboundCount)} icon={<ArrowDownToLine className="h-5 w-5" />} hint="Réceptions fournisseur et entrées atelier." />
        <SummaryCard label="Sorties" value={String(overview.totals.outboundCount)} icon={<ArrowUpFromLine className="h-5 w-5" />} hint="Consommations liées aux réparations." />
        <SummaryCard label="Ajustements" value={String(overview.totals.adjustmentCount)} icon={<ScanSearch className="h-5 w-5" />} hint="Corrections d'inventaire explicites." />
        <SummaryCard label="Stock bas" value={String(overview.totals.lowStockCount)} hint="Références à réapprovisionner rapidement." />
      </div>

      <LinkedTable
        title="Historique des mouvements"
        subtitle="Chaque ligne documente le flux stock et la référence source associée."
        headers={["Pièce", "SKU", "Type", "Quantité", "Coût unitaire", "Référence", "Date"]}
        rows={overview.movements.map((movement) => ({
          id: movement.id,
          href: `/pieces/${movement.productId}`,
          cells: [
            movement.productName,
            movement.sku,
            movement.type,
            `${movement.quantity > 0 ? "+" : ""}${movement.quantity}`,
            money(movement.unitCost),
            movement.reference,
            movement.date,
          ],
        }))}
      />
    </div>
  );
}
