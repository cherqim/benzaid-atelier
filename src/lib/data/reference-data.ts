import { formatCurrency } from "@/lib/format";
import { canQueryDatabase, db } from "@/lib/db";

type CustomerSeed = {
  id: string;
  code: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  notes?: string;
};

type VehicleSeed = {
  id: string;
  customerId: string;
  plateNumber: string;
  brand: string;
  model: string;
  year: number;
  vin: string;
  notes?: string;
};

type SupplierSeed = {
  id: string;
  code: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
};

type ProductSeed = {
  id: string;
  sku: string;
  name: string;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  minimumStock: number;
  stockOnHand: number;
  family: string;
  supplierId: string;
};

type ServiceSeed = {
  id: string;
  code: string;
  name: string;
  defaultPrice: number;
  description: string;
};

type RepairSeed = {
  id: string;
  number: string;
  customerId: string;
  vehicleId: string;
  status: string;
  date: string;
  total: number;
};

type InvoiceSeed = {
  id: string;
  number: string;
  customerId: string;
  repairId: string;
  status: string;
  issueDate: string;
  dueDate: string;
  total: number;
  paidAmount: number;
};

type PurchaseSeed = {
  id: string;
  number: string;
  supplierId: string;
  status: string;
  date: string;
  total: number;
  paidAmount: number;
};

type PurchaseLineSeed = {
  id: string;
  purchaseId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
};

type StockMovementSeed = {
  id: string;
  productId: string;
  type: "Entrée" | "Sortie" | "Ajustement";
  quantity: number;
  unitCost: number;
  reference: string;
  notes: string;
  date: string;
};

type RepairLineSeed = {
  id: string;
  repairId: string;
  lineType: "PRODUCT" | "SERVICE";
  productId?: string;
  serviceId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

type CustomerPaymentSeed = {
  id: string;
  invoiceId: string;
  method: string;
  reference: string;
  amount: number;
  date: string;
};

type SupplierPaymentSeed = {
  id: string;
  purchaseId: string;
  method: string;
  reference: string;
  amount: number;
  date: string;
};

type DeliveryNoteSeed = {
  id: string;
  number: string;
  customerId: string;
  vehicleId: string;
  status: string;
  date: string;
  stockLinked: boolean;
};

type DeliveryNoteLineSeed = {
  id: string;
  deliveryId: string;
  productId: string;
  quantity: number;
  description: string;
};

const customers: CustomerSeed[] = [
  {
    id: "customer-rahali",
    code: "CLI-001",
    name: "Transport Rahali",
    phone: "+212 600 10 20 30",
    email: "contact@rahali.ma",
    address: "Zone industrielle, Casablanca",
    notes: "Client stratégique pour la maintenance préventive.",
  },
  {
    id: "customer-nord",
    code: "CLI-002",
    name: "Logistique Nord",
    phone: "+212 655 88 77 11",
    email: "ops@nordlog.ma",
    address: "Tanger Med, Tanger",
  },
  {
    id: "customer-btp",
    code: "CLI-003",
    name: "BTP Marrakech SARL",
    phone: "+212 661 44 70 12",
    address: "Sidi Ghanem, Marrakech",
  },
];

const vehicles: VehicleSeed[] = [
  {
    id: "vehicle-volvo-fh16",
    customerId: "customer-rahali",
    plateNumber: "12-A-98432",
    brand: "Volvo",
    model: "FH16 750",
    year: 2021,
    vin: "YV2RT40A7MB123456",
    notes: "Suivi périodique tous les 30 000 km.",
  },
  {
    id: "vehicle-renault-t",
    customerId: "customer-nord",
    plateNumber: "45-B-11204",
    brand: "Renault",
    model: "T High",
    year: 2020,
    vin: "VF611M164LD098765",
  },
  {
    id: "vehicle-man-tgx",
    customerId: "customer-btp",
    plateNumber: "26-A-10022",
    brand: "MAN",
    model: "TGX",
    year: 2019,
    vin: "WMA06XZZ7KP654321",
  },
  {
    id: "vehicle-daf-xf",
    customerId: "customer-rahali",
    plateNumber: "12-A-98435",
    brand: "DAF",
    model: "XF",
    year: 2022,
    vin: "XLRTE47MS0E112233",
  },
];

const suppliers: SupplierSeed[] = [
  {
    id: "supplier-automaroc",
    code: "FRN-001",
    name: "Auto Maroc Distribution",
    phone: "+212 700 22 44 66",
    email: "achats@automaroc.ma",
    address: "Casablanca",
  },
  {
    id: "supplier-atlas",
    code: "FRN-002",
    name: "Pièces Atlas",
    phone: "+212 699 32 18 40",
    address: "Tanger",
  },
  {
    id: "supplier-lubrifiants",
    code: "FRN-003",
    name: "Lubrifiants Premium Maroc",
    phone: "+212 664 28 30 10",
    address: "Mohammedia",
  },
];

const products: ProductSeed[] = [
  {
    id: "product-brk-8921",
    sku: "SKU-BRK-8921",
    name: "Plaquettes de frein - AV",
    unit: "unité",
    purchasePrice: 850,
    salePrice: 1120,
    minimumStock: 5,
    stockOnHand: 2,
    family: "Freinage",
    supplierId: "supplier-automaroc",
  },
  {
    id: "product-flt-2201",
    sku: "SKU-FLT-2201",
    name: "Filtre à Huile - Premium",
    unit: "unité",
    purchasePrice: 120,
    salePrice: 210,
    minimumStock: 10,
    stockOnHand: 42,
    family: "Moteur",
    supplierId: "supplier-atlas",
  },
  {
    id: "product-oil-5w30",
    sku: "SKU-OIL-5W30-20L",
    name: "Huile Moteur 5W30 (20L)",
    unit: "bidon",
    purchasePrice: 1450,
    salePrice: 1820,
    minimumStock: 3,
    stockOnHand: 15,
    family: "Lubrifiants",
    supplierId: "supplier-lubrifiants",
  },
  {
    id: "product-bel-0019",
    sku: "SKU-BEL-0019",
    name: "Courroie d'Alternateur",
    unit: "unité",
    purchasePrice: 310,
    salePrice: 495,
    minimumStock: 4,
    stockOnHand: 0,
    family: "Moteur",
    supplierId: "supplier-automaroc",
  },
];

const services: ServiceSeed[] = [
  {
    id: "service-entretien",
    code: "SRV-ENT",
    name: "Entretien périodique",
    defaultPrice: 1575,
    description: "Vidange, contrôle général, filtres et remise en état standard.",
  },
  {
    id: "service-freinage",
    code: "SRV-FRN",
    name: "Service freinage",
    defaultPrice: 700,
    description: "Intervention atelier facturée comme montant fixe de service.",
  },
];

const repairs: RepairSeed[] = [
  {
    id: "repair-42",
    number: "BR-000042",
    customerId: "customer-rahali",
    vehicleId: "vehicle-volvo-fh16",
    status: "En cours",
    date: "18/05/2026",
    total: 12450,
  },
  {
    id: "repair-41",
    number: "BR-000041",
    customerId: "customer-nord",
    vehicleId: "vehicle-renault-t",
    status: "Facturé",
    date: "17/05/2026",
    total: 3200,
  },
  {
    id: "repair-40",
    number: "BR-000040",
    customerId: "customer-btp",
    vehicleId: "vehicle-man-tgx",
    status: "Facturé",
    date: "15/05/2026",
    total: 28910,
  },
  {
    id: "repair-39",
    number: "BR-000039",
    customerId: "customer-rahali",
    vehicleId: "vehicle-daf-xf",
    status: "Terminé",
    date: "14/05/2026",
    total: 7800,
  },
];

const invoices: InvoiceSeed[] = [
  {
    id: "invoice-36",
    number: "FAC-000036",
    customerId: "customer-rahali",
    repairId: "repair-42",
    status: "Émise",
    issueDate: "20/05/2026",
    dueDate: "27/05/2026",
    total: 5825,
    paidAmount: 2000,
  },
  {
    id: "invoice-35",
    number: "FAC-000035",
    customerId: "customer-nord",
    repairId: "repair-41",
    status: "Partiellement payée",
    issueDate: "19/05/2026",
    dueDate: "26/05/2026",
    total: 3200,
    paidAmount: 1200,
  },
  {
    id: "invoice-34",
    number: "FAC-000034",
    customerId: "customer-btp",
    repairId: "repair-40",
    status: "Payée",
    issueDate: "17/05/2026",
    dueDate: "24/05/2026",
    total: 28910,
    paidAmount: 28910,
  },
];

const purchases: PurchaseSeed[] = [
  {
    id: "purchase-18",
    number: "BA-000018",
    supplierId: "supplier-automaroc",
    status: "Reçu",
    date: "18/05/2026",
    total: 12400,
    paidAmount: 6000,
  },
  {
    id: "purchase-17",
    number: "BA-000017",
    supplierId: "supplier-atlas",
    status: "Validé",
    date: "16/05/2026",
    total: 3900,
    paidAmount: 1400,
  },
  {
    id: "purchase-16",
    number: "BA-000016",
    supplierId: "supplier-lubrifiants",
    status: "Reçu",
    date: "12/05/2026",
    total: 9800,
    paidAmount: 8500,
  },
];

const purchaseLines: PurchaseLineSeed[] = [
  {
    id: "purchase-line-1",
    purchaseId: "purchase-18",
    productId: "product-brk-8921",
    quantity: 8,
    unitPrice: 850,
  },
  {
    id: "purchase-line-2",
    purchaseId: "purchase-18",
    productId: "product-bel-0019",
    quantity: 12,
    unitPrice: 300,
  },
  {
    id: "purchase-line-3",
    purchaseId: "purchase-17",
    productId: "product-flt-2201",
    quantity: 20,
    unitPrice: 120,
  },
  {
    id: "purchase-line-4",
    purchaseId: "purchase-16",
    productId: "product-oil-5w30",
    quantity: 6,
    unitPrice: 1450,
  },
];

const stockMovements: StockMovementSeed[] = [
  {
    id: "movement-1",
    productId: "product-flt-2201",
    type: "Entrée",
    quantity: 20,
    unitCost: 120,
    reference: "BA-000017",
    notes: "Réception fournisseur Pièces Atlas",
    date: "16/05/2026 09:20",
  },
  {
    id: "movement-2",
    productId: "product-oil-5w30",
    type: "Entrée",
    quantity: 6,
    unitCost: 1450,
    reference: "BA-000016",
    notes: "Réception lubrifiants premium",
    date: "12/05/2026 10:05",
  },
  {
    id: "movement-3",
    productId: "product-brk-8921",
    type: "Sortie",
    quantity: -2,
    unitCost: 850,
    reference: "BR-000042",
    notes: "Consommation sur bon de réparation",
    date: "18/05/2026 14:30",
  },
  {
    id: "movement-4",
    productId: "product-bel-0019",
    type: "Ajustement",
    quantity: -1,
    unitCost: 310,
    reference: "AJUST-2026-03",
    notes: "Correction inventaire atelier",
    date: "17/05/2026 17:00",
  },
  {
    id: "movement-5",
    productId: "product-oil-5w30",
    type: "Sortie",
    quantity: -1,
    unitCost: 1450,
    reference: "BR-000039",
    notes: "Service entretien périodique",
    date: "14/05/2026 11:40",
  },
  {
    id: "movement-6",
    productId: "product-bel-0019",
    type: "Entrée",
    quantity: 1,
    unitCost: 300,
    reference: "BA-000018",
    notes: "Réception partielle urgence",
    date: "18/05/2026 09:42",
  },
];

const repairLines: RepairLineSeed[] = [
  {
    id: "repair-line-1",
    repairId: "repair-42",
    lineType: "PRODUCT",
    productId: "product-brk-8921",
    description: "Plaquettes de frein - AV",
    quantity: 2,
    unitPrice: 1120,
  },
  {
    id: "repair-line-2",
    repairId: "repair-42",
    lineType: "PRODUCT",
    productId: "product-flt-2201",
    description: "Filtre à Huile - Premium",
    quantity: 1,
    unitPrice: 210,
  },
  {
    id: "repair-line-3",
    repairId: "repair-42",
    lineType: "SERVICE",
    serviceId: "service-freinage",
    description: "Service freinage avant complet",
    quantity: 1,
    unitPrice: 700,
  },
  {
    id: "repair-line-4",
    repairId: "repair-42",
    lineType: "SERVICE",
    serviceId: "service-entretien",
    description: "Entretien périodique atelier",
    quantity: 1,
    unitPrice: 1575,
  },
  {
    id: "repair-line-5",
    repairId: "repair-41",
    lineType: "PRODUCT",
    productId: "product-flt-2201",
    description: "Filtre à Huile - Premium",
    quantity: 2,
    unitPrice: 210,
  },
  {
    id: "repair-line-6",
    repairId: "repair-41",
    lineType: "SERVICE",
    serviceId: "service-entretien",
    description: "Entretien périodique atelier",
    quantity: 1,
    unitPrice: 2780,
  },
  {
    id: "repair-line-7",
    repairId: "repair-40",
    lineType: "PRODUCT",
    productId: "product-oil-5w30",
    description: "Huile Moteur 5W30 (20L)",
    quantity: 4,
    unitPrice: 1820,
  },
  {
    id: "repair-line-8",
    repairId: "repair-40",
    lineType: "SERVICE",
    serviceId: "service-entretien",
    description: "Service entretien flotte premium",
    quantity: 1,
    unitPrice: 21630,
  },
  {
    id: "repair-line-9",
    repairId: "repair-39",
    lineType: "PRODUCT",
    productId: "product-oil-5w30",
    description: "Huile Moteur 5W30 (20L)",
    quantity: 1,
    unitPrice: 1820,
  },
  {
    id: "repair-line-10",
    repairId: "repair-39",
    lineType: "SERVICE",
    serviceId: "service-entretien",
    description: "Service entretien périodique",
    quantity: 1,
    unitPrice: 5980,
  },
];

const customerPayments: CustomerPaymentSeed[] = [
  {
    id: "customer-payment-1",
    invoiceId: "invoice-36",
    method: "Virement",
    reference: "TR-9021",
    amount: 2000,
    date: "20/05/2026",
  },
  {
    id: "customer-payment-2",
    invoiceId: "invoice-35",
    method: "Espèces",
    reference: "ENC-0010",
    amount: 1200,
    date: "19/05/2026",
  },
  {
    id: "customer-payment-3",
    invoiceId: "invoice-34",
    method: "Virement",
    reference: "TR-9002",
    amount: 28910,
    date: "18/05/2026",
  },
];

const supplierPayments: SupplierPaymentSeed[] = [
  {
    id: "supplier-payment-1",
    purchaseId: "purchase-18",
    method: "Virement",
    reference: "PAY-000009",
    amount: 6000,
    date: "20/05/2026",
  },
  {
    id: "supplier-payment-2",
    purchaseId: "purchase-17",
    method: "Chèque",
    reference: "PAY-000008",
    amount: 1400,
    date: "19/05/2026",
  },
  {
    id: "supplier-payment-3",
    purchaseId: "purchase-16",
    method: "Virement",
    reference: "PAY-000007",
    amount: 8500,
    date: "15/05/2026",
  },
];

const deliveryNotes: DeliveryNoteSeed[] = [
  {
    id: "delivery-7",
    number: "BL-000007",
    customerId: "customer-rahali",
    vehicleId: "vehicle-volvo-fh16",
    status: "Livré",
    date: "18/05/2026",
    stockLinked: true,
  },
  {
    id: "delivery-6",
    number: "BL-000006",
    customerId: "customer-nord",
    vehicleId: "vehicle-renault-t",
    status: "Validé",
    date: "17/05/2026",
    stockLinked: false,
  },
];

const deliveryNoteLines: DeliveryNoteLineSeed[] = [
  {
    id: "delivery-line-1",
    deliveryId: "delivery-7",
    productId: "product-flt-2201",
    quantity: 4,
    description: "Filtre à Huile - Premium",
  },
  {
    id: "delivery-line-2",
    deliveryId: "delivery-7",
    productId: "product-brk-8921",
    quantity: 2,
    description: "Plaquettes de frein - AV",
  },
  {
    id: "delivery-line-3",
    deliveryId: "delivery-6",
    productId: "product-oil-5w30",
    quantity: 1,
    description: "Huile Moteur 5W30 (20L)",
  },
];

export type CustomerListItem = {
  id: string;
  code: string;
  name: string;
  phone: string;
  fleetSize: number;
  balance: number;
};

export type CustomerDetail = CustomerListItem & {
  address: string;
  email?: string;
  notes?: string;
  vehicles: Array<{
    id: string;
    plateNumber: string;
    label: string;
  }>;
  repairs: Array<{
    id: string;
    number: string;
    vehicle: string;
    status: string;
    date: string;
    total: number;
  }>;
  invoices: Array<{
    id: string;
    number: string;
    status: string;
    issueDate: string;
    total: number;
    remaining: number;
  }>;
};

export type VehicleListItem = {
  id: string;
  plateNumber: string;
  brand: string;
  model: string;
  customerName: string;
  interventionCount: number;
};

export type VehicleDetail = VehicleListItem & {
  year: number;
  vin: string;
  customerId: string;
  repairs: Array<{
    id: string;
    number: string;
    status: string;
    date: string;
    total: number;
  }>;
};

export type SupplierListItem = {
  id: string;
  code: string;
  name: string;
  city: string;
  balance: number;
  receivedOrders: number;
};

export type SupplierDetail = SupplierListItem & {
  phone: string;
  email?: string;
  purchases: Array<{
    id: string;
    number: string;
    status: string;
    date: string;
    total: number;
    remaining: number;
  }>;
  products: Array<{
    id: string;
    sku: string;
    name: string;
    stockOnHand: number;
  }>;
};

export type ProductListItem = {
  id: string;
  sku: string;
  name: string;
  purchasePrice: number;
  salePrice: number;
  stockOnHand: number;
  minimumStock: number;
  family: string;
};

export type ProductDetail = ProductListItem & {
  unit: string;
  supplierName: string;
  stockValue: number;
  movementHint: string;
  recentMovements: Array<{
    id: string;
    type: string;
    quantity: string;
    reference: string;
    date: string;
  }>;
};

export type ServiceListItem = {
  id: string;
  code: string;
  name: string;
  defaultPrice: number;
  description: string;
};

export type ServiceDetail = ServiceListItem;

export type StockMovementListItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: string;
  quantity: number;
  unitCost: number;
  reference: string;
  notes: string;
  date: string;
};

export type StockOverview = {
  totals: {
    inboundCount: number;
    outboundCount: number;
    adjustmentCount: number;
    lowStockCount: number;
  };
  movements: StockMovementListItem[];
};

export type PurchaseOrderListItem = {
  id: string;
  number: string;
  supplierName: string;
  status: string;
  date: string;
  total: number;
  remaining: number;
};

export type PurchaseOrderDetail = PurchaseOrderListItem & {
  supplierId: string;
  supplierPhone: string;
  supplierAddress: string;
  receivedLabel: string;
  lines: Array<{
    id: string;
    productId: string;
    sku: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  movements: Array<{
    id: string;
    productName: string;
    quantity: string;
    date: string;
  }>;
};

export type RepairOrderListItem = {
  id: string;
  number: string;
  customerName: string;
  vehiclePlate: string;
  status: string;
  date: string;
  total: number;
  invoiceNumber?: string;
};

export type RepairOrderDetail = RepairOrderListItem & {
  customerId: string;
  vehicleId: string;
  vehicleLabel: string;
  notes: string;
  serviceTotal: number;
  partsTotal: number;
  lines: Array<{
    id: string;
    lineType: "PRODUCT" | "SERVICE";
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    referenceId?: string;
  }>;
  stockMovements: Array<{
    id: string;
    productName: string;
    quantity: string;
    reference: string;
    date: string;
  }>;
};

export type InvoiceListItem = {
  id: string;
  number: string;
  repairNumber: string;
  customerName: string;
  status: string;
  issueDate: string;
  dueDate: string;
  total: number;
  remaining: number;
};

export type InvoiceDetail = InvoiceListItem & {
  customerId: string;
  vehiclePlate: string;
  vehicleLabel: string;
  customerAddress: string;
  lines: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    lineType: "PRODUCT" | "SERVICE";
  }>;
  payments: Array<{
    id: string;
    method: string;
    reference: string;
    amount: number;
    date: string;
  }>;
};

export type CustomerReceiptListItem = {
  id: string;
  reference: string;
  customerName: string;
  invoiceNumber: string;
  method: string;
  amount: number;
  date: string;
};

export type SupplierPaymentListItem = {
  id: string;
  reference: string;
  supplierName: string;
  purchaseNumber: string;
  method: string;
  amount: number;
  date: string;
};

export type DashboardMetric = {
  label: string;
  value: string;
  meta: string;
  tone: "primary" | "warning" | "neutral" | "danger" | "success";
};

export type DashboardActivityItem = {
  id: string;
  type: string;
  reference: string;
  label: string;
  status: string;
  amount: string;
};

export type DashboardAlertItem = {
  sku: string;
  name: string;
  stock: string;
  threshold: string;
};

export type DashboardOverview = {
  metrics: DashboardMetric[];
  activity: DashboardActivityItem[];
  alerts: DashboardAlertItem[];
};

export type DeliveryNoteListItem = {
  id: string;
  number: string;
  customerName: string;
  vehiclePlate: string;
  status: string;
  date: string;
  stockLinked: boolean;
};

export type DeliveryNoteDetail = DeliveryNoteListItem & {
  customerId: string;
  vehicleId: string;
  vehicleLabel: string;
  lines: Array<{
    id: string;
    productId: string;
    description: string;
    quantity: number;
  }>;
};

export type ReportCard = {
  id: string;
  title: string;
  value: string;
  hint: string;
};

export type ReportGroup = {
  id: string;
  title: string;
  description: string;
};

export type ReportsOverview = {
  summary: ReportCard[];
  groups: ReportGroup[];
};

export type SettingsOverview = {
  workshop: {
    appName: string;
    workshopName: string;
    workshopId: string;
    location: string;
    currency: string;
  };
  sequences: Array<{
    label: string;
    current: string;
  }>;
  roles: string[];
};

function statusLabel(value: string) {
  const labels: Record<string, string> = {
    DRAFT: "Brouillon",
    VALIDATED: "Validé",
    RECEIVED: "Reçu",
    CANCELLED: "Annulé",
    IN_PROGRESS: "En cours",
    COMPLETED: "Terminé",
    INVOICED: "Facturé",
    ISSUED: "Émise",
    PARTIALLY_PAID: "Partiellement payée",
    PAID: "Payée",
    DELIVERED: "Livré",
  };

  return labels[value] ?? value;
}

function decimalToNumber(value: { toNumber(): number } | number | null | undefined) {
  if (value == null) {
    return 0;
  }

  return typeof value === "number" ? value : value.toNumber();
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("fr-MA").format(value);
}

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("fr-MA", { dateStyle: "short", timeStyle: "short" }).format(value);
}

async function getDbAvailability() {
  return canQueryDatabase();
}

function getCustomerBalance(customerId: string) {
  return invoices
    .filter((invoice) => invoice.customerId === customerId)
    .reduce((total, invoice) => total + invoice.total - invoice.paidAmount, 0);
}

function getSupplierBalance(supplierId: string) {
  return purchases
    .filter((purchase) => purchase.supplierId === supplierId)
    .reduce((total, purchase) => total + purchase.total - purchase.paidAmount, 0);
}

function getRepairLines(repairId: string) {
  return repairLines
    .filter((line) => line.repairId === repairId)
    .map((line) => ({
      id: line.id,
      lineType: line.lineType,
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      lineTotal: line.quantity * line.unitPrice,
      referenceId: line.productId ?? line.serviceId,
    }));
}

function getInvoicePayments(invoiceId: string) {
  return customerPayments.filter((payment) => payment.invoiceId === invoiceId);
}

export async function listCustomers(): Promise<CustomerListItem[]> {
  if (await getDbAvailability()) {
    const dbCustomers = await db.customer.findMany({
      include: {
        vehicles: { select: { id: true } },
        invoices: { select: { total: true } },
        customerPayments: { select: { amount: true } },
      },
      orderBy: { name: "asc" },
    });

    return dbCustomers.map((customer) => ({
      id: customer.id,
      code: customer.code,
      name: customer.name,
      phone: customer.phone ?? "-",
      fleetSize: customer.vehicles.length,
      balance:
        customer.invoices.reduce((sum, invoice) => sum + decimalToNumber(invoice.total), 0) -
        customer.customerPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
    }));
  }

  return customers.map((customer) => ({
    id: customer.id,
    code: customer.code,
    name: customer.name,
    phone: customer.phone,
    fleetSize: vehicles.filter((vehicle) => vehicle.customerId === customer.id).length,
    balance: getCustomerBalance(customer.id),
  }));
}

export async function getCustomer(customerId: string): Promise<CustomerDetail | null> {
  if (await getDbAvailability()) {
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        vehicles: { orderBy: { plateNumber: "asc" } },
        repairOrders: { orderBy: { openedAt: "desc" } },
        invoices: {
          include: { customerPayments: true },
          orderBy: { issueDate: "desc" },
        },
        customerPayments: true,
      },
    });

    if (!customer) {
      return null;
    }

    const repairVehicleMap = new Map(customer.vehicles.map((vehicle) => [vehicle.id, vehicle.plateNumber]));

    return {
      id: customer.id,
      code: customer.code,
      name: customer.name,
      phone: customer.phone ?? "-",
      fleetSize: customer.vehicles.length,
      balance:
        customer.invoices.reduce((sum, invoice) => sum + decimalToNumber(invoice.total), 0) -
        customer.customerPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      address: customer.address ?? "-",
      email: customer.email ?? undefined,
      notes: customer.notes ?? undefined,
      vehicles: customer.vehicles.map((vehicle) => ({
        id: vehicle.id,
        plateNumber: vehicle.plateNumber,
        label: `${vehicle.brand} ${vehicle.model}`,
      })),
      repairs: customer.repairOrders.map((repair) => ({
        id: repair.id,
        number: repair.number,
        vehicle: repairVehicleMap.get(repair.vehicleId) ?? "-",
        status: statusLabel(repair.status),
        date: new Intl.DateTimeFormat("fr-MA").format(repair.openedAt),
        total: decimalToNumber(repair.total),
      })),
      invoices: customer.invoices.map((invoice) => ({
        id: invoice.id,
        number: invoice.number,
        status: statusLabel(invoice.status),
        issueDate: new Intl.DateTimeFormat("fr-MA").format(invoice.issueDate),
        total: decimalToNumber(invoice.total),
        remaining:
          decimalToNumber(invoice.total) -
          invoice.customerPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      })),
    };
  }

  const customer = customers.find((entry) => entry.id === customerId);

  if (!customer) {
    return null;
  }

  const customerVehicles = vehicles.filter((vehicle) => vehicle.customerId === customerId);
  const customerRepairs = repairs.filter((repair) => repair.customerId === customerId);
  const customerInvoices = invoices.filter((invoice) => invoice.customerId === customerId);

  return {
    id: customer.id,
    code: customer.code,
    name: customer.name,
    phone: customer.phone,
    fleetSize: customerVehicles.length,
    balance: getCustomerBalance(customer.id),
    address: customer.address,
    email: customer.email,
    notes: customer.notes,
    vehicles: customerVehicles.map((vehicle) => ({
      id: vehicle.id,
      plateNumber: vehicle.plateNumber,
      label: `${vehicle.brand} ${vehicle.model}`,
    })),
    repairs: customerRepairs.map((repair) => ({
      id: repair.id,
      number: repair.number,
      vehicle: vehicles.find((vehicle) => vehicle.id === repair.vehicleId)?.plateNumber ?? "-",
      status: repair.status,
      date: repair.date,
      total: repair.total,
    })),
    invoices: customerInvoices.map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      status: invoice.status,
      issueDate: invoice.issueDate,
      total: invoice.total,
      remaining: invoice.total - invoice.paidAmount,
    })),
  };
}

export async function listVehicles(): Promise<VehicleListItem[]> {
  if (await getDbAvailability()) {
    const dbVehicles = await db.vehicle.findMany({
      include: {
        customer: true,
        _count: { select: { repairOrders: true } },
      },
      orderBy: { plateNumber: "asc" },
    });

    return dbVehicles.map((vehicle) => ({
      id: vehicle.id,
      plateNumber: vehicle.plateNumber,
      brand: vehicle.brand,
      model: vehicle.model,
      customerName: vehicle.customer.name,
      interventionCount: vehicle._count.repairOrders,
    }));
  }

  return vehicles.map((vehicle) => ({
    id: vehicle.id,
    plateNumber: vehicle.plateNumber,
    brand: vehicle.brand,
    model: vehicle.model,
    customerName: customers.find((customer) => customer.id === vehicle.customerId)?.name ?? "-",
    interventionCount: repairs.filter((repair) => repair.vehicleId === vehicle.id).length,
  }));
}

export async function getVehicle(vehicleId: string): Promise<VehicleDetail | null> {
  if (await getDbAvailability()) {
    const vehicle = await db.vehicle.findUnique({
      where: { id: vehicleId },
      include: {
        customer: true,
        repairOrders: { orderBy: { openedAt: "desc" } },
      },
    });

    if (!vehicle) {
      return null;
    }

    return {
      id: vehicle.id,
      plateNumber: vehicle.plateNumber,
      brand: vehicle.brand,
      model: vehicle.model,
      customerName: vehicle.customer.name,
      interventionCount: vehicle.repairOrders.length,
      year: vehicle.year ?? 0,
      vin: vehicle.vin ?? "-",
      customerId: vehicle.customerId,
      repairs: vehicle.repairOrders.map((repair) => ({
        id: repair.id,
        number: repair.number,
        status: statusLabel(repair.status),
        date: new Intl.DateTimeFormat("fr-MA").format(repair.openedAt),
        total: decimalToNumber(repair.total),
      })),
    };
  }

  const vehicle = vehicles.find((entry) => entry.id === vehicleId);

  if (!vehicle) {
    return null;
  }

  const vehicleRepairs = repairs.filter((repair) => repair.vehicleId === vehicle.id);

  return {
    id: vehicle.id,
    plateNumber: vehicle.plateNumber,
    brand: vehicle.brand,
    model: vehicle.model,
    customerName: customers.find((customer) => customer.id === vehicle.customerId)?.name ?? "-",
    interventionCount: vehicleRepairs.length,
    year: vehicle.year,
    vin: vehicle.vin,
    customerId: vehicle.customerId,
    repairs: vehicleRepairs.map((repair) => ({
      id: repair.id,
      number: repair.number,
      status: repair.status,
      date: repair.date,
      total: repair.total,
    })),
  };
}

export async function listSuppliers(): Promise<SupplierListItem[]> {
  if (await getDbAvailability()) {
    const dbSuppliers = await db.supplier.findMany({
      include: {
        purchaseOrders: { select: { status: true, total: true } },
        supplierPayments: { select: { amount: true } },
      },
      orderBy: { name: "asc" },
    });

    return dbSuppliers.map((supplier) => ({
      id: supplier.id,
      code: supplier.code,
      name: supplier.name,
      city: supplier.address ?? "-",
      balance:
        supplier.purchaseOrders.reduce((sum, order) => sum + decimalToNumber(order.total), 0) -
        supplier.supplierPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      receivedOrders: supplier.purchaseOrders.filter((order) => order.status === "RECEIVED").length,
    }));
  }

  return suppliers.map((supplier) => ({
    id: supplier.id,
    code: supplier.code,
    name: supplier.name,
    city: supplier.address,
    balance: getSupplierBalance(supplier.id),
    receivedOrders: purchases.filter((purchase) => purchase.supplierId === supplier.id && purchase.status === "Reçu").length,
  }));
}

export async function getSupplier(supplierId: string): Promise<SupplierDetail | null> {
  if (await getDbAvailability()) {
    const supplier = await db.supplier.findUnique({
      where: { id: supplierId },
      include: {
        purchaseOrders: {
          include: { supplierPayments: true, lines: { include: { product: true } } },
          orderBy: { orderDate: "desc" },
        },
        supplierPayments: true,
      },
    });

    if (!supplier) {
      return null;
    }

    const uniqueProducts = new Map<string, { id: string; sku: string; name: string; stockOnHand: number }>();

    for (const order of supplier.purchaseOrders) {
      for (const line of order.lines) {
        if (!uniqueProducts.has(line.product.id)) {
          const stockOnHand = await db.stockMovement.aggregate({
            where: { productId: line.product.id },
            _sum: { quantity: true },
          });

          uniqueProducts.set(line.product.id, {
            id: line.product.id,
            sku: line.product.sku,
            name: line.product.name,
            stockOnHand: decimalToNumber(stockOnHand._sum.quantity),
          });
        }
      }
    }

    return {
      id: supplier.id,
      code: supplier.code,
      name: supplier.name,
      city: supplier.address ?? "-",
      balance:
        supplier.purchaseOrders.reduce((sum, order) => sum + decimalToNumber(order.total), 0) -
        supplier.supplierPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      receivedOrders: supplier.purchaseOrders.filter((order) => order.status === "RECEIVED").length,
      phone: supplier.phone ?? "-",
      email: supplier.email ?? undefined,
      purchases: supplier.purchaseOrders.map((order) => ({
        id: order.id,
        number: order.number,
        status: statusLabel(order.status),
        date: new Intl.DateTimeFormat("fr-MA").format(order.orderDate),
        total: decimalToNumber(order.total),
        remaining:
          decimalToNumber(order.total) -
          order.supplierPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      })),
      products: [...uniqueProducts.values()],
    };
  }

  const supplier = suppliers.find((entry) => entry.id === supplierId);

  if (!supplier) {
    return null;
  }

  const supplierPurchases = purchases.filter((purchase) => purchase.supplierId === supplier.id);
  const supplierProducts = products.filter((product) => product.supplierId === supplier.id);

  return {
    id: supplier.id,
    code: supplier.code,
    name: supplier.name,
    city: supplier.address,
    balance: getSupplierBalance(supplier.id),
    receivedOrders: supplierPurchases.filter((purchase) => purchase.status === "Reçu").length,
    phone: supplier.phone,
    email: supplier.email,
    purchases: supplierPurchases.map((purchase) => ({
      id: purchase.id,
      number: purchase.number,
      status: purchase.status,
      date: purchase.date,
      total: purchase.total,
      remaining: purchase.total - purchase.paidAmount,
    })),
    products: supplierProducts.map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      stockOnHand: product.stockOnHand,
    })),
  };
}

export async function listProducts(): Promise<ProductListItem[]> {
  if (await getDbAvailability()) {
    const dbProducts = await db.product.findMany({
      include: { stockMovements: { select: { quantity: true } } },
      orderBy: { name: "asc" },
    });

    return dbProducts.map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      purchasePrice: decimalToNumber(product.purchasePrice),
      salePrice: decimalToNumber(product.salePrice),
      stockOnHand: product.stockMovements.reduce((sum, movement) => sum + decimalToNumber(movement.quantity), 0),
      minimumStock: decimalToNumber(product.minimumStock),
      family: "Pièces atelier",
    }));
  }

  return products.map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    purchasePrice: product.purchasePrice,
    salePrice: product.salePrice,
    stockOnHand: product.stockOnHand,
    minimumStock: product.minimumStock,
    family: product.family,
  }));
}

export async function getProduct(productId: string): Promise<ProductDetail | null> {
  if (await getDbAvailability()) {
    const product = await db.product.findUnique({
      where: { id: productId },
      include: {
        stockMovements: { orderBy: { createdAt: "desc" }, take: 10 },
        purchaseOrderLines: {
          include: { purchaseOrder: { include: { supplier: true } } },
          orderBy: { purchaseOrder: { orderDate: "desc" } },
          take: 1,
        },
      },
    });

    if (!product) {
      return null;
    }

    const stockOnHand = product.stockMovements.reduce((sum, movement) => sum + decimalToNumber(movement.quantity), 0);
    const latestSupplier = product.purchaseOrderLines[0]?.purchaseOrder.supplier?.name ?? "-";

    return {
      id: product.id,
      sku: product.sku,
      name: product.name,
      purchasePrice: decimalToNumber(product.purchasePrice),
      salePrice: decimalToNumber(product.salePrice),
      stockOnHand,
      minimumStock: decimalToNumber(product.minimumStock),
      family: "Pièces atelier",
      unit: product.unit,
      supplierName: latestSupplier,
      stockValue: decimalToNumber(product.purchasePrice) * stockOnHand,
      movementHint: stockOnHand <= decimalToNumber(product.minimumStock) ? "Stock bas, prévoir un réapprovisionnement." : "Stock disponible et stable.",
      recentMovements: product.stockMovements.map((movement) => ({
        id: movement.id,
        type: movement.movementType,
        quantity: `${decimalToNumber(movement.quantity) > 0 ? "+" : ""}${decimalToNumber(movement.quantity)} ${product.unit}`,
        reference: `${movement.referenceType} ${movement.referenceId}`,
        date: new Intl.DateTimeFormat("fr-MA", { dateStyle: "short", timeStyle: "short" }).format(movement.createdAt),
      })),
    };
  }

  const product = products.find((entry) => entry.id === productId);

  if (!product) {
    return null;
  }

  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    purchasePrice: product.purchasePrice,
    salePrice: product.salePrice,
    stockOnHand: product.stockOnHand,
    minimumStock: product.minimumStock,
    family: product.family,
    unit: product.unit,
    supplierName: suppliers.find((supplier) => supplier.id === product.supplierId)?.name ?? "-",
    stockValue: product.purchasePrice * product.stockOnHand,
    movementHint: product.stockOnHand <= product.minimumStock ? "Stock bas, prévoir un réapprovisionnement." : "Stock disponible et stable.",
    recentMovements: stockMovements
      .filter((movement) => movement.productId === product.id)
      .map((movement) => ({
        id: movement.id,
        type: movement.type,
        quantity: `${movement.quantity > 0 ? "+" : ""}${movement.quantity} ${product.unit}`,
        reference: movement.reference,
        date: movement.date,
      })),
  };
}

export async function listServices(): Promise<ServiceListItem[]> {
  if (await getDbAvailability()) {
    const dbServices = await db.service.findMany({ orderBy: { name: "asc" } });

    return dbServices.map((service) => ({
      id: service.id,
      code: service.code,
      name: service.name,
      defaultPrice: decimalToNumber(service.defaultPrice),
      description: "Service atelier à montant fixe.",
    }));
  }

  return services.map((service) => ({
    id: service.id,
    code: service.code,
    name: service.name,
    defaultPrice: service.defaultPrice,
    description: service.description,
  }));
}

export async function getService(serviceId: string): Promise<ServiceDetail | null> {
  if (await getDbAvailability()) {
    const service = await db.service.findUnique({ where: { id: serviceId } });

    if (!service) {
      return null;
    }

    return {
      id: service.id,
      code: service.code,
      name: service.name,
      defaultPrice: decimalToNumber(service.defaultPrice),
      description: "Service atelier à montant fixe.",
    };
  }

  const service = services.find((entry) => entry.id === serviceId);
  return service ?? null;
}

export async function listRepairOrders(): Promise<RepairOrderListItem[]> {
  if (await getDbAvailability()) {
    const dbRepairs = await db.repairOrder.findMany({
      include: { customer: true, vehicle: true, invoice: true },
      orderBy: { openedAt: "desc" },
    });

    return dbRepairs.map((repair) => ({
      id: repair.id,
      number: repair.number,
      customerName: repair.customer.name,
      vehiclePlate: repair.vehicle.plateNumber,
      status: statusLabel(repair.status),
      date: formatDate(repair.openedAt),
      total: decimalToNumber(repair.total),
      invoiceNumber: repair.invoice?.number,
    }));
  }

  return repairs.map((repair) => ({
    id: repair.id,
    number: repair.number,
    customerName: customers.find((customer) => customer.id === repair.customerId)?.name ?? "-",
    vehiclePlate: vehicles.find((vehicle) => vehicle.id === repair.vehicleId)?.plateNumber ?? "-",
    status: repair.status,
    date: repair.date,
    total: repair.total,
    invoiceNumber: invoices.find((invoice) => invoice.repairId === repair.id)?.number,
  }));
}

export async function getRepairOrder(repairId: string): Promise<RepairOrderDetail | null> {
  if (await getDbAvailability()) {
    const repair = await db.repairOrder.findUnique({
      where: { id: repairId },
      include: {
        customer: true,
        vehicle: true,
        lines: true,
        invoice: true,
      },
    });

    if (!repair) {
      return null;
    }

    const stockRows = await db.stockMovement.findMany({
      where: { referenceType: "REPAIR_ORDER", referenceId: repair.id },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });

    return {
      id: repair.id,
      number: repair.number,
      customerId: repair.customerId,
      customerName: repair.customer.name,
      vehicleId: repair.vehicleId,
      vehiclePlate: repair.vehicle.plateNumber,
      vehicleLabel: `${repair.vehicle.brand} ${repair.vehicle.model}`,
      status: statusLabel(repair.status),
      date: formatDate(repair.openedAt),
      total: decimalToNumber(repair.total),
      invoiceNumber: repair.invoice?.number,
      notes: repair.notes ?? "Aucune note atelier.",
      serviceTotal: decimalToNumber(repair.serviceTotal),
      partsTotal: decimalToNumber(repair.partsTotal),
      lines: repair.lines.map((line) => ({
        id: line.id,
        lineType: line.lineType,
        description: line.description,
        quantity: decimalToNumber(line.quantity),
        unitPrice: decimalToNumber(line.unitPrice),
        lineTotal: decimalToNumber(line.lineTotal),
        referenceId: line.productId ?? line.serviceId ?? undefined,
      })),
      stockMovements: stockRows.map((movement) => ({
        id: movement.id,
        productName: movement.product.name,
        quantity: `${decimalToNumber(movement.quantity)}`,
        reference: repair.number,
        date: formatDateTime(movement.createdAt),
      })),
    };
  }

  const repair = repairs.find((entry) => entry.id === repairId);

  if (!repair) {
    return null;
  }

  const customer = customers.find((entry) => entry.id === repair.customerId);
  const vehicle = vehicles.find((entry) => entry.id === repair.vehicleId);
  const lines = getRepairLines(repair.id);
  const serviceTotal = lines.filter((line) => line.lineType === "SERVICE").reduce((sum, line) => sum + line.lineTotal, 0);
  const partsTotal = lines.filter((line) => line.lineType === "PRODUCT").reduce((sum, line) => sum + line.lineTotal, 0);

  return {
    id: repair.id,
    number: repair.number,
    customerId: repair.customerId,
    customerName: customer?.name ?? "-",
    vehicleId: repair.vehicleId,
    vehiclePlate: vehicle?.plateNumber ?? "-",
    vehicleLabel: `${vehicle?.brand ?? ""} ${vehicle?.model ?? ""}`.trim(),
    status: repair.status,
    date: repair.date,
    total: repair.total,
    invoiceNumber: invoices.find((invoice) => invoice.repairId === repair.id)?.number,
    notes: repair.status === "En cours" ? "Intervention en attente de validation atelier." : "Bon prêt pour facturation ou déjà facturé.",
    serviceTotal,
    partsTotal,
    lines,
    stockMovements: stockMovements
      .filter((movement) => movement.reference === repair.number)
      .map((movement) => ({
        id: movement.id,
        productName: products.find((product) => product.id === movement.productId)?.name ?? "-",
        quantity: `${movement.quantity}`,
        reference: movement.reference,
        date: movement.date,
      })),
  };
}

export async function listInvoices(): Promise<InvoiceListItem[]> {
  if (await getDbAvailability()) {
    const dbInvoices = await db.invoice.findMany({
      include: { repairOrder: true, customer: true, customerPayments: true },
      orderBy: { issueDate: "desc" },
    });

    return dbInvoices.map((invoice) => ({
      id: invoice.id,
      number: invoice.number,
      repairNumber: invoice.repairOrder.number,
      customerName: invoice.customer.name,
      status: statusLabel(invoice.status),
      issueDate: formatDate(invoice.issueDate),
      dueDate: invoice.dueDate ? formatDate(invoice.dueDate) : "-",
      total: decimalToNumber(invoice.total),
      remaining: decimalToNumber(invoice.total) - invoice.customerPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
    }));
  }

  return invoices.map((invoice) => ({
    id: invoice.id,
    number: invoice.number,
    repairNumber: repairs.find((repair) => repair.id === invoice.repairId)?.number ?? "-",
    customerName: customers.find((customer) => customer.id === invoice.customerId)?.name ?? "-",
    status: invoice.status,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    total: invoice.total,
    remaining: invoice.total - invoice.paidAmount,
  }));
}

export async function getInvoice(invoiceId: string): Promise<InvoiceDetail | null> {
  if (await getDbAvailability()) {
    const invoice = await db.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        customer: true,
        customerPayments: true,
        repairOrder: { include: { vehicle: true, lines: true } },
      },
    });

    if (!invoice) {
      return null;
    }

    return {
      id: invoice.id,
      number: invoice.number,
      repairNumber: invoice.repairOrder.number,
      customerId: invoice.customerId,
      customerName: invoice.customer.name,
      customerAddress: invoice.customer.address ?? "-",
      vehiclePlate: invoice.repairOrder.vehicle.plateNumber,
      vehicleLabel: `${invoice.repairOrder.vehicle.brand} ${invoice.repairOrder.vehicle.model}`,
      status: statusLabel(invoice.status),
      issueDate: formatDate(invoice.issueDate),
      dueDate: invoice.dueDate ? formatDate(invoice.dueDate) : "-",
      total: decimalToNumber(invoice.total),
      remaining: decimalToNumber(invoice.total) - invoice.customerPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      lines: invoice.repairOrder.lines.map((line) => ({
        id: line.id,
        description: line.description,
        quantity: decimalToNumber(line.quantity),
        unitPrice: decimalToNumber(line.unitPrice),
        lineTotal: decimalToNumber(line.lineTotal),
        lineType: line.lineType,
      })),
      payments: invoice.customerPayments.map((payment) => ({
        id: payment.id,
        method: payment.method,
        reference: payment.reference ?? "-",
        amount: decimalToNumber(payment.amount),
        date: formatDate(payment.date),
      })),
    };
  }

  const invoice = invoices.find((entry) => entry.id === invoiceId);

  if (!invoice) {
    return null;
  }

  const repair = repairs.find((entry) => entry.id === invoice.repairId);
  const customer = customers.find((entry) => entry.id === invoice.customerId);
  const vehicle = vehicles.find((entry) => entry.id === repair?.vehicleId);
  const lines = getRepairLines(invoice.repairId);

  return {
    id: invoice.id,
    number: invoice.number,
    repairNumber: repair?.number ?? "-",
    customerId: invoice.customerId,
    customerName: customer?.name ?? "-",
    customerAddress: customer?.address ?? "-",
    vehiclePlate: vehicle?.plateNumber ?? "-",
    vehicleLabel: `${vehicle?.brand ?? ""} ${vehicle?.model ?? ""}`.trim(),
    status: invoice.status,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    total: invoice.total,
    remaining: invoice.total - invoice.paidAmount,
    lines,
    payments: getInvoicePayments(invoice.id),
  };
}

export async function listCustomerReceipts(): Promise<CustomerReceiptListItem[]> {
  if (await getDbAvailability()) {
    const payments = await db.customerPayment.findMany({
      include: { invoice: true, customer: true },
      orderBy: { date: "desc" },
    });

    return payments.map((payment) => ({
      id: payment.id,
      reference: payment.reference ?? "-",
      customerName: payment.customer.name,
      invoiceNumber: payment.invoice.number,
      method: payment.method,
      amount: decimalToNumber(payment.amount),
      date: formatDate(payment.date),
    }));
  }

  return customerPayments.map((payment) => {
    const invoice = invoices.find((entry) => entry.id === payment.invoiceId);
    const customer = customers.find((entry) => entry.id === invoice?.customerId);

    return {
      id: payment.id,
      reference: payment.reference,
      customerName: customer?.name ?? "-",
      invoiceNumber: invoice?.number ?? "-",
      method: payment.method,
      amount: payment.amount,
      date: payment.date,
    };
  });
}

export async function listSupplierPayments(): Promise<SupplierPaymentListItem[]> {
  if (await getDbAvailability()) {
    const payments = await db.supplierPayment.findMany({
      include: { purchaseOrder: true, supplier: true },
      orderBy: { date: "desc" },
    });

    return payments.map((payment) => ({
      id: payment.id,
      reference: payment.reference ?? "-",
      supplierName: payment.supplier.name,
      purchaseNumber: payment.purchaseOrder.number,
      method: payment.method,
      amount: decimalToNumber(payment.amount),
      date: formatDate(payment.date),
    }));
  }

  return supplierPayments.map((payment) => {
    const purchase = purchases.find((entry) => entry.id === payment.purchaseId);
    const supplier = suppliers.find((entry) => entry.id === purchase?.supplierId);

    return {
      id: payment.id,
      reference: payment.reference,
      supplierName: supplier?.name ?? "-",
      purchaseNumber: purchase?.number ?? "-",
      method: payment.method,
      amount: payment.amount,
      date: payment.date,
    };
  });
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const repairsList = await listRepairOrders();
  const invoicesList = await listInvoices();
  const receipts = await listCustomerReceipts();
  const purchasesList = await listPurchaseOrders();
  const stats = await getReferenceStats();
  const monthlySales = repairsList.reduce((sum, repair) => sum + repair.total, 0);
  const monthlyPurchases = purchasesList.reduce((sum, purchase) => sum + purchase.total, 0);

  return {
    metrics: [
      { label: "Réparations", value: String(repairsList.filter((repair) => repair.status === "En cours").length), meta: "En cours", tone: "primary" },
      { label: "Factures", value: String(invoicesList.filter((invoice) => invoice.remaining > 0).length).padStart(2, "0"), meta: "En attente", tone: "warning" },
      { label: "Clients débiteurs", value: money(stats.customerBalance), meta: "À encaisser", tone: "neutral" },
      { label: "Fournisseurs", value: money(stats.supplierBalance), meta: "À payer", tone: "neutral" },
      { label: "Stock bas", value: String(stats.lowStockCount).padStart(2, "0"), meta: "Alertes", tone: "danger" },
      { label: "Ventes (M)", value: money(monthlySales), meta: "Ce mois", tone: "success" },
      { label: "Achats (M)", value: money(monthlyPurchases), meta: "Ce mois", tone: "warning" },
    ],
    activity: [
      ...repairsList.slice(0, 2).map((repair) => ({
        id: repair.id,
        type: "BR",
        reference: repair.number,
        label: repair.customerName,
        status: repair.status,
        amount: money(repair.total),
      })),
      ...receipts.slice(0, 1).map((receipt) => ({
        id: receipt.id,
        type: "ENC",
        reference: receipt.reference,
        label: `${receipt.customerName} (${receipt.method})`,
        status: "Validé",
        amount: money(receipt.amount),
      })),
      ...invoicesList.slice(0, 1).map((invoice) => ({
        id: invoice.id,
        type: "FAC",
        reference: invoice.number,
        label: invoice.customerName,
        status: invoice.status,
        amount: money(invoice.total),
      })),
    ].slice(0, 4),
    alerts: (await listProducts())
      .filter((product) => product.stockOnHand <= product.minimumStock)
      .map((product) => ({
        sku: product.sku,
        name: product.name,
        stock: `${product.stockOnHand} unité${product.stockOnHand > 1 ? "s" : ""}`,
        threshold: String(product.minimumStock),
      })),
  };
}

export async function listDeliveryNotes(): Promise<DeliveryNoteListItem[]> {
  return deliveryNotes.map((delivery) => ({
    id: delivery.id,
    number: delivery.number,
    customerName: customers.find((customer) => customer.id === delivery.customerId)?.name ?? "-",
    vehiclePlate: vehicles.find((vehicle) => vehicle.id === delivery.vehicleId)?.plateNumber ?? "-",
    status: delivery.status,
    date: delivery.date,
    stockLinked: delivery.stockLinked,
  }));
}

export async function getDeliveryNote(deliveryId: string): Promise<DeliveryNoteDetail | null> {
  const delivery = deliveryNotes.find((entry) => entry.id === deliveryId);

  if (!delivery) {
    return null;
  }

  const vehicle = vehicles.find((entry) => entry.id === delivery.vehicleId);

  return {
    id: delivery.id,
    number: delivery.number,
    customerId: delivery.customerId,
    customerName: customers.find((customer) => customer.id === delivery.customerId)?.name ?? "-",
    vehicleId: delivery.vehicleId,
    vehiclePlate: vehicle?.plateNumber ?? "-",
    vehicleLabel: `${vehicle?.brand ?? ""} ${vehicle?.model ?? ""}`.trim(),
    status: delivery.status,
    date: delivery.date,
    stockLinked: delivery.stockLinked,
    lines: deliveryNoteLines
      .filter((line) => line.deliveryId === delivery.id)
      .map((line) => ({
        id: line.id,
        productId: line.productId,
        description: line.description,
        quantity: line.quantity,
      })),
  };
}

export async function getReportsOverview(): Promise<ReportsOverview> {
  const repairsList = await listRepairOrders();
  const invoicesList = await listInvoices();
  const purchasesList = await listPurchaseOrders();
  const stock = await getStockOverview();
  const customerBalance = customers.reduce((total, customer) => total + getCustomerBalance(customer.id), 0);
  const supplierBalance = suppliers.reduce((total, supplier) => total + getSupplierBalance(supplier.id), 0);

  return {
    summary: [
      {
        id: "sales",
        title: "Ventes atelier",
        value: money(repairsList.reduce((sum, repair) => sum + repair.total, 0)),
        hint: "Montants agrégés des bons de réparation suivis.",
      },
      {
        id: "purchases",
        title: "Achats pièces",
        value: money(purchasesList.reduce((sum, purchase) => sum + purchase.total, 0)),
        hint: "Total des bons d'achat suivis dans l'atelier.",
      },
      {
        id: "receivables",
        title: "Clients débiteurs",
        value: money(customerBalance),
        hint: "Montant restant à encaisser sur les factures émises.",
      },
      {
        id: "payables",
        title: "Fournisseurs à payer",
        value: money(supplierBalance),
        hint: "Montant restant dû sur les bons d'achat fournisseurs.",
      },
      {
        id: "stock",
        title: "Stock actuel",
        value: money(products.reduce((sum, product) => sum + product.purchasePrice * product.stockOnHand, 0)),
        hint: "Valorisation stock à prix d'achat.",
      },
      {
        id: "open-invoices",
        title: "Factures impayées",
        value: String(invoicesList.filter((invoice) => invoice.remaining > 0).length),
        hint: "Nombre de factures encore non soldées.",
      },
    ],
    groups: [
      { id: "sales-period", title: "Ventes par période", description: "Comparer les montants atelier émis et facturés sur une plage donnée." },
      { id: "purchases-period", title: "Achats par période", description: "Suivre les achats de pièces, les statuts de réception et les restes fournisseurs." },
      { id: "stock-movements", title: "Mouvements de stock", description: `Analyser ${stock.movements.length} mouvements atelier: entrées, sorties et ajustements.` },
      { id: "vehicle-history", title: "Historique des réparations par camion", description: "Regrouper les interventions atelier par immatriculation pour le suivi du parc." },
      { id: "unpaid-invoices", title: "Factures impayées", description: "Identifier les factures ouvertes, les restes à encaisser et les clients à relancer." },
      { id: "supplier-balances", title: "Fournisseurs à payer", description: "Suivre les restes sur bons d'achat reçus et les paiements déjà enregistrés." },
    ],
  };
}

export async function getSettingsOverview(): Promise<SettingsOverview> {
  return {
    workshop: {
      appName: "Atelier",
      workshopName: "Garage Nord Express",
      workshopId: "99420-MA",
      location: "Casablanca, Maroc",
      currency: "DHs",
    },
    sequences: [
      { label: "Bons d'achat", current: "BA-000018" },
      { label: "Bons de livraison", current: "BL-000007" },
      { label: "Bons de réparation", current: "BR-000042" },
      { label: "Factures", current: "FAC-000036" },
      { label: "Encaissements clients", current: "ENC-0011" },
      { label: "Paiements fournisseurs", current: "PAY-000009" },
    ],
    roles: ["OWNER", "WORKSHOP_MANAGER"],
  };
}

export async function getReferenceStats() {
  if (await getDbAvailability()) {
    const [customerCount, vehicleCount, supplierCount, productCount, serviceCount, dbCustomers, dbSuppliers, dbProducts] = await Promise.all([
      db.customer.count(),
      db.vehicle.count(),
      db.supplier.count(),
      db.product.count(),
      db.service.count(),
      db.customer.findMany({ include: { invoices: { select: { total: true } }, customerPayments: { select: { amount: true } } } }),
      db.supplier.findMany({ include: { purchaseOrders: { select: { total: true } }, supplierPayments: { select: { amount: true } } } }),
      db.product.findMany({ select: { purchasePrice: true, minimumStock: true, stockMovements: { select: { quantity: true } } } }),
    ]);

    const customerBalance = dbCustomers.reduce(
      (total, customer) =>
        total +
        customer.invoices.reduce((sum, invoice) => sum + decimalToNumber(invoice.total), 0) -
        customer.customerPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      0,
    );

    const supplierBalance = dbSuppliers.reduce(
      (total, supplier) =>
        total +
        supplier.purchaseOrders.reduce((sum, order) => sum + decimalToNumber(order.total), 0) -
        supplier.supplierPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      0,
    );

    const stockValue = dbProducts.reduce((total, product) => {
      const stockOnHand = product.stockMovements.reduce((sum, movement) => sum + decimalToNumber(movement.quantity), 0);
      return total + decimalToNumber(product.purchasePrice) * stockOnHand;
    }, 0);

    const lowStockCount = dbProducts.filter((product) => {
      const stockOnHand = product.stockMovements.reduce((sum, movement) => sum + decimalToNumber(movement.quantity), 0);
      return stockOnHand <= decimalToNumber(product.minimumStock);
    }).length;

    return {
      customerCount,
      vehicleCount,
      supplierCount,
      productCount,
      serviceCount,
      customerBalance,
      supplierBalance,
      stockValue,
      lowStockCount,
    };
  }

  const customerBalance = customers.reduce((total, customer) => total + getCustomerBalance(customer.id), 0);
  const supplierBalance = suppliers.reduce((total, supplier) => total + getSupplierBalance(supplier.id), 0);
  const stockValue = products.reduce((total, product) => total + product.purchasePrice * product.stockOnHand, 0);

  return {
    customerCount: customers.length,
    vehicleCount: vehicles.length,
    supplierCount: suppliers.length,
    productCount: products.length,
    serviceCount: services.length,
    customerBalance,
    supplierBalance,
    stockValue,
    lowStockCount: products.filter((product) => product.stockOnHand <= product.minimumStock).length,
  };
}

export async function getStockOverview(): Promise<StockOverview> {
  const movements = stockMovements.map((movement) => {
    const product = products.find((entry) => entry.id === movement.productId);

    return {
      id: movement.id,
      productId: movement.productId,
      productName: product?.name ?? "-",
      sku: product?.sku ?? "-",
      type: movement.type,
      quantity: movement.quantity,
      unitCost: movement.unitCost,
      reference: movement.reference,
      notes: movement.notes,
      date: movement.date,
    };
  });

  return {
    totals: {
      inboundCount: movements.filter((movement) => movement.type === "Entrée").length,
      outboundCount: movements.filter((movement) => movement.type === "Sortie").length,
      adjustmentCount: movements.filter((movement) => movement.type === "Ajustement").length,
      lowStockCount: products.filter((product) => product.stockOnHand <= product.minimumStock).length,
    },
    movements,
  };
}

export async function listPurchaseOrders(): Promise<PurchaseOrderListItem[]> {
  if (await getDbAvailability()) {
    const orders = await db.purchaseOrder.findMany({
      include: { supplier: true, supplierPayments: true },
      orderBy: { orderDate: "desc" },
    });

    return orders.map((purchase) => ({
      id: purchase.id,
      number: purchase.number,
      supplierName: purchase.supplier.name,
      status: statusLabel(purchase.status),
      date: formatDate(purchase.orderDate),
      total: decimalToNumber(purchase.total),
      remaining: decimalToNumber(purchase.total) - purchase.supplierPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
    }));
  }

  return purchases.map((purchase) => ({
    id: purchase.id,
    number: purchase.number,
    supplierName: suppliers.find((supplier) => supplier.id === purchase.supplierId)?.name ?? "-",
    status: purchase.status,
    date: purchase.date,
    total: purchase.total,
    remaining: purchase.total - purchase.paidAmount,
  }));
}

export async function getPurchaseOrder(purchaseId: string): Promise<PurchaseOrderDetail | null> {
  if (await getDbAvailability()) {
    const purchase = await db.purchaseOrder.findUnique({
      where: { id: purchaseId },
      include: {
        supplier: true,
        lines: { include: { product: true } },
        supplierPayments: true,
      },
    });

    if (!purchase) {
      return null;
    }

    const movements = await db.stockMovement.findMany({
      where: { referenceType: "PURCHASE_ORDER", referenceId: purchase.id },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });

    return {
      id: purchase.id,
      number: purchase.number,
      supplierId: purchase.supplierId,
      supplierName: purchase.supplier.name,
      supplierPhone: purchase.supplier.phone ?? "-",
      supplierAddress: purchase.supplier.address ?? "-",
      status: statusLabel(purchase.status),
      date: formatDate(purchase.orderDate),
      total: decimalToNumber(purchase.total),
      remaining: decimalToNumber(purchase.total) - purchase.supplierPayments.reduce((sum, payment) => sum + decimalToNumber(payment.amount), 0),
      receivedLabel: purchase.status === "RECEIVED" ? "Réception confirmée en stock" : "En attente de réception complète",
      lines: purchase.lines.map((line) => ({
        id: line.id,
        productId: line.productId,
        sku: line.product.sku,
        productName: line.product.name,
        quantity: decimalToNumber(line.quantity),
        unitPrice: decimalToNumber(line.unitPrice),
        lineTotal: decimalToNumber(line.lineTotal),
      })),
      movements: movements.map((movement) => ({
        id: movement.id,
        productName: movement.product.name,
        quantity: `${decimalToNumber(movement.quantity) > 0 ? "+" : ""}${decimalToNumber(movement.quantity)}`,
        date: formatDateTime(movement.createdAt),
      })),
    };
  }

  const purchase = purchases.find((entry) => entry.id === purchaseId);

  if (!purchase) {
    return null;
  }

  const supplier = suppliers.find((entry) => entry.id === purchase.supplierId);

  if (!supplier) {
    return null;
  }

  const lines = purchaseLines
    .filter((line) => line.purchaseId === purchase.id)
    .map((line) => {
      const product = products.find((entry) => entry.id === line.productId);

      return {
        id: line.id,
        productId: line.productId,
        sku: product?.sku ?? "-",
        productName: product?.name ?? "-",
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.quantity * line.unitPrice,
      };
    });

  const movements = stockMovements
    .filter((movement) => movement.reference === purchase.number)
    .map((movement) => ({
      id: movement.id,
      productName: products.find((entry) => entry.id === movement.productId)?.name ?? "-",
      quantity: `${movement.quantity > 0 ? "+" : ""}${movement.quantity}`,
      date: movement.date,
    }));

  return {
    id: purchase.id,
    number: purchase.number,
    supplierId: supplier.id,
    supplierName: supplier.name,
    supplierPhone: supplier.phone,
    supplierAddress: supplier.address,
    status: purchase.status,
    date: purchase.date,
    total: purchase.total,
    remaining: purchase.total - purchase.paidAmount,
    receivedLabel: purchase.status === "Reçu" ? "Réception confirmée en stock" : "En attente de réception complète",
    lines,
    movements,
  };
}

export function money(value: number) {
  return formatCurrency(value);
}
