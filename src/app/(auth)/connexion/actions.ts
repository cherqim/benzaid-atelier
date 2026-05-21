"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { authenticateUser, clearSession, createSession } from "@/lib/auth/session";

const LoginSchema = z.object({
  email: z.email("Email invalide.").trim(),
  password: z.string().min(1, "Le mot de passe est requis."),
});

export type LoginFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function loginAction(
  _state: LoginFormState | undefined,
  formData: FormData,
): Promise<LoginFormState | undefined> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Corrigez les champs de connexion.",
    };
  }

  const user = await authenticateUser(parsed.data.email, parsed.data.password);

  if (!user) {
    return { message: "Identifiants invalides." };
  }

  await createSession(user);
  redirect("/dashboard");
}

export async function logoutAction() {
  await clearSession();
  redirect("/connexion");
}
