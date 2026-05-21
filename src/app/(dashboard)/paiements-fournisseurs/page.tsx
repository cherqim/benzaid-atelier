import Link from "next/link";
import { BanknoteArrowDown } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { listPurchaseOrders, listSupplierPayments, money } from "@/lib/data/reference-data";

export default async function SupplierPaymentsPage() {
  const [payments, purchases] = await Promise.all([listSupplierPayments(), listPurchaseOrders()]);

  const paidThisPeriod = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const remaining = purchases.reduce((sum, purchase) => sum + purchase.remaining, 0);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Trésorerie atelier"
        title="Paiements fournisseurs"
        description="Suivi des règlements sur bons d'achat reçus, sans dériver vers la comptabilité générale."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/paiements-fournisseurs/nouveau"><Button>Nouveau paiement</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Paiements mois" value={money(paidThisPeriod)} icon={<BanknoteArrowDown className="h-5 w-5" />} />
        <SummaryCard label="À payer" value={money(remaining)} />
        <SummaryCard label="Bons ouverts" value={String(purchases.length)} />
      </div>

      <LinkedTable
        title="Journal des paiements fournisseurs"
        subtitle="Chaque règlement reste rattaché à un bon d'achat et à son reste fournisseur."
        headers={["Référence", "Fournisseur", "Bon d'achat", "Mode", "Montant", "Date"]}
        rows={payments.map((payment) => {
          const purchase = purchases.find((entry) => entry.number === payment.purchaseNumber);

          return {
            id: payment.id,
            href: purchase ? `/bons-achats/${purchase.id}` : undefined,
            cells: [payment.reference, payment.supplierName, payment.purchaseNumber, payment.method, money(payment.amount), payment.date],
          };
        })}
      />
    </div>
  );
}
