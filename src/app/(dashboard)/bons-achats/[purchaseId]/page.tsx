import {
  cancelPurchaseOrderAction,
  receivePurchaseOrderAction,
  validatePurchaseOrderAction,
} from "@/app/(dashboard)/bons-achats/actions";
import { ActionNotice } from "@/components/ui/action-notice";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getPurchaseOrder, money } from "@/lib/data/reference-data";
import { getNotice } from "@/lib/notice";

export default async function PurchaseOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ purchaseId: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { purchaseId } = await params;
  const notice = getNotice(searchParams ? await searchParams : undefined);
  const purchase = await getPurchaseOrder(purchaseId);

  if (!purchase) {
    notFound();
  }

  const canValidate = purchase.status === "Brouillon";
  const canReceive = purchase.status === "Brouillon" || purchase.status === "Validé";
  const canCancel = purchase.status === "Brouillon" || purchase.status === "Validé";
  const canEdit = purchase.status === "Brouillon";

  return (
    <div className="space-y-8">
      {notice ? <ActionNotice notice={notice.notice} tone={notice.tone} /> : null}
      <SectionHeader
        eyebrow={purchase.number}
        title={`Bon d'achat ${purchase.number}`}
        description="Vue document atelier avec lignes reçues, impact stock et reste fournisseur."
        actions={
          <>
            {canValidate ? (
              <form action={validatePurchaseOrderAction.bind(null, purchase.id)}>
                <Button variant="secondary" type="submit">Valider</Button>
              </form>
            ) : null}
            {canReceive ? (
              <form action={receivePurchaseOrderAction.bind(null, purchase.id)}>
                <Button type="submit">Réceptionner</Button>
              </form>
            ) : null}
            {canCancel ? (
              <form action={cancelPurchaseOrderAction.bind(null, purchase.id)}>
                <Button variant="danger" type="submit">Annuler</Button>
              </form>
            ) : null}
            {canEdit ? <Link href={`/bons-achats/${purchase.id}/modifier`}><Button variant="secondary">Modifier</Button></Link> : null}
            <Link href="/bons-achats"><Button>Retour bons d&apos;achat</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Statut" value={purchase.status} />
        <SummaryCard label="Total" value={money(purchase.total)} />
        <SummaryCard label="Reste dû" value={money(purchase.remaining)} />
        <SummaryCard label="Réception" value={purchase.receivedLabel} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Fournisseur">
          <DetailListItem label="Nom" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/fournisseurs/${purchase.supplierId}`}>{purchase.supplierName}</Link>} />
          <DetailListItem label="Téléphone" value={purchase.supplierPhone} />
          <DetailListItem label="Adresse" value={purchase.supplierAddress} />
          <DetailListItem label="Date document" value={purchase.date} />
        </DetailList>

        <LinkedTable
          title="Réception stock liée"
          headers={["Pièce", "Quantité", "Date"]}
          rows={purchase.movements.map((movement) => ({
            id: movement.id,
            cells: [movement.productName, movement.quantity, movement.date],
          }))}
        />
      </div>

      <LinkedTable
        title="Lignes du bon"
        headers={["SKU", "Pièce", "Quantité", "Prix unitaire", "Total ligne"]}
        rows={purchase.lines.map((line) => ({
          id: line.id,
          href: `/pieces/${line.productId}`,
          cells: [line.sku, line.productName, String(line.quantity), money(line.unitPrice), money(line.lineTotal)],
        }))}
      />
    </div>
  );
}
