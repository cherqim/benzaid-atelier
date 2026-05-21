import Link from "next/link";

import { NewCustomerReceiptForm } from "@/app/(dashboard)/encaissements-clients/new-customer-receipt-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { listInvoices } from "@/lib/data/reference-data";

export default async function NewCustomerReceiptPage() {
  const invoices = (await listInvoices()).filter((invoice) => invoice.remaining > 0);

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouvel encaissement client" description="Enregistrement d'un règlement sur une facture atelier ouverte." actions={<Link href="/encaissements-clients"><Button variant="secondary">Retour encaissements</Button></Link>} />
      <Card className="p-6"><NewCustomerReceiptForm invoices={invoices.map((invoice) => ({ id: invoice.id, number: invoice.number, customerName: invoice.customerName, remaining: invoice.remaining }))} /></Card>
    </div>
  );
}
