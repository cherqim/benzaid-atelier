import Link from "next/link";
import { notFound } from "next/navigation";

import { updateProductAction } from "@/app/(dashboard)/pieces/actions";
import { NewProductForm } from "@/app/(dashboard)/pieces/new-product-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getProduct } from "@/lib/data/reference-data";

export default async function EditProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const product = await getProduct(productId);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={product.sku}
        title={`Modifier ${product.name}`}
        description="Mise à jour des paramètres stock et prix de la pièce."
        actions={<Link href={`/pieces/${product.id}`}><Button variant="secondary">Retour fiche pièce</Button></Link>}
      />

      <Card className="p-6">
        <NewProductForm
          action={updateProductAction.bind(null, product.id)}
          submitLabel="Enregistrer les modifications"
          defaults={{
            sku: product.sku,
            name: product.name,
            unit: product.unit,
            minimumStock: String(product.minimumStock),
            purchasePrice: String(product.purchasePrice),
            salePrice: String(product.salePrice),
          }}
        />
      </Card>
    </div>
  );
}
