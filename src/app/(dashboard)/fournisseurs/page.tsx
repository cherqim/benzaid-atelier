import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getReferenceStats, listSuppliers, money } from "@/lib/data/reference-data";

export default async function SuppliersPage() {
  const [stats, suppliers] = await Promise.all([getReferenceStats(), listSuppliers()]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Référentiel"
        title="Fournisseurs"
        description="Suivi des fournisseurs de pièces, achats reçus et montants restant à payer."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Link href="/fournisseurs/nouveau"><Button>Nouveau fournisseur</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Fournisseurs actifs" value={String(stats.supplierCount)} icon={<ShoppingCart className="h-5 w-5" />} />
        <SummaryCard label="À payer" value={money(stats.supplierBalance)} hint="Solde atelier sur bons d'achat et règlements." />
        <SummaryCard label="Stock valorisé" value={money(stats.stockValue)} hint="Valorisation à prix d'achat des pièces disponibles." />
      </div>

      <LinkedTable
        title="Base fournisseurs"
        subtitle="Chaque fournisseur regroupe ses bons d'achat et les pièces associées."
        headers={["Code", "Fournisseur", "Ville", "À payer", "Activité"]}
        rows={suppliers.map((supplier) => ({
          id: supplier.id,
          href: `/fournisseurs/${supplier.id}`,
          cells: [supplier.code, supplier.name, supplier.city, money(supplier.balance), `${supplier.receivedOrders} bons reçus`],
        }))}
      />
    </div>
  );
}
