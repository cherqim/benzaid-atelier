"use client";

import { useActionState } from "react";

import type { CreateCustomerReceiptFormState } from "@/app/(dashboard)/encaissements-clients/actions";
import { createCustomerReceiptAction } from "@/app/(dashboard)/encaissements-clients/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: CreateCustomerReceiptFormState = {};

export function NewCustomerReceiptForm({
  invoices,
}: {
  invoices: Array<{ id: string; number: string; customerName: string; remaining: number }>;
}) {
  const [state, action, pending] = useActionState(createCustomerReceiptAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2"><label htmlFor="invoiceId" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Facture</label><select id="invoiceId" name="invoiceId" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="">Sélectionner une facture</option>{invoices.map((invoice) => <option key={invoice.id} value={invoice.id}>{invoice.number} - {invoice.customerName} ({invoice.remaining} DHs)</option>)}</select><FieldError errors={formState.errors?.invoiceId} /></div>
        <div className="space-y-2"><label htmlFor="amount" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Montant</label><input id="amount" name="amount" type="number" step="0.01" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.amount} /></div>
        <div className="space-y-2"><label htmlFor="method" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Mode</label><select id="method" name="method" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="CASH">Espèces</option><option value="BANK_TRANSFER">Virement</option><option value="MOBILE_MONEY">Mobile money</option><option value="CHEQUE">Chèque</option></select></div>
        <div className="space-y-2"><label htmlFor="date" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Date</label><input id="date" name="date" type="date" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.date} /></div>
      </div>
      <div className="space-y-2"><label htmlFor="notes" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Notes</label><textarea id="notes" name="notes" rows={4} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" /></div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : "Enregistrer l'encaissement"}</Button></div>
    </form>
  );
}
