"use client";

import { useActionState } from "react";

import { adjustStockAction, type AdjustStockFormState } from "@/app/(dashboard)/pieces/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: AdjustStockFormState = {};

export function AdjustStockForm({ productId, currentStock }: { productId: string; currentStock: number }) {
  const [state, action, pending] = useActionState(adjustStockAction.bind(null, productId), initialState);
  const formState = state ?? initialState;

  return (
    <form action={action} className="space-y-6">
      <p className="text-sm text-[var(--color-foreground-muted)]">Stock actuel: <span className="font-semibold text-[var(--color-foreground)]">{currentStock} unités</span></p>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-2"><label htmlFor="direction" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Type</label><select id="direction" name="direction" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="IN">Entrée</option><option value="OUT">Sortie</option></select><FieldError errors={formState.errors?.direction} /></div>
        <div className="space-y-2"><label htmlFor="quantity" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Quantité</label><input id="quantity" name="quantity" type="number" step="0.01" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.quantity} /></div>
      </div>

      <div className="space-y-2"><label htmlFor="notes" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Justification</label><textarea id="notes" name="notes" rows={4} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.notes} /></div>

      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Ajustement..." : "Enregistrer l'ajustement"}</Button></div>
    </form>
  );
}
