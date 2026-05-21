import { Prisma, SequenceType } from "@prisma/client";

const defaultPrefixes: Record<SequenceType, string> = {
  PURCHASE_ORDER: "BA",
  DELIVERY_NOTE: "BL",
  REPAIR_ORDER: "BR",
  INVOICE: "FAC",
  CUSTOMER_PAYMENT: "ENC",
  SUPPLIER_PAYMENT: "PAY",
};

export async function nextDocumentNumber(tx: Prisma.TransactionClient, documentType: SequenceType) {
  const sequence = await tx.numberSequence.upsert({
    where: { documentType },
    update: { currentValue: { increment: 1 } },
    create: {
      documentType,
      prefix: defaultPrefixes[documentType],
      currentValue: 1,
    },
  });

  return `${sequence.prefix}-${String(sequence.currentValue).padStart(6, "0")}`;
}
