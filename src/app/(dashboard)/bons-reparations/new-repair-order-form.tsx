"use client";

import { useActionState } from "react";

import type { RepairOrderFormState } from "@/app/(dashboard)/bons-reparations/actions";
import { createRepairOrderAction } from "@/app/(dashboard)/bons-reparations/actions";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/form-error";

const initialState: RepairOrderFormState = {};

type RepairProductLineInput = { productId: string; quantity: string; unitPrice: string };
type RepairServiceLineInput = { serviceId: string; unitPrice: string };

export type RepairOrderFormDefaults = {
  customerId: string;
  vehicleId: string;
  openedAt: string;
  status: string;
  notes: string;
  productLines: RepairProductLineInput[];
  serviceLines: RepairServiceLineInput[];
};

export function NewRepairOrderForm({
  customers,
  vehicles,
  products,
  services,
  action,
  submitLabel = "Créer le bon de réparation",
  defaults,
  lockStatus = false,
}: {
  customers: Array<{ id: string; name: string; code: string }>;
  vehicles: Array<{ id: string; plateNumber: string; customerName: string }>;
  products: Array<{ id: string; name: string; sku: string; salePrice: number }>;
  services: Array<{ id: string; name: string; code: string; defaultPrice: number }>;
  action?: (state: RepairOrderFormState | undefined, formData: FormData) => Promise<RepairOrderFormState | undefined>;
  submitLabel?: string;
  defaults?: RepairOrderFormDefaults;
  lockStatus?: boolean;
}) {
  const formAction = action ?? createRepairOrderAction;
  const [state, boundAction, pending] = useActionState(formAction, initialState);
  const formState = state ?? initialState;
  const productDefaults = defaults?.productLines.length ? defaults.productLines : Array.from({ length: 2 }, () => ({ productId: "", quantity: "", unitPrice: "" }));
  const serviceDefaults = defaults?.serviceLines.length ? defaults.serviceLines : Array.from({ length: 2 }, () => ({ serviceId: "", unitPrice: "" }));

  return (
    <form action={boundAction} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2"><label htmlFor="customerId" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Client</label><select id="customerId" name="customerId" defaultValue={defaults?.customerId ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="">Sélectionner un client</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.code} - {customer.name}</option>)}</select><FieldError errors={formState.errors?.customerId} /></div>
        <div className="space-y-2"><label htmlFor="vehicleId" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Camion</label><select id="vehicleId" name="vehicleId" defaultValue={defaults?.vehicleId ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="">Sélectionner un camion</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.plateNumber} - {vehicle.customerName}</option>)}</select><FieldError errors={formState.errors?.vehicleId} /></div>
        <div className="space-y-2"><label htmlFor="openedAt" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Date d&apos;ouverture</label><input id="openedAt" name="openedAt" type="date" defaultValue={defaults?.openedAt ?? ""} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" /><FieldError errors={formState.errors?.openedAt} /></div>
        <div className="space-y-2"><label htmlFor="status" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Statut initial</label><select id="status" name="status" defaultValue={defaults?.status ?? "DRAFT"} disabled={lockStatus} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)] disabled:bg-[var(--color-surface-low)] disabled:text-[var(--color-foreground-muted)]"><option value="DRAFT">Brouillon</option><option value="IN_PROGRESS">En cours</option><option value="COMPLETED">Terminé</option><option value="INVOICED">Facturé</option></select>{lockStatus ? <input type="hidden" name="status" value={defaults?.status ?? "DRAFT"} /> : null}</div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-semibold text-[var(--color-foreground)]">Lignes pièces</p>
        {productDefaults.map((lineDefault, index) => (
          <div key={index} className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
            <select name="productId" defaultValue={lineDefault.productId} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="">Sélectionner une pièce</option>{products.map((product) => <option key={product.id} value={product.id}>{product.sku} - {product.name}</option>)}</select>
            <input name="productQuantity" type="number" step="0.01" defaultValue={lineDefault.quantity} placeholder="Quantité" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
            <input name="productUnitPrice" type="number" step="0.01" defaultValue={lineDefault.unitPrice} placeholder="Prix vente" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <p className="text-sm font-semibold text-[var(--color-foreground)]">Lignes service</p>
        {serviceDefaults.map((lineDefault, index) => (
          <div key={index} className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <select name="serviceId" defaultValue={lineDefault.serviceId} className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]"><option value="">Sélectionner un service</option>{services.map((service) => <option key={service.id} value={service.id}>{service.code} - {service.name}</option>)}</select>
            <input name="serviceUnitPrice" type="number" step="0.01" defaultValue={lineDefault.unitPrice} placeholder="Montant fixe" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" />
          </div>
        ))}
      </div>

      <div className="space-y-2"><label htmlFor="notes" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]">Note atelier</label><textarea id="notes" name="notes" rows={4} defaultValue={defaults?.notes ?? ""} className="w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 py-3 outline-none focus:border-[var(--color-primary)]" /></div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <div className="flex gap-3"><Button type="submit" disabled={pending}>{pending ? "Enregistrement..." : submitLabel}</Button></div>
    </form>
  );
}
