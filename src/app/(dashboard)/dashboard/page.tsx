import {
  Activity,
  Boxes,
  CircleAlert,
  FileText,
  HandCoins,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { SectionHeader } from "@/components/ui/section-header";
import { TableShell } from "@/components/ui/table-shell";
import { getDashboardOverview } from "@/lib/data/reference-data";

const icons = [Wrench, FileText, HandCoins, ShoppingCart, CircleAlert, TrendingUp, TrendingDown];

export default async function DashboardPage() {
  const overview = await getDashboardOverview();

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Garage Nord Express"
        title="Tableau de bord"
        description="Vue d'ensemble opérationnelle et financière de l'atelier, alimentée par les bons, les factures, les paiements et les mouvements de stock."
        actions={
          <>
            <Button variant="secondary" icon={<Boxes className="h-4 w-4" />}>Entrée de stock</Button>
            <Button icon={<Wrench className="h-4 w-4" />}>Nouveau bon de réparation</Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-4">
        {overview.metrics.map((metric, index) => {
          const Icon = icons[index];
          return <MetricCard key={metric.label} icon={<Icon className="h-5 w-5" />} label={metric.label} value={metric.value} meta={metric.meta} tone={metric.tone} />;
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <TableShell
          title="Activité récente"
          subtitle="Réparations, encaissements, factures et mouvements atelier récents."
          headers={["Type", "Référence", "Client / Libellé", "Statut", "Montant"]}
          rows={overview.activity.map((row) => [row.type, row.reference, row.label, row.status, row.amount])}
        />

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-[var(--color-foreground)]">Alertes stock</h2>
              <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">Pièces sous seuil minimum.</p>
            </div>
            <Activity className="h-5 w-5 text-[var(--color-warning)]" />
          </div>
          <div className="mt-6 space-y-4">
            {overview.alerts.map((item) => (
              <div key={item.sku} className="rounded-[8px] border border-[var(--color-outline-soft)] bg-[var(--color-surface-low)] p-4">
                <p className="text-sm font-semibold text-[var(--color-foreground)]">{item.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">{item.sku}</p>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-[var(--color-foreground-muted)]">Stock</span>
                  <span className="font-semibold text-[var(--color-danger)]">{item.stock}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-[var(--color-foreground-muted)]">Seuil</span>
                  <span className="font-semibold text-[var(--color-foreground)]">{item.threshold}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
