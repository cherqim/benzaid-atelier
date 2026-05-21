import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function DetailList({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-[var(--color-foreground)]">{title}</h2>
      <div className="mt-5 space-y-3">{children}</div>
    </Card>
  );
}

export function DetailListItem({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--color-outline-soft)] pb-3 text-sm last:border-b-0 last:pb-0">
      <span className="text-[var(--color-foreground-muted)]">{label}</span>
      <span className="text-right font-medium text-[var(--color-foreground)]">{value}</span>
    </div>
  );
}
