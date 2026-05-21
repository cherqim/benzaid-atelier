import Link from "next/link";

import { NewProductForm } from "@/app/(dashboard)/pieces/new-product-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouvelle pièce" description="Création d'une référence stock atelier avec prix et seuil minimum." actions={<Link href="/pieces"><Button variant="secondary">Retour catalogue pièces</Button></Link>} />
      <Card className="p-6"><NewProductForm /></Card>
    </div>
  );
}
