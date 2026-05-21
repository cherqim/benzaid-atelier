import { FileText } from "lucide-react";

import { LinkedTable } from "@/components/ui/linked-table";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { listDeliveryNotes } from "@/lib/data/reference-data";

export default async function DeliveryNotesPage() {
  const deliveryNotes = await listDeliveryNotes();

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Documents atelier"
        title="Bons de livraison"
        description="Traçabilité des remises et sorties atelier, avec indication claire des documents liés au stock."
        actions={
          <>
            <Button variant="secondary">Exporter</Button>
            <Button>Nouveau bon de livraison</Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Documents suivis" value={String(deliveryNotes.length)} icon={<FileText className="h-5 w-5" />} />
        <SummaryCard label="En attente" value={String(deliveryNotes.filter((note) => note.status !== "Livré").length)} />
        <SummaryCard label="Liés au stock" value={String(deliveryNotes.filter((note) => note.stockLinked).length)} hint="Documents qui déclenchent ou documentent une sortie de pièces." />
      </div>

      <LinkedTable
        title="Journal des livraisons"
        subtitle="Cliquer sur un bon pour voir le véhicule, les lignes livrées et le contexte stock associé."
        headers={["Numéro", "Client", "Camion", "Statut", "Date", "Lien stock"]}
        rows={deliveryNotes.map((note) => ({
          id: note.id,
          href: `/bons-livraisons/${note.id}`,
          cells: [note.number, note.customerName, note.vehiclePlate, note.status, note.date, note.stockLinked ? "Oui" : "Non"],
        }))}
      />
    </div>
  );
}
