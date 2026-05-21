import Link from "next/link";

import { NewServiceForm } from "@/app/(dashboard)/services/new-service-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export default function NewServicePage() {
  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouveau service" description="Création d'un service atelier à montant fixe, sans logique d'heures." actions={<Link href="/services"><Button variant="secondary">Retour catalogue services</Button></Link>} />
      <Card className="p-6"><NewServiceForm /></Card>
    </div>
  );
}
