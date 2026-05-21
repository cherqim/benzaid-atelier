import type { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[var(--color-outline-soft)] pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-2">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">
            {eyebrow}
          </p>
        ) : null}
        <div>
          <h1 className="text-[32px] font-semibold leading-10 tracking-[-0.02em] text-[var(--color-foreground)]">
            {title}
          </h1>
          {description ? <p className="mt-2 max-w-3xl text-sm text-[var(--color-foreground-muted)]">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}
