import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Button } from "@/components/ui/button";
import { getReportsOverview } from "@/lib/data/reference-data";

export default async function ReportsPage() {
  const reports = await getReportsOverview();

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Pilotage atelier"
        title="Rapports"
        description="Rapports de gestion atelier et exports prêts à transmettre au comptable de la société."
        actions={
          <>
            <Button variant="secondary">Exporter CSV</Button>
            <Button>Exporter PDF</Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.summary.map((item) => (
          <SummaryCard key={item.id} label={item.title} value={item.value} hint={item.hint} />
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.groups.map((report) => (
          <Card key={report.id} className="p-5">
            <p className="text-lg font-semibold text-[var(--color-foreground)]">{report.title}</p>
            <p className="mt-2 text-sm text-[var(--color-foreground-muted)]">{report.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
