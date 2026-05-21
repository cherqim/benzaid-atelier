"use server";

import { InvoiceStatus, LineType, RepairOrderStatus, SequenceType, StockMovementType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";
import { nextDocumentNumber } from "@/lib/numbering";
import { withNotice } from "@/lib/notice";

function revalidateRepairPaths(repairOrderId: string, invoiceId?: string | null) {
  revalidatePath("/bons-reparations");
  revalidatePath(`/bons-reparations/${repairOrderId}`);
  revalidatePath("/factures");
  revalidatePath("/stock");
  revalidatePath("/dashboard");
  if (invoiceId) {
    revalidatePath(`/factures/${invoiceId}`);
  }
}

const ProductLineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().positive(),
  unitPrice: z.coerce.number().nonnegative(),
});

const ServiceLineSchema = z.object({
  serviceId: z.string().min(1),
  unitPrice: z.coerce.number().nonnegative(),
});

const CreateRepairOrderSchema = z.object({
  customerId: z.string().min(1, "Le client est requis."),
  vehicleId: z.string().min(1, "Le camion est requis."),
  status: z.nativeEnum(RepairOrderStatus),
  openedAt: z.string().min(1, "La date est requise."),
  notes: z.string().optional(),
  productLines: z.array(ProductLineSchema),
  serviceLines: z.array(ServiceLineSchema),
});

export type CreateRepairOrderFormState = { message?: string; errors?: Record<string, string[]> };

export type RepairOrderFormState = CreateRepairOrderFormState;

export async function createRepairOrderAction(
  _state: RepairOrderFormState | undefined,
  formData: FormData,
): Promise<RepairOrderFormState | undefined> {
  await requireWorkshopSession();

  const productLines = formData.getAll("productId").map((value, index) => ({
    productId: String(value || "").trim(),
    quantity: formData.getAll("productQuantity")[index],
    unitPrice: formData.getAll("productUnitPrice")[index],
  })).filter((line) => line.productId);

  const serviceLines = formData.getAll("serviceId").map((value, index) => ({
    serviceId: String(value || "").trim(),
    unitPrice: formData.getAll("serviceUnitPrice")[index],
  })).filter((line) => line.serviceId);

  const parsed = CreateRepairOrderSchema.safeParse({
    customerId: formData.get("customerId"),
    vehicleId: formData.get("vehicleId"),
    status: formData.get("status"),
    openedAt: formData.get("openedAt"),
    notes: formData.get("notes"),
    productLines,
    serviceLines,
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du bon de réparation." };
  }

  if (!parsed.data.productLines.length && !parsed.data.serviceLines.length) {
    return { message: "Ajoutez au moins une ligne pièce ou service." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour créer de vrais bons de réparation." };
  }

  const repair = await db.$transaction(async (tx) => {
    const number = await nextDocumentNumber(tx, SequenceType.REPAIR_ORDER);
    const productData = await Promise.all(parsed.data.productLines.map(async (line) => {
      const product = await tx.product.findUnique({ where: { id: line.productId } });
      if (!product) throw new Error("Produit introuvable.");
      return { product, quantity: line.quantity, unitPrice: line.unitPrice, lineTotal: line.quantity * line.unitPrice };
    }));

    const serviceData = await Promise.all(parsed.data.serviceLines.map(async (line) => {
      const service = await tx.service.findUnique({ where: { id: line.serviceId } });
      if (!service) throw new Error("Service introuvable.");
      return { service, unitPrice: line.unitPrice, lineTotal: line.unitPrice };
    }));

    const partsTotal = productData.reduce((sum, line) => sum + line.lineTotal, 0);
    const serviceTotal = serviceData.reduce((sum, line) => sum + line.lineTotal, 0);

    const repairOrder = await tx.repairOrder.create({
      data: {
        number,
        customerId: parsed.data.customerId,
        vehicleId: parsed.data.vehicleId,
        status: parsed.data.status,
        openedAt: new Date(parsed.data.openedAt),
        completedAt: parsed.data.status === RepairOrderStatus.COMPLETED || parsed.data.status === RepairOrderStatus.INVOICED ? new Date(parsed.data.openedAt) : null,
        notes: parsed.data.notes || null,
        partsTotal,
        serviceTotal,
        total: partsTotal + serviceTotal,
        lines: {
          create: [
            ...productData.map((line) => ({
              lineType: LineType.PRODUCT,
              productId: line.product.id,
              description: line.product.name,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              lineTotal: line.lineTotal,
            })),
            ...serviceData.map((line) => ({
              lineType: LineType.SERVICE,
              serviceId: line.service.id,
              description: line.service.name,
              quantity: 1,
              unitPrice: line.unitPrice,
              lineTotal: line.lineTotal,
            })),
          ],
        },
      },
    });

    if (parsed.data.status === RepairOrderStatus.COMPLETED || parsed.data.status === RepairOrderStatus.INVOICED) {
      await Promise.all(productData.map((line) => tx.stockMovement.create({
        data: {
          productId: line.product.id,
          movementType: StockMovementType.REPAIR_OUT,
          quantity: -line.quantity,
          unitCost: line.unitPrice,
          referenceType: "REPAIR_ORDER",
          referenceId: repairOrder.id,
          notes: `Consommation ${repairOrder.number}`,
        },
      })));
    }

    if (parsed.data.status === RepairOrderStatus.INVOICED) {
      const invoiceNumber = await nextDocumentNumber(tx, SequenceType.INVOICE);
      await tx.invoice.create({
        data: {
          number: invoiceNumber,
          repairOrderId: repairOrder.id,
          customerId: repairOrder.customerId,
          status: InvoiceStatus.ISSUED,
          issueDate: new Date(parsed.data.openedAt),
          dueDate: new Date(new Date(parsed.data.openedAt).getTime() + 7 * 24 * 60 * 60 * 1000),
          subtotal: repairOrder.total,
          total: repairOrder.total,
          lines: {
            create: [
              ...productData.map((line) => ({ lineType: LineType.PRODUCT, description: line.product.name, quantity: line.quantity, unitPrice: line.unitPrice, lineTotal: line.lineTotal })),
              ...serviceData.map((line) => ({ lineType: LineType.SERVICE, description: line.service.name, quantity: 1, unitPrice: line.unitPrice, lineTotal: line.lineTotal })),
            ],
          },
        },
      });
    }

    return repairOrder;
  });

  revalidatePath("/bons-reparations");
  revalidatePath(`/bons-reparations/${repair.id}`);
  revalidatePath("/factures");
  redirect(withNotice(`/bons-reparations/${repair.id}`, `Bon de réparation ${repair.number} créé.`));
}

export async function updateRepairOrderAction(
  repairOrderId: string,
  _state: RepairOrderFormState | undefined,
  formData: FormData,
): Promise<RepairOrderFormState | undefined> {
  await requireWorkshopSession();

  const productLines = formData.getAll("productId").map((value, index) => ({
    productId: String(value || "").trim(),
    quantity: formData.getAll("productQuantity")[index],
    unitPrice: formData.getAll("productUnitPrice")[index],
  })).filter((line) => line.productId);

  const serviceLines = formData.getAll("serviceId").map((value, index) => ({
    serviceId: String(value || "").trim(),
    unitPrice: formData.getAll("serviceUnitPrice")[index],
  })).filter((line) => line.serviceId);

  const parsed = CreateRepairOrderSchema.safeParse({
    customerId: formData.get("customerId"),
    vehicleId: formData.get("vehicleId"),
    status: formData.get("status"),
    openedAt: formData.get("openedAt"),
    notes: formData.get("notes"),
    productLines,
    serviceLines,
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du bon de réparation." };
  }

  if (!parsed.data.productLines.length && !parsed.data.serviceLines.length) {
    return { message: "Ajoutez au moins une ligne pièce ou service." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour modifier de vrais bons de réparation." };
  }

  const updated = await db.$transaction(async (tx) => {
    const current = await tx.repairOrder.findUnique({
      where: { id: repairOrderId },
      include: { invoice: true },
    });

    if (!current) {
      throw new Error("Bon de réparation introuvable.");
    }

    const hasStockMovements = await tx.stockMovement.count({
      where: { referenceType: "REPAIR_ORDER", referenceId: current.id },
    });

    const editableStatuses: RepairOrderStatus[] = [RepairOrderStatus.DRAFT, RepairOrderStatus.IN_PROGRESS];
    if (!editableStatuses.includes(current.status) || current.invoice || hasStockMovements > 0) {
      return null;
    }

    const productData = await Promise.all(parsed.data.productLines.map(async (line) => {
      const product = await tx.product.findUnique({ where: { id: line.productId } });
      if (!product) throw new Error("Produit introuvable.");
      return { product, quantity: line.quantity, unitPrice: line.unitPrice, lineTotal: line.quantity * line.unitPrice };
    }));

    const serviceData = await Promise.all(parsed.data.serviceLines.map(async (line) => {
      const service = await tx.service.findUnique({ where: { id: line.serviceId } });
      if (!service) throw new Error("Service introuvable.");
      return { service, unitPrice: line.unitPrice, lineTotal: line.unitPrice };
    }));

    const partsTotal = productData.reduce((sum, line) => sum + line.lineTotal, 0);
    const serviceTotal = serviceData.reduce((sum, line) => sum + line.lineTotal, 0);

    await tx.repairOrderLine.deleteMany({ where: { repairOrderId: current.id } });

    return tx.repairOrder.update({
      where: { id: current.id },
      data: {
        customerId: parsed.data.customerId,
        vehicleId: parsed.data.vehicleId,
        status: current.status,
        openedAt: new Date(parsed.data.openedAt),
        notes: parsed.data.notes || null,
        partsTotal,
        serviceTotal,
        total: partsTotal + serviceTotal,
        lines: {
          create: [
            ...productData.map((line) => ({
              lineType: LineType.PRODUCT,
              productId: line.product.id,
              description: line.product.name,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              lineTotal: line.lineTotal,
            })),
            ...serviceData.map((line) => ({
              lineType: LineType.SERVICE,
              serviceId: line.service.id,
              description: line.service.name,
              quantity: 1,
              unitPrice: line.unitPrice,
              lineTotal: line.lineTotal,
            })),
          ],
        },
      },
    });
  });

  if (!updated) {
    return { message: "Ce bon de réparation ne peut plus être modifié car il a déjà généré des effets atelier." };
  }

  revalidateRepairPaths(updated.id);
  redirect(withNotice(`/bons-reparations/${updated.id}`, `Bon de réparation ${updated.number} mis à jour.`));
}

export async function deriveInvoiceAction(repairOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  const invoiceResult = await db.$transaction(async (tx) => {
    const repair = await tx.repairOrder.findUnique({
      where: { id: repairOrderId },
      include: { lines: true, invoice: true },
    });

    if (!repair) {
      return { invoiceId: null, blocked: true, message: "Bon de réparation introuvable." } as const;
    }

    if (repair.invoice) {
      return { invoiceId: repair.invoice.id, blocked: true, message: "La facture a déjà été générée." } as const;
    }

    if (repair.status === RepairOrderStatus.CANCELLED) {
      return { invoiceId: null, blocked: true, message: "Impossible de facturer un bon annulé." } as const;
    }

    const hasStockMovements = await tx.stockMovement.count({ where: { referenceType: "REPAIR_ORDER", referenceId: repair.id } });

    if (hasStockMovements === 0) {
      await Promise.all(
        repair.lines
          .filter((line) => line.lineType === LineType.PRODUCT && line.productId)
          .map((line) =>
            tx.stockMovement.create({
              data: {
                productId: line.productId!,
                movementType: StockMovementType.REPAIR_OUT,
                quantity: -Number(line.quantity),
                unitCost: line.unitPrice,
                referenceType: "REPAIR_ORDER",
                referenceId: repair.id,
                notes: `Consommation ${repair.number}`,
              },
            }),
          ),
      );
    }

    const invoiceNumber = await nextDocumentNumber(tx, SequenceType.INVOICE);
    const invoice = await tx.invoice.create({
      data: {
        number: invoiceNumber,
        repairOrderId: repair.id,
        customerId: repair.customerId,
        status: InvoiceStatus.ISSUED,
        issueDate: new Date(),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        subtotal: repair.total,
        total: repair.total,
        lines: {
          create: repair.lines.map((line) => ({
            lineType: line.lineType,
            description: line.description,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
          })),
        },
      },
    });

    await tx.repairOrder.update({
      where: { id: repair.id },
      data: { status: RepairOrderStatus.INVOICED, completedAt: repair.completedAt ?? new Date() },
    });

    return { invoiceId: invoice.id, blocked: false } as const;
  });

  revalidateRepairPaths(repairOrderId, invoiceResult.invoiceId);
  if (invoiceResult.blocked) {
    redirect(withNotice(`/bons-reparations/${repairOrderId}`, invoiceResult.message, "error"));
  }
  redirect(withNotice(`/bons-reparations/${repairOrderId}`, "Facture générée avec succès."));
}

export async function startRepairOrderAction(repairOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  await db.repairOrder.updateMany({
    where: {
      id: repairOrderId,
      status: RepairOrderStatus.DRAFT,
    },
    data: {
      status: RepairOrderStatus.IN_PROGRESS,
    },
  });

  revalidateRepairPaths(repairOrderId);
  redirect(withNotice(`/bons-reparations/${repairOrderId}`, "Bon de réparation passé en cours."));
}

export async function completeRepairOrderAction(repairOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  const result = await db.$transaction(async (tx) => {
    const repair = await tx.repairOrder.findUnique({
      where: { id: repairOrderId },
      include: { lines: true, invoice: true },
    });

    if (!repair) {
      return { blocked: true, message: "Bon de réparation introuvable." } as const;
    }

    if (repair.status === RepairOrderStatus.CANCELLED || repair.status === RepairOrderStatus.INVOICED) {
      return { blocked: true, message: "Ce bon ne peut pas être terminé dans son état actuel." } as const;
    }

    const hasStockMovements = await tx.stockMovement.count({
      where: {
        referenceType: "REPAIR_ORDER",
        referenceId: repair.id,
      },
    });

    if (hasStockMovements === 0) {
      await Promise.all(
        repair.lines
          .filter((line) => line.lineType === LineType.PRODUCT && line.productId)
          .map((line) =>
            tx.stockMovement.create({
              data: {
                productId: line.productId!,
                movementType: StockMovementType.REPAIR_OUT,
                quantity: -Number(line.quantity),
                unitCost: line.unitPrice,
                referenceType: "REPAIR_ORDER",
                referenceId: repair.id,
                notes: `Consommation ${repair.number}`,
              },
            }),
          ),
      );
    }

    await tx.repairOrder.update({
      where: { id: repair.id },
      data: {
        status: RepairOrderStatus.COMPLETED,
        completedAt: repair.completedAt ?? new Date(),
      },
    });
    return { blocked: false } as const;
  });

  revalidateRepairPaths(repairOrderId);
  if ("blocked" in result && result.blocked) {
    redirect(withNotice(`/bons-reparations/${repairOrderId}`, result.message, "error"));
  }
  redirect(withNotice(`/bons-reparations/${repairOrderId}`, "Bon de réparation terminé et stock consommé."));
}

export async function cancelRepairOrderAction(repairOrderId: string) {
  await requireWorkshopSession();

  if (!(await canQueryDatabase())) {
    return;
  }

  const result = await db.$transaction(async (tx) => {
    const repair = await tx.repairOrder.findUnique({
      where: { id: repairOrderId },
      include: { invoice: true },
    });

    if (!repair) {
      return { blocked: true, message: "Bon de réparation introuvable." } as const;
    }

    if (repair.invoice) {
      return { blocked: true, message: "Impossible d'annuler un bon déjà facturé." } as const;
    }

    const hasStockMovements = await tx.stockMovement.count({
      where: {
        referenceType: "REPAIR_ORDER",
        referenceId: repair.id,
      },
    });

    if (hasStockMovements > 0) {
      return { blocked: true, message: "Impossible d'annuler un bon qui a déjà généré des mouvements de stock." } as const;
    }

    await tx.repairOrder.updateMany({
      where: {
        id: repair.id,
        status: {
          in: [RepairOrderStatus.DRAFT, RepairOrderStatus.IN_PROGRESS],
        },
      },
      data: {
        status: RepairOrderStatus.CANCELLED,
      },
    });
    return { blocked: false } as const;
  });

  revalidateRepairPaths(repairOrderId);
  if ("blocked" in result && result.blocked) {
    redirect(withNotice(`/bons-reparations/${repairOrderId}`, result.message, "error"));
  }
  redirect(withNotice(`/bons-reparations/${repairOrderId}`, "Bon de réparation annulé."));
}
