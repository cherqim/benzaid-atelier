"use client";

import { useActionState } from "react";

import type { VehicleFormState } from "@/app/(dashboard)/camions/actions";
import { createVehicleAction } from "@/app/(dashboard)/camions/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: VehicleFormState = {};

export type VehicleFormDefaults = {
  customerId: string;
  plateNumber: string;
  brand: string;
  model: string;
  year: string;
  vin: string;
  notes: string;
};

export function NewVehicleForm({
  customers,
  action,
  submitLabel = "Créer le camion",
  defaults,
}: {
  customers: Array<{ id: string; name: string; code: string }>;
  action?: (state: VehicleFormState | undefined, formData: FormData) => Promise<VehicleFormState | undefined>;
  submitLabel?: string;
  defaults?: VehicleFormDefaults;
}) {
  const formAction = action ?? createVehicleAction;
  const [state, boundAction, pending] = useActionState(formAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={boundAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="customerId">Client</label>
          <select id="customerId" name="customerId" defaultValue={defaults?.customerId ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]">
            <option value="">Sélectionner un client</option>
            {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.code} - {customer.name}</option>)}
          </select>
          <FieldError errors={formState.errors?.customerId} />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="plateNumber">Immatriculation</label>
          <input id="plateNumber" name="plateNumber" defaultValue={defaults?.plateNumber ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.plateNumber} />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="brand">Marque</label>
          <input id="brand" name="brand" defaultValue={defaults?.brand ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.brand} />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="model">Modèle</label>
          <input id="model" name="model" defaultValue={defaults?.model ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.model} />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="year">Année</label>
          <input id="year" name="year" type="number" defaultValue={defaults?.year ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.year} />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="vin">VIN / Châssis</label>
          <input id="vin" name="vin" defaultValue={defaults?.vin ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="notes">Note interne</label>
        <textarea id="notes" name="notes" rows={5} defaultValue={defaults?.notes ?? ""} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" />
      </div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : submitLabel}</Button></div>
    </form>
  );
}
