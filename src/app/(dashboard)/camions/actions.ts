"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";

const CreateVehicleSchema = z.object({
  customerId: z.string().min(1, "Le client est requis."),
  plateNumber: z.string().min(4, "L'immatriculation est requise.").trim(),
  brand: z.string().min(2, "La marque est requise.").trim(),
  model: z.string().min(2, "Le modèle est requis.").trim(),
  year: z.union([z.literal(""), z.coerce.number().int().min(1980).max(2100)]),
  vin: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateVehicleFormState = { message?: string; errors?: Record<string, string[]> };

export type VehicleFormState = CreateVehicleFormState;

export async function createVehicleAction(
  _state: VehicleFormState | undefined,
  formData: FormData,
): Promise<VehicleFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateVehicleSchema.safeParse({
    customerId: formData.get("customerId"),
    plateNumber: formData.get("plateNumber"),
    brand: formData.get("brand"),
    model: formData.get("model"),
    year: formData.get("year"),
    vin: formData.get("vin"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du formulaire." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vrais camions." };
  }

  const vehicle = await db.vehicle.create({
    data: {
      customerId: parsed.data.customerId,
      plateNumber: parsed.data.plateNumber,
      brand: parsed.data.brand,
      model: parsed.data.model,
      year: parsed.data.year === "" ? null : parsed.data.year,
      vin: parsed.data.vin || null,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/camions");
  revalidatePath(`/camions/${vehicle.id}`);
  redirect(`/camions/${vehicle.id}`);
}

export async function updateVehicleAction(
  vehicleId: string,
  _state: VehicleFormState | undefined,
  formData: FormData,
): Promise<VehicleFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateVehicleSchema.safeParse({
    customerId: formData.get("customerId"),
    plateNumber: formData.get("plateNumber"),
    brand: formData.get("brand"),
    model: formData.get("model"),
    year: formData.get("year"),
    vin: formData.get("vin"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du formulaire." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vrais camions." };
  }

  const vehicle = await db.vehicle.update({
    where: { id: vehicleId },
    data: {
      customerId: parsed.data.customerId,
      plateNumber: parsed.data.plateNumber,
      brand: parsed.data.brand,
      model: parsed.data.model,
      year: parsed.data.year === "" ? null : parsed.data.year,
      vin: parsed.data.vin || null,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/camions");
  revalidatePath(`/camions/${vehicle.id}`);
  redirect(`/camions/${vehicle.id}`);
}
