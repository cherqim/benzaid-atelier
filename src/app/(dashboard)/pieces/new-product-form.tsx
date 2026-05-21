"use client";

import { useActionState } from "react";

import type { ProductFormState } from "@/app/(dashboard)/pieces/actions";
import { createProductAction } from "@/app/(dashboard)/pieces/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: ProductFormState = {};

export type ProductFormDefaults = {
  sku: string;
  name: string;
  unit: string;
  minimumStock: string;
  purchasePrice: string;
  salePrice: string;
};

export function NewProductForm({
  action,
  submitLabel = "Créer la pièce",
  defaults,
}: {
  action?: (state: ProductFormState | undefined, formData: FormData) => Promise<ProductFormState | undefined>;
  submitLabel?: string;
  defaults?: ProductFormDefaults;
}) {
  const formAction = action ?? createProductAction;
  const [state, boundAction, pending] = useActionState(formAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={boundAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="sku">Référence SKU</label><input id="sku" name="sku" defaultValue={defaults?.sku ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.sku} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="name">Désignation</label><input id="name" name="name" defaultValue={defaults?.name ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.name} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="unit">Unité</label><input id="unit" name="unit" defaultValue={defaults?.unit ?? ""} placeholder="unité, bidon, kit..." className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.unit} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="minimumStock">Stock minimum</label><input id="minimumStock" name="minimumStock" type="number" step="0.01" defaultValue={defaults?.minimumStock ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.minimumStock} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="purchasePrice">Prix achat</label><input id="purchasePrice" name="purchasePrice" type="number" step="0.01" defaultValue={defaults?.purchasePrice ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.purchasePrice} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="salePrice">Prix vente</label><input id="salePrice" name="salePrice" type="number" step="0.01" defaultValue={defaults?.salePrice ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.salePrice} /></div>
      </div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : submitLabel}</Button></div>
    </form>
  );
}
