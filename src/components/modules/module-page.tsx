import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { TableShell } from "@/components/ui/table-shell";

export function ModulePage({
  eyebrow,
  title,
  description,
  headers,
  rows,
  summary,
  primaryAction,
}: {
  eyebrow: string;
  title: string;
  description: string;
  headers: readonly string[];
  rows: ReadonlyArray<ReadonlyArray<string>>;
  summary: ReactNode;
  primaryAction: string;
}) {
  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <>
            <Button variant="secondary">Filtrer</Button>
            <Button>{primaryAction}</Button>
          </>
        }
      />

      {summary}

      <TableShell headers={headers} rows={rows} title={title} subtitle="Base de travail initiale alignée sur le design Stitch." />
    </div>
  );
}
