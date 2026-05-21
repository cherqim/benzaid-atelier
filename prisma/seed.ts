import { PrismaClient, UserRole, SequenceType } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.upsert({
    where: { email: "owner@atelier.local" },
    update: {},
    create: {
      name: "Garage Nord Express",
      email: "owner@atelier.local",
      passwordHash: hashPassword(process.env.DEFAULT_LOGIN_PASSWORD || "atelier123"),
      role: UserRole.OWNER,
    },
  });

  await prisma.numberSequence.createMany({
    data: [
      { documentType: SequenceType.PURCHASE_ORDER, prefix: "BA", currentValue: 18 },
      { documentType: SequenceType.DELIVERY_NOTE, prefix: "BL", currentValue: 7 },
      { documentType: SequenceType.REPAIR_ORDER, prefix: "BR", currentValue: 42 },
      { documentType: SequenceType.INVOICE, prefix: "FAC", currentValue: 36 },
      { documentType: SequenceType.CUSTOMER_PAYMENT, prefix: "ENC", currentValue: 11 },
      { documentType: SequenceType.SUPPLIER_PAYMENT, prefix: "PAY", currentValue: 9 },
    ],
    skipDuplicates: true,
  });

  const customer = await prisma.customer.upsert({
    where: { code: "CLI-001" },
    update: {},
    create: {
      code: "CLI-001",
      name: "Transport Rahali",
      phone: "+212 600 10 20 30",
      address: "Zone industrielle, Casablanca",
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { code: "FRN-001" },
    update: {},
    create: {
      code: "FRN-001",
      name: "Auto Maroc Distribution",
      phone: "+212 700 22 44 66",
      address: "Casablanca",
    },
  });

  await prisma.vehicle.upsert({
    where: { plateNumber: "12-A-98432" },
    update: {},
    create: {
      customerId: customer.id,
      plateNumber: "12-A-98432",
      brand: "Volvo",
      model: "FH16 750",
      year: 2021,
    },
  });

  await prisma.product.createMany({
    data: [
      {
        sku: "SKU-BRK-8921",
        name: "Plaquettes de frein - AV",
        unit: "unité",
        purchasePrice: 850,
        salePrice: 1120,
        minimumStock: 5,
      },
      {
        sku: "SKU-FLT-2201",
        name: "Filtre à Huile - Premium",
        unit: "unité",
        purchasePrice: 120,
        salePrice: 210,
        minimumStock: 10,
      },
      {
        sku: "SKU-OIL-5W30-20L",
        name: "Huile Moteur 5W30 (20L)",
        unit: "bidon",
        purchasePrice: 1450,
        salePrice: 1820,
        minimumStock: 3,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.service.createMany({
    data: [
      { code: "SRV-ENT", name: "Entretien périodique", defaultPrice: 1575 },
      { code: "SRV-FRN", name: "Remplacement système de freinage", defaultPrice: 700 },
    ],
    skipDuplicates: true,
  });

  console.log(`Seed complete for user ${owner.email} and supplier ${supplier.name}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
