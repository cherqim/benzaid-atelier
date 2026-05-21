import Link from "next/link";

import { AdjustStockForm } from "@/app/(dashboard)/pieces/stock-adjust-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getProduct } from "@/lib/data/reference-data";
import { notFound } from "next/navigation";

export default async function AdjustStockPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const product = await getProduct(productId);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={product.sku}
        title={`Ajuster le stock de ${product.name}`}
        description="Entrée ou sortie manuelle de stock avec justification explicite."
        actions={<Link href={`/pieces/${product.id}`}><Button variant="secondary">Retour fiche pièce</Button></Link>}
      />

      <Card className="p-6">
        <AdjustStockForm productId={product.id} currentStock={product.stockOnHand} />
      </Card>
    </div>
  );
}
