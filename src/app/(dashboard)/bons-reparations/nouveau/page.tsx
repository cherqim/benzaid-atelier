import Link from "next/link";

import { NewRepairOrderForm } from "@/app/(dashboard)/bons-reparations/new-repair-order-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { listCustomers, listProducts, listServices, listVehicles } from "@/lib/data/reference-data";

export default async function NewRepairOrderPage() {
  const [customers, vehicles, products, services] = await Promise.all([listCustomers(), listVehicles(), listProducts(), listServices()]);

  return (
    <div className="space-y-8">
      <SectionHeader eyebrow="Création" title="Nouveau bon de réparation" description="Premier flux atelier persistant avec pièces, services à montant fixe et facturation dérivable." actions={<Link href="/bons-reparations"><Button variant="secondary">Retour bons de réparation</Button></Link>} />
      <Card className="p-6"><NewRepairOrderForm customers={customers.map((customer) => ({ id: customer.id, name: customer.name, code: customer.code }))} vehicles={vehicles.map((vehicle) => ({ id: vehicle.id, plateNumber: vehicle.plateNumber, customerName: vehicle.customerName }))} products={products.map((product) => ({ id: product.id, name: product.name, sku: product.sku, salePrice: product.salePrice }))} services={services.map((service) => ({ id: service.id, name: service.name, code: service.code, defaultPrice: service.defaultPrice }))} /></Card>
    </div>
  );
}
