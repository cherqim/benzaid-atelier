import { cn } from "@/lib/utils";

const toneClasses = {
  neutral: "bg-[var(--color-surface-container)] text-[var(--color-foreground)]",
  primary: "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
  success: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  warning: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
  danger: "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
} as const;

export function Badge({ label, tone = "neutral" }: { label: string; tone?: keyof typeof toneClasses }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]",
        toneClasses[tone],
      )}
    >
      {label}
    </span>
  );
}
