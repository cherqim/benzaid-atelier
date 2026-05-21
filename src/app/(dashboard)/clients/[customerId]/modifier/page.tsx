import Link from "next/link";
import { notFound } from "next/navigation";

import { updateClientAction } from "@/app/(dashboard)/clients/actions";
import { NewClientForm } from "@/app/(dashboard)/clients/new-client-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getCustomer } from "@/lib/data/reference-data";

export default async function EditClientPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = await params;
  const customer = await getCustomer(customerId);

  if (!customer) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={customer.code}
        title={`Modifier ${customer.name}`}
        description="Mise à jour des informations client sans toucher aux documents déjà émis."
        actions={<Link href={`/clients/${customer.id}`}><Button variant="secondary">Retour fiche client</Button></Link>}
      />

      <Card className="p-6">
        <NewClientForm
          action={updateClientAction.bind(null, customer.id)}
          submitLabel="Enregistrer les modifications"
          defaults={{
            name: customer.name,
            phone: customer.phone,
            email: customer.email ?? "",
            address: customer.address,
            notes: customer.notes ?? "",
          }}
        />
      </Card>
    </div>
  );
}
