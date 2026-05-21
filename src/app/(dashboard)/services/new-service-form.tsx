"use client";

import { useActionState } from "react";

import type { ServiceFormState } from "@/app/(dashboard)/services/actions";
import { createServiceAction } from "@/app/(dashboard)/services/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: ServiceFormState = {};

export type ServiceFormDefaults = {
  code: string;
  name: string;
  defaultPrice: string;
  description: string;
};

export function NewServiceForm({
  action,
  submitLabel = "Créer le service",
  defaults,
}: {
  action?: (state: ServiceFormState | undefined, formData: FormData) => Promise<ServiceFormState | undefined>;
  submitLabel?: string;
  defaults?: ServiceFormDefaults;
}) {
  const formAction = action ?? createServiceAction;
  const [state, boundAction, pending] = useActionState(formAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={boundAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="code">Code</label><input id="code" name="code" defaultValue={defaults?.code ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.code} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="name">Service</label><input id="name" name="name" defaultValue={defaults?.name ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.name} /></div>
        <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="defaultPrice">Montant fixe</label><input id="defaultPrice" name="defaultPrice" type="number" step="0.01" defaultValue={defaults?.defaultPrice ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.defaultPrice} /></div>
      </div>
      <div className="space-y-2"><label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="description">Description</label><textarea id="description" name="description" rows={5} defaultValue={defaults?.description ?? ""} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.description} /></div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : submitLabel}</Button></div>
    </form>
  );
}
