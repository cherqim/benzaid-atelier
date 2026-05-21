import Link from "next/link";

import { NewVehicleForm } from "@/app/(dashboard)/camions/new-vehicle-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { listCustomers } from "@/lib/data/reference-data";

export default async function NewVehiclePage() {
  const customers = await listCustomers();

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouveau camion" description="Création d'un véhicule atelier rattaché à un client existant." actions={<Link href="/camions"><Button variant="secondary">Retour parc camions</Button></Link>} />
      <Card className="p-6"><NewVehicleForm customers={customers.map((customer) => ({ id: customer.id, name: customer.name, code: customer.code }))} /></Card>
    </div>
  );
}
