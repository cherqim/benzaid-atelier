import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
  meta: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
};

export function MetricCard({ icon, label, value, meta, tone = "neutral" }: MetricCardProps) {
  return (
    <Card className="flex min-h-36 flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[var(--color-surface-low)] text-[var(--color-primary)]">
          {icon}
        </div>
        <Badge label={meta} tone={tone} />
      </div>
      <div>
        <p className="text-sm text-[var(--color-foreground-muted)]">{label}</p>
        <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">{value}</p>
      </div>
    </Card>
  );
}
