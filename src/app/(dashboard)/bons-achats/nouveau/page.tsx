import Link from "next/link";

import { NewPurchaseOrderForm } from "@/app/(dashboard)/bons-achats/new-purchase-order-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { listProducts, listSuppliers } from "@/lib/data/reference-data";

export default async function NewPurchaseOrderPage() {
  const [suppliers, products] = await Promise.all([listSuppliers(), listProducts()]);

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouveau bon d'achat" description="Premier flux document persistant avec lignes pièce et réception stock optionnelle." actions={<Link href="/bons-achats"><Button variant="secondary">Retour bons d&apos;achat</Button></Link>} />
      <Card className="p-6"><NewPurchaseOrderForm suppliers={suppliers.map((supplier) => ({ id: supplier.id, name: supplier.name, code: supplier.code }))} products={products.map((product) => ({ id: product.id, name: product.name, sku: product.sku, purchasePrice: product.purchasePrice }))} /></Card>
    </div>
  );
}
