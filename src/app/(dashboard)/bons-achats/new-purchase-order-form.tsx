"use client";

import { useActionState } from "react";

import type { PurchaseOrderFormState } from "@/app/(dashboard)/bons-achats/actions";
import { createPurchaseOrderAction } from "@/app/(dashboard)/bons-achats/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: PurchaseOrderFormState = {};

type PurchaseOrderLineInput = {
  productId: string;
  quantity: string;
  unitPrice: string;
};

export type PurchaseOrderFormDefaults = {
  supplierId: string;
  orderDate: string;
  status: string;
  notes: string;
  lines: PurchaseOrderLineInput[];
};

export function NewPurchaseOrderForm({
  suppliers,
  products,
  action,
  submitLabel = "Créer le bon d'achat",
  defaults,
  lockStatus = false,
}: {
  suppliers: Array<{ id: string; name: string; code: string }>;
  products: Array<{ id: string; name: string; sku: string; purchasePrice: number }>;
  action?: (state: PurchaseOrderFormState | undefined, formData: FormData) => Promise<PurchaseOrderFormState | undefined>;
  submitLabel?: string;
  defaults?: PurchaseOrderFormDefaults;
  lockStatus?: boolean;
}) {
  const formAction = action ?? createPurchaseOrderAction;
  const [state, boundAction, pending] = useActionState(formAction, initialState);
  const formState = state ?? initialState;
  const lineDefaults = defaults?.lines.length ? defaults.lines : Array.from({ length: 3 }, () => ({ productId: "", quantity: "", unitPrice: "" }));

  return (
    <form action={boundAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-2">
          <label htmlFor="supplierId" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Fournisseur</label>
          <select id="supplierId" name="supplierId" defaultValue={defaults?.supplierId ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]">
            <option value="">Sélectionner un fournisseur</option>
            {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.code} - {supplier.name}</option>)}
          </select>
          <FieldError errors={formState.errors?.supplierId} />
        </div>
        <div className="space-y-2">
          <label htmlFor="orderDate" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Date</label>
          <input id="orderDate" name="orderDate" type="date" defaultValue={defaults?.orderDate ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.orderDate} />
        </div>
        <div className="space-y-2">
          <label htmlFor="status" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Statut initial</label>
          <select id="status" name="status" defaultValue={defaults?.status ?? "DRAFT"} disabled={lockStatus} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)] disabled:bg-[var(--color-surface-low)] disabled:text-[var(--color-foreground-muted)]">
            <option value="DRAFT">Brouillon</option>
            <option value="VALIDATED">Validé</option>
            <option value="RECEIVED">Reçu</option>
          </select>
          {lockStatus ? <input type="hidden" name="status" value={defaults?.status ?? "DRAFT"} /> : null}
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-semibold text-[var(--color-foreground)]">Lignes du bon</p>
        {lineDefaults.map((lineDefault, index) => (
          <div key={index} className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
            <select name="productId" defaultValue={lineDefault.productId} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]">
              <option value="">Sélectionner une pièce</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.sku} - {product.name}</option>)}
            </select>
            <input name="quantity" type="number" step="0.01" defaultValue={lineDefault.quantity} placeholder="Quantité" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
            <input name="unitPrice" type="number" step="0.01" defaultValue={lineDefault.unitPrice} placeholder="Prix achat" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          </div>
        ))}
        <FieldError errors={formState.errors?.lines} />
      </div>

      <div className="space-y-2">
        <label htmlFor="notes" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Notes</label>
        <textarea id="notes" name="notes" rows={4} defaultValue={defaults?.notes ?? ""} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" />
      </div>

      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : submitLabel}</Button></div>
    </form>
  );
}
