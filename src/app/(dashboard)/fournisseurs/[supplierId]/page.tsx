import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getSupplier, money } from "@/lib/data/reference-data";

export default async function SupplierDetailPage({ params }: { params: Promise<{ supplierId: string }> }) {
  const { supplierId } = await params;
  const supplier = await getSupplier(supplierId);

  if (!supplier) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={supplier.code}
        title={supplier.name}
        description="Fiche fournisseur avec achats reçus, soldes restants et pièces fournies."
        actions={
          <>
            <Link href={`/fournisseurs/${supplier.id}/modifier`}><Button variant="secondary">Modifier</Button></Link>
            <Link href="/fournisseurs"><Button>Retour liste fournisseurs</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Solde fournisseur" value={money(supplier.balance)} />
        <SummaryCard label="Bons reçus" value={String(supplier.receivedOrders)} />
        <SummaryCard label="Pièces suivies" value={String(supplier.products.length)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Informations fournisseur">
          <DetailListItem label="Code" value={supplier.code} />
          <DetailListItem label="Téléphone" value={supplier.phone} />
          <DetailListItem label="Email" value={supplier.email ?? "-"} />
          <DetailListItem label="Adresse" value={supplier.city} />
        </DetailList>

        <LinkedTable
          title="Pièces liées"
          headers={["SKU", "Pièce", "Stock"]}
          rows={supplier.products.map((product) => ({
            id: product.id,
            href: `/pieces/${product.id}`,
            cells: [product.sku, product.name, `${product.stockOnHand} unités`],
          }))}
        />
      </div>

      <LinkedTable
        title="Achats fournisseur"
        headers={["Bon d'achat", "Statut", "Date", "Total", "Reste"]}
        rows={supplier.purchases.map((purchase) => ({
          id: purchase.id,
          cells: [purchase.number, purchase.status, purchase.date, money(purchase.total), money(purchase.remaining)],
        }))}
      />
    </div>
  );
}
