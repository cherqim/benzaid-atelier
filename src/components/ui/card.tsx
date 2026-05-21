import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        "rounded-[8px] border border-[var(--color-outline-soft)] bg-white shadow-[0_1px_2px_rgba(26,28,27,0.04)]",
        className,
      )}
    >
      {children}
    </section>
  );
}
