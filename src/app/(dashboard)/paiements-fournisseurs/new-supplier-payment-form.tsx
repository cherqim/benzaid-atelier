"use client";

import { useActionState } from "react";

import type { CreateSupplierPaymentFormState } from "@/app/(dashboard)/paiements-fournisseurs/actions";
import { createSupplierPaymentAction } from "@/app/(dashboard)/paiements-fournisseurs/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: CreateSupplierPaymentFormState = {};

export function NewSupplierPaymentForm({
  purchaseOrders,
}: {
  purchaseOrders: Array<{ id: string; number: string; supplierName: string; remaining: number }>;
}) {
  const [state, action, pending] = useActionState(createSupplierPaymentAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2"><label htmlFor="purchaseOrderId" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Bon d&apos;achat</label><select id="purchaseOrderId" name="purchaseOrderId" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="">Sélectionner un bon</option>{purchaseOrders.map((purchase) => <option key={purchase.id} value={purchase.id}>{purchase.number} - {purchase.supplierName} ({purchase.remaining} DHs)</option>)}</select><FieldError errors={formState.errors?.purchaseOrderId} /></div>
        <div className="space-y-2"><label htmlFor="amount" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Montant</label><input id="amount" name="amount" type="number" step="0.01" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.amount} /></div>
        <div className="space-y-2"><label htmlFor="method" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Mode</label><select id="method" name="method" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="BANK_TRANSFER">Virement</option><option value="CHEQUE">Chèque</option><option value="CASH">Espèces</option><option value="MOBILE_MONEY">Mobile money</option></select></div>
        <div className="space-y-2"><label htmlFor="date" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Date</label><input id="date" name="date" type="date" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.date} /></div>
      </div>
      <div className="space-y-2"><label htmlFor="notes" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Notes</label><textarea id="notes" name="notes" rows={4} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" /></div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : "Enregistrer le paiement"}</Button></div>
    </form>
  );
}
