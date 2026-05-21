export const dashboardMetrics = [
  { label: "Réparations", value: "12", tone: "primary", meta: "En cours" },
  { label: "Factures", value: "08", tone: "warning", meta: "En attente" },
  { label: "Clients débiteurs", value: "42.500 DHs", tone: "neutral", meta: "À encaisser" },
  { label: "Fournisseurs", value: "18.200 DHs", tone: "neutral", meta: "À payer" },
  { label: "Stock bas", value: "05", tone: "danger", meta: "Alertes" },
  { label: "Ventes (M)", value: "125K DHs", tone: "success", meta: "Ce mois" },
  { label: "Achats (M)", value: "64K DHs", tone: "warning", meta: "Ce mois" },
] as const;

export const recentActivity = [
  { type: "BR", reference: "#BR-8821", label: "Soc. Logistique Atlas", status: "En cours", amount: "5,420 DHs" },
  { type: "ENC", reference: "#ENC-4412", label: "Garage Nord", status: "Validé", amount: "12,000 DHs" },
  { type: "FAC", reference: "#FAC-2023-0102", label: "Transport Express S.A.", status: "Brouillon", amount: "8,900 DHs" },
  { type: "STK", reference: "#ENT-991", label: "Fournisseur AutoMaroc", status: "Complété", amount: "2,150 DHs" },
] as const;

export const lowStockItems = [
  { sku: "SKU-BRK-8921", name: "Plaquettes de frein - AV", stock: "2 unités", threshold: "5" },
  { sku: "SKU-BEL-0019", name: "Courroie d'Alternateur", stock: "0 unité", threshold: "4" },
] as const;

export const moduleTableRows = {
  clients: [
    ["CLI-001", "Transport Rahali", "+212 600 10 20 30", "3 camions", "12.500 DHs"],
    ["CLI-002", "Logistique Nord", "+212 655 88 77 11", "5 camions", "0 DHs"],
  ],
  camions: [
    ["12-A-98432", "Volvo", "FH16 750", "Transport Rahali", "4 interventions"],
    ["45-B-11204", "Renault", "T High", "Logistique Nord", "1 intervention"],
  ],
  fournisseurs: [
    ["FRN-001", "Auto Maroc Distribution", "Casablanca", "18.200 DHs", "2 bons reçus"],
    ["FRN-002", "Pièces Atlas", "Tanger", "3.400 DHs", "1 bon validé"],
  ],
  pieces: [
    ["SKU-BRK-8921", "Plaquettes de frein - AV", "850 DHs", "1,120 DHs", "2 unités"],
    ["SKU-FLT-2201", "Filtre à Huile - Premium", "120 DHs", "210 DHs", "42 unités"],
  ],
} as const;
