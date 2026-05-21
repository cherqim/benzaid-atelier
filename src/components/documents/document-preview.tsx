import { Card } from "@/components/ui/card";
import { atelierConfig } from "@/lib/atelier-config";
import { money } from "@/lib/data/reference-data";

type DocumentPreviewProps = {
  invoiceNumber: string;
  issueDate: string;
  customerName: string;
  customerAddress: string;
  vehiclePlate: string;
  vehicleLabel: string;
  lines: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  paidAmount: number;
  remainingAmount: number;
};

export function DocumentPreview({
  invoiceNumber,
  issueDate,
  customerName,
  customerAddress,
  vehiclePlate,
  vehicleLabel,
  lines,
  paidAmount,
  remainingAmount,
}: DocumentPreviewProps) {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  return (
    <Card className="mx-auto max-w-4xl bg-white p-10">
      <div className="flex items-start justify-between border-b border-[var(--color-outline-soft)] pb-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Atelier</p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">{atelierConfig.workshopName}</h2>
          <p className="mt-2 text-sm text-[var(--color-foreground-muted)]">Quartier industriel, Casablanca</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Facture</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">{invoiceNumber}</p>
          <p className="mt-2 text-sm text-[var(--color-foreground-muted)]">Date: {issueDate}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Facturer à</p>
          <p className="mt-3 font-semibold text-[var(--color-foreground)]">{customerName}</p>
          <p className="text-sm text-[var(--color-foreground-muted)]">{customerAddress}</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Véhicule</p>
          <p className="mt-3 font-semibold text-[var(--color-foreground)]">{vehiclePlate}</p>
          <p className="text-sm text-[var(--color-foreground-muted)]">{vehicleLabel}</p>
        </div>
      </div>

      <table className="mt-8 min-w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-outline-soft)]">
            <th className="py-3 pr-4 font-semibold uppercase tracking-[0.08em] text-[11px] text-[var(--color-foreground-muted)]">Description</th>
            <th className="py-3 pr-4 font-semibold uppercase tracking-[0.08em] text-[11px] text-[var(--color-foreground-muted)]">Qté</th>
            <th className="py-3 pr-4 text-right font-semibold uppercase tracking-[0.08em] text-[11px] text-[var(--color-foreground-muted)]">P.U.</th>
            <th className="py-3 text-right font-semibold uppercase tracking-[0.08em] text-[11px] text-[var(--color-foreground-muted)]">Total</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id} className="border-b border-[var(--color-outline-soft)]">
              <td className="py-4 pr-4">{line.description}</td>
              <td className="py-4 pr-4">{line.quantity}</td>
              <td className="py-4 pr-4 text-right">{money(line.unitPrice)}</td>
              <td className="py-4 text-right">{money(line.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-8 ml-auto max-w-sm space-y-3 border-t border-[var(--color-outline-soft)] pt-6 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-[var(--color-foreground-muted)]">Sous-total</span>
          <span className="font-semibold">{money(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--color-foreground-muted)]">Montant payé</span>
          <span className="font-semibold">{money(paidAmount)}</span>
        </div>
        <div className="flex items-center justify-between text-base">
          <span className="font-semibold text-[var(--color-foreground)]">Reste à payer</span>
          <span className="font-semibold text-[var(--color-foreground)]">{money(remainingAmount)}</span>
        </div>
      </div>
    </Card>
  );
}
