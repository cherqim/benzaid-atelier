import Link from "next/link";
import { BanknoteArrowUp } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { listCustomerReceipts, listInvoices, money } from "@/lib/data/reference-data";

export default async function CustomerPaymentsPage() {
  const [receipts, invoices] = await Promise.all([listCustomerReceipts(), listInvoices()]);

  const monthlyReceipts = receipts.reduce((sum, receipt) => sum + receipt.amount, 0);
  const partialInvoices = invoices.filter((invoice) => invoice.status === "Partiellement payée").length;
  const remaining = invoices.reduce((sum, invoice) => sum + invoice.remaining, 0);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Trésorerie atelier"
        title="Encaissements clients"
        description="Paiements liés aux factures atelier, avec prise en charge des règlements partiels et lecture directe des soldes restants."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/encaissements-clients/nouveau"><Button>Nouvel encaissement</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Encaissements mois" value={money(monthlyReceipts)} icon={<BanknoteArrowUp className="h-5 w-5" />} />
        <SummaryCard label="Factures partiellement payées" value={String(partialInvoices)} />
        <SummaryCard label="Reste à encaisser" value={money(remaining)} />
      </div>

      <LinkedTable
        title="Journal des encaissements"
        subtitle="Chaque encaissement est lié à une facture atelier dérivée d'un bon de réparation."
        headers={["Référence", "Client", "Facture", "Mode", "Montant", "Date"]}
        rows={receipts.map((receipt) => {
          const invoice = invoices.find((entry) => entry.number === receipt.invoiceNumber);

          return {
            id: receipt.id,
            href: invoice ? `/factures/${invoice.id}` : undefined,
            cells: [receipt.reference, receipt.customerName, receipt.invoiceNumber, receipt.method, money(receipt.amount), receipt.date],
          };
        })}
      />
    </div>
  );
}
