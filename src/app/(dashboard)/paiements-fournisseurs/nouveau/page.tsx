import Link from "next/link";

import { NewSupplierPaymentForm } from "@/app/(dashboard)/paiements-fournisseurs/new-supplier-payment-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { listPurchaseOrders } from "@/lib/data/reference-data";

export default async function NewSupplierPaymentPage() {
  const purchases = (await listPurchaseOrders()).filter((purchase) => purchase.remaining > 0);

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouveau paiement fournisseur" description="Enregistrement d'un règlement sur un bon d'achat avec reste dû." actions={<Link href="/paiements-fournisseurs"><Button variant="secondary">Retour paiements</Button></Link>} />
      <Card className="p-6"><NewSupplierPaymentForm purchaseOrders={purchases.map((purchase) => ({ id: purchase.id, number: purchase.number, supplierName: purchase.supplierName, remaining: purchase.remaining }))} /></Card>
    </div>
  );
}
