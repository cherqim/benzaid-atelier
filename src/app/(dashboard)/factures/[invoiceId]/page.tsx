import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionNotice } from "@/components/ui/action-notice";
import { DocumentPreview } from "@/components/documents/document-preview";
import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getInvoice, money } from "@/lib/data/reference-data";
import { getNotice } from "@/lib/notice";

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ invoiceId: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { invoiceId } = await params;
  const notice = getNotice(searchParams ? await searchParams : undefined);
  const invoice = await getInvoice(invoiceId);

  if (!invoice) {
    notFound();
  }

  return (
    <div className="space-y-8">
      {notice ? <ActionNotice notice={notice.notice} tone={notice.tone} /> : null}
      <SectionHeader
        eyebrow={invoice.number}
        title={`Facture ${invoice.number}`}
        description="Facture dérivée d'un bon de réparation, avec synthèse des lignes et suivi des paiements client."
        actions={
          <>
            <Button variant="secondary">Imprimer</Button>
            <Link href="/factures"><Button>Retour factures</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Statut" value={invoice.status} />
        <SummaryCard label="Montant total" value={money(invoice.total)} />
        <SummaryCard label="Montant encaissé" value={money(invoice.total - invoice.remaining)} />
        <SummaryCard label="Reste à payer" value={money(invoice.remaining)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Contexte facture">
          <DetailListItem label="Client" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/clients/${invoice.customerId}`}>{invoice.customerName}</Link>} />
          <DetailListItem label="Bon de réparation" value={invoice.repairNumber} />
          <DetailListItem label="Camion" value={invoice.vehiclePlate} />
          <DetailListItem label="Véhicule" value={invoice.vehicleLabel} />
          <DetailListItem label="Date émission" value={invoice.issueDate} />
          <DetailListItem label="Échéance" value={invoice.dueDate} />
        </DetailList>

        <LinkedTable
          title="Paiements liés"
          headers={["Date", "Mode", "Référence", "Montant"]}
          rows={invoice.payments.map((payment) => ({
            id: payment.id,
            cells: [payment.date, payment.method, payment.reference, money(payment.amount)],
          }))}
        />
      </div>

      <DocumentPreview
        invoiceNumber={invoice.number}
        issueDate={invoice.issueDate}
        customerName={invoice.customerName}
        customerAddress={invoice.customerAddress}
        vehiclePlate={invoice.vehiclePlate}
        vehicleLabel={invoice.vehicleLabel}
        lines={invoice.lines}
        paidAmount={invoice.total - invoice.remaining}
        remainingAmount={invoice.remaining}
      />
    </div>
  );
}
