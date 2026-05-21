import Link from "next/link";
import { notFound } from "next/navigation";

import { DetailList, DetailListItem } from "@/components/ui/detail-list";
import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getDeliveryNote } from "@/lib/data/reference-data";

export default async function DeliveryNoteDetailPage({ params }: { params: Promise<{ deliveryId: string }> }) {
  const { deliveryId } = await params;
  const deliveryNote = await getDeliveryNote(deliveryId);

  if (!deliveryNote) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={deliveryNote.number}
        title={`Bon de livraison ${deliveryNote.number}`}
        description="Document atelier de remise ou sortie, prêt à être relié aux règles de stock détaillées."
        actions={
          <>
            <Button variant="secondary">Imprimer</Button>
            <Link href="/bons-livraisons"><Button>Retour bons de livraison</Button></Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Statut" value={deliveryNote.status} />
        <SummaryCard label="Lignes livrées" value={String(deliveryNote.lines.length)} />
        <SummaryCard label="Lien stock" value={deliveryNote.stockLinked ? "Document lié au stock" : "Document informatif"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <DetailList title="Contexte livraison">
          <DetailListItem label="Client" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/clients/${deliveryNote.customerId}`}>{deliveryNote.customerName}</Link>} />
          <DetailListItem label="Camion" value={<Link className="text-[var(--color-primary)] hover:underline" href={`/camions/${deliveryNote.vehicleId}`}>{deliveryNote.vehiclePlate}</Link>} />
          <DetailListItem label="Véhicule" value={deliveryNote.vehicleLabel} />
          <DetailListItem label="Date" value={deliveryNote.date} />
          <DetailListItem label="Statut" value={deliveryNote.status} />
        </DetailList>

        <LinkedTable
          title="Lignes du bon"
          headers={["Pièce", "Quantité"]}
          rows={deliveryNote.lines.map((line) => ({
            id: line.id,
            href: `/pieces/${line.productId}`,
            cells: [line.description, String(line.quantity)],
          }))}
        />
      </div>
    </div>
  );
}
