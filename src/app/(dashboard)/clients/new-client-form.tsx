"use client";

import { useActionState } from "react";

import type { ClientFormState } from "@/app/(dashboard)/clients/actions";
import { createClientAction } from "@/app/(dashboard)/clients/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: ClientFormState = {};

export type ClientFormDefaults = {
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
};

export function NewClientForm({
  action,
  submitLabel = "Créer le client",
  defaults,
}: {
  action?: (state: ClientFormState | undefined, formData: FormData) => Promise<ClientFormState | undefined>;
  submitLabel?: string;
  defaults?: ClientFormDefaults;
}) {
  const formAction = action ?? createClientAction;
  const [state, boundAction, pending] = useActionState(formAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={boundAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="name">
            Raison sociale
          </label>
          <input id="name" name="name" defaultValue={defaults?.name ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.name} />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="phone">
            Téléphone
          </label>
          <input id="phone" name="phone" defaultValue={defaults?.phone ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.phone} />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" defaultValue={defaults?.email ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.email} />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="address">
            Adresse
          </label>
          <input id="address" name="address" defaultValue={defaults?.address ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          <FieldError errors={formState.errors?.address} />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="notes">
          Note interne
        </label>
        <textarea id="notes" name="notes" rows={5} defaultValue={defaults?.notes ?? ""} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" />
      </div>

      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}

      <div className="flex gap-3">
          <Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : submitLabel}</Button>
        </div>
    </form>
  );
}
