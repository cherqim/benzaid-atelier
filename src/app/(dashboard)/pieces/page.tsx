import Link from "next/link";
import { Boxes } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getReferenceStats, listProducts, money } from "@/lib/data/reference-data";

export default async function ProductsPage() {
  const [stats, products] = await Promise.all([getReferenceStats(), listProducts()]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Stock"
        title="Pièces / Stock"
        description="Référentiel des pièces avec prix achat, prix vente, niveau de stock et seuil d'alerte."
        actions={
          <>
            <Button variant="secondary">Historique mouvements</Button>
            <Link href="/pieces/nouveau"><Button>Nouvelle pièce</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Références" value={String(stats.productCount)} icon={<Boxes className="h-5 w-5" />} />
        <SummaryCard label="Valeur stock" value={money(stats.stockValue)} />
        <SummaryCard label="Stock bas" value={String(stats.lowStockCount)} hint="Pièces au seuil mini ou en dessous." />
        <SummaryCard label="Services tarifés" value={String(stats.serviceCount)} />
      </div>

      <LinkedTable
        title="Catalogue pièces"
        subtitle="Cliquer sur une pièce pour voir sa fiche détaillée et son fournisseur principal."
        headers={["SKU", "Pièce", "Prix achat", "Prix vente", "Stock", "Famille"]}
        rows={products.map((product) => ({
          id: product.id,
          href: `/pieces/${product.id}`,
          cells: [product.sku, product.name, money(product.purchasePrice), money(product.salePrice), `${product.stockOnHand} unités`, product.family],
        }))}
      />
    </div>
  );
}
