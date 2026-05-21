import Link from "next/link";

import { NewSupplierForm } from "@/app/(dashboard)/fournisseurs/new-supplier-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export default function NewSupplierPage() {
  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouveau fournisseur" description="Premier niveau de saisie fournisseur connecté à Prisma quand la base est active." actions={<Link href="/fournisseurs"><Button variant="secondary">Retour liste fournisseurs</Button></Link>} />
      <Card className="p-6"><NewSupplierForm /></Card>
    </div>
  );
}
