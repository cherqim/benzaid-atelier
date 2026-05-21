import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionNotice } from "@/components/ui/action-notice";
import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getProduct, money } from "@/lib/data/reference-data";
import { getNotice } from "@/lib/notice";

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ productId: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { productId } = await params;
  const notice = getNotice(searchParams ? await searchParams : undefined);
  const product = await getProduct(productId);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-8">
      {notice ? <ActionNotice notice={notice.notice} tone={notice.tone} /> : null}
      <SectionHeader
        eyebrow={product.sku}
        title={product.name}
        description="Fiche pièce avec données stock et fournisseur principal."
        actions={
          <>
            <Link href={`/pieces/${product.id}/modifier`}><Button variant="secondary">Modifier</Button></Link>
            <Link href={`/pieces/${product.id}/ajuster-stock`}><Button variant="secondary">Ajuster stock</Button></Link>
            <Link href="/pieces"><Button>Retour catalogue pièces</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Stock actuel" value={`${product.stockOnHand} unités`} />
        <SummaryCard label="Seuil mini" value={`${product.minimumStock} unités`} />
        <SummaryCard label="Valeur stock" value={money(product.stockValue)} />
        <SummaryCard label="Prix vente" value={money(product.salePrice)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <DetailList title="Informations pièce">
          <DetailListItem label="SKU" value={product.sku} />
          <DetailListItem label="Famille" value={product.family} />
          <DetailListItem label="Unité" value={product.unit} />
          <DetailListItem label="Prix achat" value={money(product.purchasePrice)} />
          <DetailListItem label="Prix vente" value={money(product.salePrice)} />
          <DetailListItem label="Fournisseur principal" value={product.supplierName} />
        </DetailList>

        <DetailList title="Pilotage stock">
          <DetailListItem label="Niveau actuel" value={`${product.stockOnHand} unités`} />
          <DetailListItem label="Seuil minimum" value={`${product.minimumStock} unités`} />
          <DetailListItem label="Diagnostic" value={product.movementHint} />
        </DetailList>
      </div>

      <LinkedTable
        title="Mouvements récents"
        subtitle="Historique rapide utilisé pour piloter la disponibilité de la pièce."
        headers={["Type", "Quantité", "Référence", "Date"]}
        rows={product.recentMovements.map((movement) => ({
          id: movement.id,
          cells: [movement.type, movement.quantity, movement.reference, movement.date],
        }))}
      />
    </div>
  );
}
