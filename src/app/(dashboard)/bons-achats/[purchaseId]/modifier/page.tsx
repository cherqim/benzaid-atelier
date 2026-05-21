import Link from "next/link";
import { notFound } from "next/navigation";

import { updatePurchaseOrderAction } from "@/app/(dashboard)/bons-achats/actions";
import { NewPurchaseOrderForm } from "@/app/(dashboard)/bons-achats/new-purchase-order-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getPurchaseOrder, listProducts, listSuppliers } from "@/lib/data/reference-data";

export default async function EditPurchaseOrderPage({ params }: { params: Promise<{ purchaseId: string }> }) {
  const { purchaseId } = await params;
  const [purchase, suppliers, products] = await Promise.all([getPurchaseOrder(purchaseId), listSuppliers(), listProducts()]);

  if (!purchase || purchase.status !== "Brouillon") {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={purchase.number}
        title={`Modifier ${purchase.number}`}
        description="Édition autorisée uniquement tant que le bon d'achat reste au stade brouillon."
        actions={<Link href={`/bons-achats/${purchase.id}`}><Button variant="secondary">Retour détail</Button></Link>}
      />

      <Card className="p-6">
        <NewPurchaseOrderForm
          suppliers={suppliers.map((supplier) => ({ id: supplier.id, name: supplier.name, code: supplier.code }))}
          products={products.map((product) => ({ id: product.id, name: product.name, sku: product.sku, purchasePrice: product.purchasePrice }))}
          action={updatePurchaseOrderAction.bind(null, purchase.id)}
          submitLabel="Enregistrer les modifications"
          lockStatus
          defaults={{
            supplierId: purchase.supplierId,
            orderDate: purchase.date.split("/").reverse().join("-"),
            status: "DRAFT",
            notes: "",
            lines: [...purchase.lines.map((line) => ({ productId: line.productId, quantity: String(line.quantity), unitPrice: String(line.unitPrice) })), ...Array.from({ length: Math.max(0, 3 - purchase.lines.length) }, () => ({ productId: "", quantity: "", unitPrice: "" }))],
          }}
        />
      </Card>
    </div>
  );
}
