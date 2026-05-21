import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function TableShell({
  title,
  subtitle,
  headers,
  rows,
  footer,
}: {
  title: string;
  subtitle?: string;
  headers: readonly string[];
  rows: ReadonlyArray<ReadonlyArray<string>>;
  footer?: ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-[var(--color-outline-soft)] px-6 py-5">
        <h2 className="text-xl font-semibold text-[var(--color-foreground)]">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-[var(--color-foreground-muted)]">{subtitle}</p> : null}
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[var(--color-outline-soft)] text-left">
          <thead className="bg-[var(--color-surface-low)]">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-outline-soft)] bg-white">
            {rows.map((row, rowIndex) => (
              <tr key={`${row[0]}-${rowIndex}`} className="hover:bg-[var(--color-surface-low)]">
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${cell}-${cellIndex}`}
                    className="px-6 py-4 text-sm text-[var(--color-foreground)]"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer ? <div className="border-t border-[var(--color-outline-soft)] px-6 py-4">{footer}</div> : null}
    </Card>
  );
}
