"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";

const CreateClientSchema = z.object({
  name: z.string().min(2, "Le nom client doit contenir au moins 2 caractères.").trim(),
  phone: z.string().min(6, "Le téléphone est requis.").trim(),
  email: z.union([z.literal(""), z.email("Email invalide.")]).optional(),
  address: z.string().min(3, "L'adresse est requise.").trim(),
  notes: z.string().optional(),
});

export type CreateClientFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export type ClientFormState = CreateClientFormState;

export async function createClientAction(
  _state: ClientFormState | undefined,
  formData: FormData,
): Promise<ClientFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateClientSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Corrigez les champs du formulaire.",
    };
  }

  if (!(await canQueryDatabase())) {
    return {
      message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vrais clients.",
    };
  }

  const nextIndex = (await db.customer.count()) + 1;
  const code = `CLI-${String(nextIndex).padStart(3, "0")}`;

  const customer = await db.customer.create({
    data: {
      code,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      address: parsed.data.address,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/clients");
  revalidatePath(`/clients/${customer.id}`);
  redirect(`/clients/${customer.id}`);
}

export async function updateClientAction(
  customerId: string,
  _state: ClientFormState | undefined,
  formData: FormData,
): Promise<ClientFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateClientSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      errors: parsed.error.flatten().fieldErrors,
      message: "Corrigez les champs du formulaire.",
    };
  }

  if (!(await canQueryDatabase())) {
    return {
      message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vrais clients.",
    };
  }

  const customer = await db.customer.update({
    where: { id: customerId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      address: parsed.data.address,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/clients");
  revalidatePath(`/clients/${customer.id}`);
  redirect(`/clients/${customer.id}`);
}
