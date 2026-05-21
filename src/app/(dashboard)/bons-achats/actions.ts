"use server";

import { PurchaseOrderStatus, SequenceType, StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";
import { nextDocumentNumber } from "@/lib/numbering";
import { withNotice } from "@/lib/notice";

function revalidatePurchasePaths(purchaseOrderId: string) {
  revalidatePath("/bons-achats");
  revalidatePath(`/bons-achats/${purchaseOrderId}`);
  revalidatePath("/stock");
  revalidatePath("/dashboard");
  revalidatePath("/paiements-fournisseurs");
}

const PurchaseLineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().nonnegative(),
});

const CreatePurchaseOrderSchema = z.object({
  supplierId: z.string().min(1, "Le fournisseur est requis."),
  orderDate: z.string().min(1, "La date est requise."),
  status: z.nativeEnum(PurchaseOrderStatus),
  notes: z.string().optional(),
  lines: z.array(PurchaseLineSchema).min(1, "Ajoutez au moins une ligne produit."),
});

export type CreatePurchaseOrderFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export type PurchaseOrderFormState = CreatePurchaseOrderFormState;

export async function createPurchaseOrderAction(
  _state: PurchaseOrderFormState | undefined,
  formData: FormData,
): Promise<PurchaseOrderFormState | undefined> {
  await requireWorkshopSession();

  const rawLines = formData
    .getAll("productId")
    .map((value, index) => ({
      productId: String(value || "").trim(),
      quantity: formData.getAll("quantity")[index],
      unitPrice: formData.getAll("unitPrice")[index],
    }))
    .filter((line) => line.productId);

  const parsed = CreatePurchaseOrderSchema.safeParse({
    supplierId: formData.get("supplierId"),
    orderDate: formData.get("orderDate"),
    status: formData.get("status"),
    notes: formData.get("notes"),
    lines: rawLines,
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du bon d'achat." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vrais bons d'achat." };
  }

  const purchase = await db.$transaction(async (tx) => {
    const number = await nextDocumentNumber(tx, SequenceType.PURCHASE_ORDER);
    const lines = await Promise.all(
      parsed.data.lines.map(async (line) => {
        const product = await tx.product.findUnique({ where: { id: line.productId } });
        if (!product) throw new Error("Produit introuvable.");
        return {
          product,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.quantity * line.unitPrice,
        };
      }),
    );

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

    const purchaseOrder = await tx.purchaseOrder.create({
      data: {
        number,
        supplierId: parsed.data.supplierId,
        status: parsed.data.status,
        orderDate: new Date(parsed.data.orderDate),
        receivedDate: parsed.data.status === PurchaseOrderStatus.RECEIVED ? new Date(parsed.data.orderDate) : null,
        subtotal,
        total: subtotal,
        notes: parsed.data.notes || null,
        lines: {
          create: lines.map((line) => ({
            productId: line.product.id,
            description: line.product.name,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
          })),
        },
      },
    });

    if (parsed.data.status === PurchaseOrderStatus.RECEIVED) {
      await Promise.all(
        lines.map((line) =>
          tx.stockMovement.create({
            data: {
              productId: line.product.id,
              movementType: StockMovementType.PURCHASE_IN,
              quantity: line.quantity,
              unitCost: line.unitPrice,
              referenceType: "PURCHASE_ORDER",
              referenceId: purchaseOrder.id,
              notes: `Réception ${purchaseOrder.number}`,
            },
          }),
        ),
      );
    }

    return purchaseOrder;
  });

  revalidatePath("/bons-achats");
  revalidatePath(`/bons-achats/${purchase.id}`);
  redirect(withNotice(`/bons-achats/${purchase.id}`, `Bon d'achat ${purchase.number} créé.`));
}

export async function updatePurchaseOrderAction(
  purchaseOrderId: string,
  _state: PurchaseOrderFormState | undefined,
  formData: FormData,
): Promise<PurchaseOrderFormState | undefined> {
  await requireWorkshopSession();

  const rawLines = formData
    .getAll("productId")
    .map((value, index) => ({
      productId: String(value || "").trim(),
      quantity: formData.getAll("quantity")[index],
      unitPrice: formData.getAll("unitPrice")[index],
    }))
    .filter((line) => line.productId);

  const parsed = CreatePurchaseOrderSchema.safeParse({
    supplierId: formData.get("supplierId"),
    orderDate: formData.get("orderDate"),
    status: PurchaseOrderStatus.DRAFT,
    notes: formData.get("notes"),
    lines: rawLines,
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du bon d'achat." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vrais bons d'achat." };
  }

  const updated = await db.$transaction(async (tx) => {
    const current = await tx.purchaseOrder.findUnique({
      where: { id: purchaseOrderId },
      include: { supplierPayments: true },
    });

    if (!current) {
      throw new Error("Bon d'achat introuvable.");
    }

    const hasStockMovements = await tx.stockMovement.count({
      where: { referenceType: "PURCHASE_ORDER", referenceId: current.id },
    });

    if (current.status !== PurchaseOrderStatus.DRAFT || current.supplierPayments.length > 0 || hasStockMovements > 0) {
      return null;
    }

    const lines = await Promise.all(
      parsed.data.lines.map(async (line) => {
        const product = await tx.product.findUnique({ where: { id: line.productId } });
        if (!product) throw new Error("Produit introuvable.");
        return {
          product,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.quantity * line.unitPrice,
        };
      }),
    );

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

    await tx.purchaseOrderLine.deleteMany({ where: { purchaseOrderId: current.id } });

    return tx.purchaseOrder.update({
      where: { id: current.id },
      data: {
        supplierId: parsed.data.supplierId,
        orderDate: new Date(parsed.data.orderDate),
        subtotal,
        total: subtotal,
        notes: parsed.data.notes || null,
        lines: {
          create: lines.map((line) => ({
            productId: line.product.id,
            description: line.product.name,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
          })),
        },
      },
    });
  });

  if (!updated) {
    return { message: "Ce bon d'achat ne peut plus être modifié car il a déjà avancé dans le workflow atelier." };
  }

  revalidatePurchasePaths(updated.id);
  redirect(withNotice(`/bons-achats/${updated.id}`, `Bon d'achat ${updated.number} mis à jour.`));
}

export async function validatePurchaseOrderAction(purchaseOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  await db.purchaseOrder.updateMany({
    where: {
      id: purchaseOrderId,
      status: PurchaseOrderStatus.DRAFT,
    },
    data: {
      status: PurchaseOrderStatus.VALIDATED,
    },
  });

  revalidatePurchasePaths(purchaseOrderId);
  redirect(withNotice(`/bons-achats/${purchaseOrderId}`, "Bon d'achat validé."));
}

export async function receivePurchaseOrderAction(purchaseOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  const result = await db.$transaction(async (tx) => {
    const purchaseOrder = await tx.purchaseOrder.findUnique({
      where: { id: purchaseOrderId },
      include: { lines: true },
    });

    if (!purchaseOrder) {
      return { blocked: true, message: "Bon d'achat introuvable." } as const;
    }

    if (purchaseOrder.status === PurchaseOrderStatus.RECEIVED || purchaseOrder.status === PurchaseOrderStatus.CANCELLED) {
      return { blocked: true, message: "Ce bon d'achat ne peut pas être réceptionné." } as const;
    }

    const existingMovements = await tx.stockMovement.count({
      where: {
        referenceType: "PURCHASE_ORDER",
        referenceId: purchaseOrder.id,
      },
    });

    await tx.purchaseOrder.update({
      where: { id: purchaseOrder.id },
      data: {
        status: PurchaseOrderStatus.RECEIVED,
        receivedDate: new Date(),
      },
    });

    if (existingMovements === 0) {
      await Promise.all(
        purchaseOrder.lines.map((line) =>
          tx.stockMovement.create({
            data: {
              productId: line.productId,
              movementType: StockMovementType.PURCHASE_IN,
              quantity: line.quantity,
              unitCost: line.unitPrice,
              referenceType: "PURCHASE_ORDER",
              referenceId: purchaseOrder.id,
              notes: `Réception ${purchaseOrder.number}`,
            },
          }),
        ),
      );
    }
    return { blocked: false } as const;
  });

  revalidatePurchasePaths(purchaseOrderId);
  if ("blocked" in result && result.blocked) {
    redirect(withNotice(`/bons-achats/${purchaseOrderId}`, result.message, "error"));
  }
  redirect(withNotice(`/bons-achats/${purchaseOrderId}`, "Réception enregistrée et stock mis à jour."));
}

export async function cancelPurchaseOrderAction(purchaseOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  const result = await db.$transaction(async (tx) => {
    const purchaseOrder = await tx.purchaseOrder.findUnique({
      where: { id: purchaseOrderId },
      include: { supplierPayments: true },
    });

    if (!purchaseOrder) {
      return { blocked: true, message: "Bon d'achat introuvable." } as const;
    }

    const hasStockMovements = await tx.stockMovement.count({
      where: {
        referenceType: "PURCHASE_ORDER",
        referenceId: purchaseOrder.id,
      },
    });

    const hasPayments = purchaseOrder.supplierPayments.length > 0;

    if (hasStockMovements > 0 || hasPayments) {
      return { blocked: true, message: "Impossible d'annuler un bon avec paiements ou mouvements de stock." } as const;
    }

    await tx.purchaseOrder.updateMany({
      where: {
        id: purchaseOrder.id,
        status: {
          in: [PurchaseOrderStatus.DRAFT, PurchaseOrderStatus.VALIDATED],
        },
      },
      data: {
        status: PurchaseOrderStatus.CANCELLED,
      },
    });
    return { blocked: false } as const;
  });

  revalidatePurchasePaths(purchaseOrderId);
  if ("blocked" in result && result.blocked) {
    redirect(withNotice(`/bons-achats/${purchaseOrderId}`, result.message, "error"));
  }
  redirect(withNotice(`/bons-achats/${purchaseOrderId}`, "Bon d'achat annulé."));
}
