import Link from "next/link";

import { DocumentPreview } from "@/components/documents/document-preview";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getInvoice, listInvoices, money } from "@/lib/data/reference-data";

export default async function InvoicesPage() {
  const invoices = await listInvoices();
  const previewInvoice = await getInvoice("invoice-36");

  const outstanding = invoices.reduce((sum, invoice) => sum + invoice.remaining, 0);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Facturation"
        title="Factures"
        description="Les factures sont dérivées des bons de réparation et conservent la logique atelier sur les pièces, services et paiements."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Button>Nouvelle facture dérivée</Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Émises" value={String(invoices.filter((invoice) => invoice.status === "Émise").length)} />
        <SummaryCard label="Impayées" value={String(invoices.filter((invoice) => invoice.remaining > 0).length)} />
        <SummaryCard label="À encaisser" value={money(outstanding)} />
        <SummaryCard label="Payées" value={String(invoices.filter((invoice) => invoice.remaining === 0).length)} />
      </div>

      <LinkedTable
        title="Liste des factures"
        subtitle="Accès direct à la facture dérivée et à son état de règlement."
        headers={["Numéro", "BR", "Client", "Statut", "Échéance", "Montant", "Reste"]}
        rows={invoices.map((invoice) => ({
          id: invoice.id,
          href: `/factures/${invoice.id}`,
          cells: [
            invoice.number,
            invoice.repairNumber,
            invoice.customerName,
            invoice.status,
            invoice.dueDate,
            money(invoice.total),
            money(invoice.remaining),
          ],
        }))}
      />

      {previewInvoice ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-[var(--color-foreground)]">Aperçu document</h2>
              <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">Le style d&apos;impression reste aligné avec l&apos;identité Stitch et la contrainte atelier.</p>
            </div>
            <Link href={`/factures/${previewInvoice.id}`} className="text-sm font-semibold text-[var(--color-primary)] hover:underline">
              Ouvrir la facture complète
            </Link>
          </div>
          <DocumentPreview
            invoiceNumber={previewInvoice.number}
            issueDate={previewInvoice.issueDate}
            customerName={previewInvoice.customerName}
            customerAddress={previewInvoice.customerAddress}
            vehiclePlate={previewInvoice.vehiclePlate}
            vehicleLabel={previewInvoice.vehicleLabel}
            lines={previewInvoice.lines}
            paidAmount={previewInvoice.total - previewInvoice.remaining}
            remainingAmount={previewInvoice.remaining}
          />
        </div>
      ) : null}
    </div>
  );
}
