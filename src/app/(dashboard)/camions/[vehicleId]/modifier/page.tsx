import Link from "next/link";
import { notFound } from "next/navigation";

import { updateVehicleAction } from "@/app/(dashboard)/camions/actions";
import { NewVehicleForm } from "@/app/(dashboard)/camions/new-vehicle-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getVehicle, listCustomers } from "@/lib/data/reference-data";

export default async function EditVehiclePage({ params }: { params: Promise<{ vehicleId: string }> }) {
  const { vehicleId } = await params;
  const [vehicle, customers] = await Promise.all([getVehicle(vehicleId), listCustomers()]);

  if (!vehicle) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={vehicle.plateNumber}
        title={`Modifier ${vehicle.brand} ${vehicle.model}`}
        description="Mise à jour du véhicule et de son rattachement client."
        actions={<Link href={`/camions/${vehicle.id}`}><Button variant="secondary">Retour fiche camion</Button></Link>}
      />

      <Card className="p-6">
        <NewVehicleForm
          customers={customers.map((customer) => ({ id: customer.id, name: customer.name, code: customer.code }))}
          action={updateVehicleAction.bind(null, vehicle.id)}
          submitLabel="Enregistrer les modifications"
          defaults={{
            customerId: vehicle.customerId,
            plateNumber: vehicle.plateNumber,
            brand: vehicle.brand,
            model: vehicle.model,
            year: vehicle.year ? String(vehicle.year) : "",
            vin: vehicle.vin,
            notes: "",
          }}
        />
      </Card>
    </div>
  );
}
