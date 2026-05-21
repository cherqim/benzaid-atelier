import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function SummaryCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--color-foreground-muted)]">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">{value}</p>
          {hint ? <p className="mt-2 text-sm text-[var(--color-foreground-muted)]">{hint}</p> : null}
        </div>
        {icon ? <div className="text-[var(--color-primary)]">{icon}</div> : null}
      </div>
    </Card>
  );
}
