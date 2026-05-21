import Link from "next/link";
import { notFound } from "next/navigation";

import { updateServiceAction } from "@/app/(dashboard)/services/actions";
import { NewServiceForm } from "@/app/(dashboard)/services/new-service-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getService } from "@/lib/data/reference-data";

export default async function EditServicePage({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  const service = await getService(serviceId);

  if (!service) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={service.code}
        title={`Modifier ${service.name}`}
        description="Mise à jour d'un service atelier à montant fixe."
        actions={<Link href="/services"><Button variant="secondary">Retour catalogue services</Button></Link>}
      />

      <Card className="p-6">
        <NewServiceForm
          action={updateServiceAction.bind(null, service.id)}
          submitLabel="Enregistrer les modifications"
          defaults={{
            code: service.code,
            name: service.name,
            defaultPrice: String(service.defaultPrice),
            description: service.description,
          }}
        />
      </Card>
    </div>
  );
}
