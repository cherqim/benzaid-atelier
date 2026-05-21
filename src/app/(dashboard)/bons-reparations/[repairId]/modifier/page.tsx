import Link from "next/link";
import { notFound } from "next/navigation";

import { NewRepairOrderForm } from "@/app/(dashboard)/bons-reparations/new-repair-order-form";
import { updateRepairOrderAction } from "@/app/(dashboard)/bons-reparations/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { getRepairOrder, listCustomers, listProducts, listServices, listVehicles } from "@/lib/data/reference-data";

export default async function EditRepairOrderPage({ params }: { params: Promise<{ repairId: string }> }) {
  const { repairId } = await params;
  const [repair, customers, vehicles, products, services] = await Promise.all([
    getRepairOrder(repairId),
    listCustomers(),
    listVehicles(),
    listProducts(),
    listServices(),
  ]);

  if (!repair || !["Brouillon", "En cours"].includes(repair.status)) {
    notFound();
  }

  const productLines = repair.lines.filter((line) => line.lineType === "PRODUCT");
  const serviceLines = repair.lines.filter((line) => line.lineType === "SERVICE");

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={repair.number}
        title={`Modifier ${repair.number}`}
        description="Édition autorisée tant que le bon de réparation n'a pas encore généré d'effets atelier irréversibles."
        actions={<Link href={`/bons-reparations/${repair.id}`}><Button variant="secondary">Retour détail</Button></Link>}
      />

      <Card className="p-6">
        <NewRepairOrderForm
          customers={customers.map((customer) => ({ id: customer.id, name: customer.name, code: customer.code }))}
          vehicles={vehicles.map((vehicle) => ({ id: vehicle.id, plateNumber: vehicle.plateNumber, customerName: vehicle.customerName }))}
          products={products.map((product) => ({ id: product.id, name: product.name, sku: product.sku, salePrice: product.salePrice }))}
          services={services.map((service) => ({ id: service.id, name: service.name, code: service.code, defaultPrice: service.defaultPrice }))}
          action={updateRepairOrderAction.bind(null, repair.id)}
          submitLabel="Enregistrer les modifications"
          lockStatus
          defaults={{
            customerId: repair.customerId,
            vehicleId: repair.vehicleId,
            openedAt: repair.date.split("/").reverse().join("-"),
            status: repair.status === "En cours" ? "IN_PROGRESS" : "DRAFT",
            notes: repair.notes === "Aucune note atelier." ? "" : repair.notes,
            productLines: [...productLines.map((line) => ({ productId: line.referenceId ?? "", quantity: String(line.quantity), unitPrice: String(line.unitPrice) })), ...Array.from({ length: Math.max(0, 2 - productLines.length) }, () => ({ productId: "", quantity: "", unitPrice: "" }))],
            serviceLines: [...serviceLines.map((line) => ({ serviceId: line.referenceId ?? "", unitPrice: String(line.unitPrice) })), ...Array.from({ length: Math.max(0, 2 - serviceLines.length) }, () => ({ serviceId: "", unitPrice: "" }))],
          }}
        />
      </Card>
    </div>
  );
}
