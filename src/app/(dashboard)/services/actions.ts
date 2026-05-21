"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";

const CreateServiceSchema = z.object({
  code: z.string().min(3, "Le code service est requis.").trim(),
  name: z.string().min(2, "Le nom service est requis.").trim(),
  defaultPrice: z.coerce.number().nonnegative("Le montant doit être positif."),
  description: z.string().min(3, "La description est requise.").trim(),
});

export type CreateServiceFormState = { message?: string; errors?: Record<string, string[]> };

export type ServiceFormState = CreateServiceFormState;

export async function createServiceAction(
  _state: ServiceFormState | undefined,
  formData: FormData,
): Promise<ServiceFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateServiceSchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    defaultPrice: formData.get("defaultPrice"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du formulaire." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vrais services." };
  }

  const service = await db.service.create({
    data: {
      code: parsed.data.code,
      name: parsed.data.name,
      defaultPrice: parsed.data.defaultPrice,
    },
  });

  revalidatePath("/services");
  redirect(`/services#${service.id}`);
}

export async function updateServiceAction(
  serviceId: string,
  _state: ServiceFormState | undefined,
  formData: FormData,
): Promise<ServiceFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateServiceSchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    defaultPrice: formData.get("defaultPrice"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du formulaire." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vrais services." };
  }

  const service = await db.service.update({
    where: { id: serviceId },
    data: {
      code: parsed.data.code,
      name: parsed.data.name,
      defaultPrice: parsed.data.defaultPrice,
    },
  });

  revalidatePath("/services");
  redirect(`/services#${service.id}`);
}
