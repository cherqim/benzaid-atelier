import { deriveInvoiceAction } from "@/app/(dashboard)/bons-reparations/actions";
import {
  cancelRepairOrderAction,
  completeRepairOrderAction,
  startRepairOrderAction,
} from "@/app/(dashboard)/bons-reparations/actions";
import { ActionNotice } from "@/components/ui/action-notice";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getRepairOrder, money } from "@/lib/data/reference-data";
import { getNotice } from "@/lib/notice";

export default async function RepairOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ repairId: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { repairId } = await params;
  const notice = getNotice(searchParams ? await searchParams : undefined);
  const repair = await getRepairOrder(repairId);

  if (!repair) {
    notFound();
  }

  const partLines = repair.lines.filter((line) => line.lineType === "PRODUCT");
  const serviceLines = repair.lines.filter((line) => line.lineType === "SERVICE");
  const canStart = repair.status === "Brouillon";
  const canComplete = repair.status === "Brouillon" || repair.status === "En cours";
  const canCancel = repair.status === "Brouillon" || repair.status === "En cours";
  const canDeriveInvoice = !repair.invoiceNumber && (repair.status === "Terminé" || repair.status === "En cours" || repair.status === "Brouillon");
  const canEdit = repair.status === "Brouillon" || repair.status === "En cours";

  return (
    <div className="space-y-8">
      {notice ? <ActionNotice notice={notice.notice} tone={notice.tone} /> : null}
      <SectionHeader
        eyebrow={repair.number}
        title={`Bon réparation ${repair.number}`}
        description="Vue atelier détaillée avec pièces consommées, services facturés et contexte de facturation."
        actions={
          <>
            {canStart ? (
              <form action={startRepairOrderAction.bind(null, repair.id)}>
                <Button variant="secondary" type="submit">Passer en cours</Button>
              </form>
            ) : null}
            {canComplete ? (
              <form action={completeRepairOrderAction.bind(null, repair.id)}>
                <Button type="submit">Terminer</Button>
              </form>
            ) : null}
            {repair.invoiceNumber ? (
              <Link href="/factures"><Button>Voir facturation</Button></Link>
            ) : canDeriveInvoice ? (
              <form action={deriveInvoiceAction.bind(null, repair.id)}>
                <Button type="submit">Générer facture</Button>
              </form>
            ) : null}
            {canCancel ? (
              <form action={cancelRepairOrderAction.bind(null, repair.id)}>
                <Button variant="danger" type="submit">Annuler</Button>
              </form>
            ) : null}
            {canEdit ? <Link href={`/bons-reparations/${repair.id}/modifier`}><Button variant="secondary">Modifier</Button></Link> : null}
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Statut" value={repair.status} />
        <SummaryCard label="Pièces" value={money(repair.partsTotal)} />
        <SummaryCard label="Services" value={money(repair.serviceTotal)} />
        <SummaryCard label="Total" value={money(repair.total)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Contexte atelier">
          <DetailListItem label="Client" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/clients/${repair.customerId}`}>{repair.customerName}</Link>} />
          <DetailListItem label="Camion" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/camions/${repair.vehicleId}`}>{repair.vehiclePlate}</Link>} />
          <DetailListItem label="Véhicule" value={repair.vehicleLabel} />
          <DetailListItem label="Date" value={repair.date} />
          <DetailListItem label="Note atelier" value={repair.notes} />
          <DetailListItem label="Facture dérivée" value={repair.invoiceNumber ?? "Pas encore générée"} />
        </DetailList>

        <LinkedTable
          title="Consommation stock liée"
          headers={["Pièce", "Quantité", "Référence", "Date"]}
          rows={repair.stockMovements.map((movement) => ({
            id: movement.id,
            cells: [movement.productName, movement.quantity, movement.reference, movement.date],
          }))}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <LinkedTable
          title="Lignes pièces"
          headers={["Description", "Qté", "P.U.", "Total"]}
          rows={partLines.map((line) => ({
            id: line.id,
            href: line.referenceId ? `/pieces/${line.referenceId}` : undefined,
            cells: [line.description, String(line.quantity), money(line.unitPrice), money(line.lineTotal)],
          }))}
        />

        <LinkedTable
          title="Lignes service"
          subtitle="Montants fixes atelier, jamais modélisés en heures."
          headers={["Description", "Qté", "Montant", "Total"]}
          rows={serviceLines.map((line) => ({
            id: line.id,
            cells: [line.description, String(line.quantity), money(line.unitPrice), money(line.lineTotal)],
          }))}
        />
      </div>
    </div>
  );
}
