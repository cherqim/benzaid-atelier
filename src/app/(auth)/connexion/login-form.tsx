"use client";

import { useActionState } from "react";

import type { LoginFormState } from "@/app/(auth)/connexion/actions";
import { loginAction } from "@/app/(auth)/connexion/actions";
import { FieldError } from "@/components/ui/form-error";

const initialState: LoginFormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const formState = state ?? initialState;

  return (
    <form action={action} className="mt-8 space-y-5">
      <div className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" placeholder="owner@atelier.local" />
        <FieldError errors={formState.errors?.email} />
      </div>
      <div className="space-y-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-foreground-muted)]" htmlFor="password">
          Mot de passe
        </label>
        <input id="password" name="password" type="password" className="h-11 w-full rounded-[4px] border border-[var(--color-outline-soft)] px-3 outline-none focus:border-[var(--color-primary)]" placeholder="••••••••" />
        <FieldError errors={formState.errors?.password} />
      </div>
      {formState.message ? <p className="text-sm text-[var(--color-foreground-muted)]">{formState.message}</p> : null}
      <button type="submit" className="h-11 w-full rounded-[4px] bg-[var(--color-primary)] text-sm font-semibold text-white" disabled={pending}>
        {pending ? "Connexion..." : "Ouvrir la session"}
      </button>
    </form>
  );
}
