"use server";

import { PaymentMethod, SequenceType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";
import { nextDocumentNumber } from "@/lib/numbering";

const CreateSupplierPaymentSchema = z.object({
  purchaseOrderId: z.string().min(1, "Le bon d'achat est requis."),
  amount: z.coerce.number().positive("Le montant doit être positif."),
  method: z.nativeEnum(PaymentMethod),
  date: z.string().min(1, "La date est requise."),
  notes: z.string().optional(),
});

export type CreateSupplierPaymentFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createSupplierPaymentAction(
  _state: CreateSupplierPaymentFormState | undefined,
  formData: FormData,
): Promise<CreateSupplierPaymentFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateSupplierPaymentSchema.safeParse({
    purchaseOrderId: formData.get("purchaseOrderId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    date: formData.get("date"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs du paiement fournisseur." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour enregistrer de vrais paiements fournisseurs." };
  }

  const result = await db.$transaction(async (tx) => {
    const purchaseOrder = await tx.purchaseOrder.findUnique({
      where: { id: parsed.data.purchaseOrderId },
      include: { supplierPayments: true },
    });

    if (!purchaseOrder) {
      throw new Error("Bon d'achat introuvable.");
    }

    const totalPaid = purchaseOrder.supplierPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    const remaining = Number(purchaseOrder.total) - totalPaid;

    if (parsed.data.amount > remaining) {
      return { error: "Le montant dépasse le reste à payer." } as const;
    }

    const reference = await nextDocumentNumber(tx, SequenceType.SUPPLIER_PAYMENT);

    await tx.supplierPayment.create({
      data: {
        supplierId: purchaseOrder.supplierId,
        purchaseOrderId: purchaseOrder.id,
        date: new Date(parsed.data.date),
        amount: parsed.data.amount,
        method: parsed.data.method,
        reference,
        notes: parsed.data.notes || null,
      },
    });

    return { purchaseOrderId: purchaseOrder.id } as const;
  });

  if ("error" in result) {
    return { message: result.error };
  }

  revalidatePath("/paiements-fournisseurs");
  revalidatePath("/dashboard");
  revalidatePath("/bons-achats");
  revalidatePath(`/bons-achats/${result.purchaseOrderId}`);
  redirect(`/bons-achats/${result.purchaseOrderId}`);
}
