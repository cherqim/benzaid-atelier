"use server";

import { StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";

const CreateProductSchema = z.object({
  sku: z.string().min(3, "La référence est requise.").trim(),
  name: z.string().min(2, "Le nom pièce est requis.").trim(),
  unit: z.string().min(1, "L'unité est requise.").trim(),
  purchasePrice: z.coerce.number().nonnegative("Le prix achat doit être positif."),
  salePrice: z.coerce.number().nonnegative("Le prix vente doit être positif."),
  minimumStock: z.coerce.number().nonnegative("Le stock minimum doit être positif."),
});

export type CreateProductFormState = { message?: string; errors?: Record<string, string[]> };

export type ProductFormState = CreateProductFormState;

const AdjustStockSchema = z.object({
  quantity: z.coerce.number().positive("La quantité doit être positive."),
  direction: z.enum(["IN", "OUT"]),
  notes: z.string().min(3, "La justification est requise.").trim(),
});

export type AdjustStockFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createProductAction(
  _state: ProductFormState | undefined,
  formData: FormData,
): Promise<ProductFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateProductSchema.safeParse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    unit: formData.get("unit"),
    purchasePrice: formData.get("purchasePrice"),
    salePrice: formData.get("salePrice"),
    minimumStock: formData.get("minimumStock"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du formulaire." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vraies pièces." };
  }

  const product = await db.product.create({
    data: {
      sku: parsed.data.sku,
      name: parsed.data.name,
      unit: parsed.data.unit,
      purchasePrice: parsed.data.purchasePrice,
      salePrice: parsed.data.salePrice,
      minimumStock: parsed.data.minimumStock,
    },
  });

  revalidatePath("/pieces");
  revalidatePath(`/pieces/${product.id}`);
  redirect(`/pieces/${product.id}`);
}

export async function updateProductAction(
  productId: string,
  _state: ProductFormState | undefined,
  formData: FormData,
): Promise<ProductFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateProductSchema.safeParse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    unit: formData.get("unit"),
    purchasePrice: formData.get("purchasePrice"),
    salePrice: formData.get("salePrice"),
    minimumStock: formData.get("minimumStock"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du formulaire." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vraies pièces." };
  }

  const product = await db.product.update({
    where: { id: productId },
    data: {
      sku: parsed.data.sku,
      name: parsed.data.name,
      unit: parsed.data.unit,
      purchasePrice: parsed.data.purchasePrice,
      salePrice: parsed.data.salePrice,
      minimumStock: parsed.data.minimumStock,
    },
  });

  revalidatePath("/pieces");
  revalidatePath(`/pieces/${product.id}`);
  redirect(`/pieces/${product.id}`);
}

export async function adjustStockAction(
  productId: string,
  _state: AdjustStockFormState | undefined,
  formData: FormData,
): Promise<AdjustStockFormState | undefined> {
  await requireWorkshopSession();

  const parsed = AdjustStockSchema.safeParse({
    quantity: formData.get("quantity"),
    direction: formData.get("direction"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs de l'ajustement stock." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour ajuster le stock." };
  }

  const product = await db.product.findUnique({ where: { id: productId }, include: { stockMovements: true } });
  if (!product) {
    return { message: "Pièce introuvable." };
  }

  const currentStock = product.stockMovements.reduce((sum, movement) => sum + Number(movement.quantity), 0);
  const signedQuantity = parsed.data.direction === "IN" ? parsed.data.quantity : -parsed.data.quantity;

  if (parsed.data.direction === "OUT" && currentStock < parsed.data.quantity) {
    return { message: "Le stock actuel est insuffisant pour une sortie de cette quantité." };
  }

  await db.stockMovement.create({
    data: {
      productId: product.id,
      movementType: parsed.data.direction === "IN" ? StockMovementType.ADJUSTMENT_IN : StockMovementType.ADJUSTMENT_OUT,
      quantity: signedQuantity,
      unitCost: product.purchasePrice,
      referenceType: "STOCK_ADJUSTMENT",
      referenceId: product.id,
      notes: parsed.data.notes,
    },
  });

  revalidatePath("/pieces");
  revalidatePath(`/pieces/${product.id}`);
  revalidatePath("/stock");
  revalidatePath("/dashboard");
  redirect(`/pieces/${product.id}`);
}
