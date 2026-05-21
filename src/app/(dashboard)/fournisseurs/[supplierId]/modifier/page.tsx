import Link from "next/link";
import { notFound } from "next/navigation";

import { updateSupplierAction } from "@/app/(dashboard)/fournisseurs/actions";
import { NewSupplierForm } from "@/app/(dashboard)/fournisseurs/new-supplier-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getSupplier } from "@/lib/data/reference-data";

export default async function EditSupplierPage({ params }: { params: Promise<{ supplierId: string }> }) {
  const { supplierId } = await params;
  const supplier = await getSupplier(supplierId);

  if (!supplier) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={supplier.code}
        title={`Modifier ${supplier.name}`}
        description="Mise à jour des informations fournisseur sans toucher aux bons déjà enregistrés."
        actions={<Link href={`/fournisseurs/${supplier.id}`}><Button variant="secondary">Retour fiche fournisseur</Button></Link>}
      />

      <Card className="p-6">
        <NewSupplierForm
          action={updateSupplierAction.bind(null, supplier.id)}
          submitLabel="Enregistrer les modifications"
          defaults={{
            name: supplier.name,
            phone: supplier.phone,
            email: supplier.email ?? "",
            address: supplier.city,
            notes: "",
          }}
        />
      </Card>
    </div>
  );
}
