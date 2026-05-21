"use server";

import { InvoiceStatus, PaymentMethod, SequenceType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireWorkshopSession } from "@/lib/auth/session";
import { canQueryDatabase, db } from "@/lib/db";
import { nextDocumentNumber } from "@/lib/numbering";

const CreateCustomerReceiptSchema = z.object({
  invoiceId: z.string().min(1, "La facture est requise."),
  amount: z.coerce.number().positive("Le montant doit être positif."),
  method: z.nativeEnum(PaymentMethod),
  date: z.string().min(1, "La date est requise."),
  notes: z.string().optional(),
});

export type CreateCustomerReceiptFormState = {
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createCustomerReceiptAction(
  _state: CreateCustomerReceiptFormState | undefined,
  formData: FormData,
): Promise<CreateCustomerReceiptFormState | undefined> {
  await requireWorkshopSession();

  const parsed = CreateCustomerReceiptSchema.safeParse({
    invoiceId: formData.get("invoiceId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
    date: formData.get("date"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "Corrigez les champs de l'encaissement." };
  }

  if (!(await canQueryDatabase())) {
    return { message: "Base de données non configurée. Activez DATABASE_URL puis exécutez les commandes Prisma pour enregistrer de vrais encaissements." };
  }

  const result = await db.$transaction(async (tx) => {
    const invoice = await tx.invoice.findUnique({
      where: { id: parsed.data.invoiceId },
      include: { customerPayments: true },
    });

    if (!invoice) {
      throw new Error("Facture introuvable.");
    }

    const totalPaid = invoice.customerPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    const remaining = Number(invoice.total) - totalPaid;

    if (parsed.data.amount > remaining) {
      return { error: "Le montant dépasse le reste à encaisser." } as const;
    }

    const reference = await nextDocumentNumber(tx, SequenceType.CUSTOMER_PAYMENT);

    await tx.customerPayment.create({
      data: {
        customerId: invoice.customerId,
        invoiceId: invoice.id,
        date: new Date(parsed.data.date),
        amount: parsed.data.amount,
        method: parsed.data.method,
        reference,
        notes: parsed.data.notes || null,
      },
    });

    const newRemaining = remaining - parsed.data.amount;
    await tx.invoice.update({
      where: { id: invoice.id },
      data: {
        status: newRemaining <= 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
      },
    });

    return { invoiceId: invoice.id } as const;
  });

  if ("error" in result) {
    return { message: result.error };
  }

  revalidatePath("/encaissements-clients");
  revalidatePath("/dashboard");
  revalidatePath("/factures");
  revalidatePath(`/factures/${result.invoiceId}`);
  redirect(`/factures/${result.invoiceId}`);
}
