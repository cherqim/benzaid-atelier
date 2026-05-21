import { AlertTriangle, CircleCheckBig } from "lucide-react";

import { cn } from "@/lib/utils";

export function ActionNotice({
  notice,
  tone,
}: {
  notice: string;
  tone: "success" | "error";
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[8px] border px-4 py-3 text-sm",
        tone === "success"
          ? "border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]"
          : "border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
      )}
    >
      {tone === "success" ? <CircleCheckBig className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
      <p>{notice}</p>
    </div>
  );
}
