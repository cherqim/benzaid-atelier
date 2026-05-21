"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";

const CreateSupplierSchema = z.object({
  name: z.string().min(2, "Le nom fournisseur doit contenir au moins 2 caractères.").trim(),
  phone: z.string().min(6, "Le téléphone est requis.").trim(),
  email: z.union([z.literal(""), z.email("Email invalide.")]).optional(),
  address: z.string().min(3, "L'adresse est requise.").trim(),
  notes: z.string().optional(),
});

export type CreateSupplierFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export type SupplierFormState = CreateSupplierFormState;

export async function createSupplierAction(
  _state: SupplierFormState | undefined,
  formData: FormData,
): Promise<SupplierFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateSupplierSchema.safeParse({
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
      message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vrais fournisseurs.",
    };
  }

  const nextIndex = (await db.supplier.count()) + 1;
  const code = `FRN-${String(nextIndex).padStart(3, "0")}`;

  const supplier = await db.supplier.create({
    data: {
      code,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      address: parsed.data.address,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/fournisseurs");
  revalidatePath(`/fournisseurs/${supplier.id}`);
  redirect(`/fournisseurs/${supplier.id}`);
}

export async function updateSupplierAction(
  supplierId: string,
  _state: SupplierFormState | undefined,
  formData: FormData,
): Promise<SupplierFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateSupplierSchema.safeParse({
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
      message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vrais fournisseurs.",
    };
  }

  const supplier = await db.supplier.update({
    where: { id: supplierId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      address: parsed.data.address,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/fournisseurs");
  revalidatePath(`/fournisseurs/${supplier.id}`);
  redirect(`/fournisseurs/${supplier.id}`);
}
