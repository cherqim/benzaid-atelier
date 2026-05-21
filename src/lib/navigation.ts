import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BanknoteArrowDown,
  BanknoteArrowUp,
  Boxes,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  Gauge,
  Hammer,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Wrench,
} from "lucide-react";

export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  group?: string;
};

export const navigationItems: NavigationItem[] = [
  { label: "Tableau de bord", href: "/dashboard", icon: Gauge },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Camions", href: "/camions", icon: Truck },
  { label: "Fournisseurs", href: "/fournisseurs", icon: ShoppingCart },
  { label: "Pièces / Stock", href: "/pieces", icon: Boxes },
  { label: "Services", href: "/services", icon: Hammer, group: "Opérations" },
  { label: "Stock", href: "/stock", icon: Activity, group: "Opérations" },
  { label: "Bons d'achat", href: "/bons-achats", icon: ClipboardList, group: "Opérations" },
  { label: "Bons de livraison", href: "/bons-livraisons", icon: FileText, group: "Opérations" },
  { label: "Bons de réparation", href: "/bons-reparations", icon: Wrench, group: "Opérations" },
  { label: "Factures", href: "/factures", icon: FileSpreadsheet, group: "Opérations" },
  { label: "Encaissements clients", href: "/encaissements-clients", icon: BanknoteArrowUp, group: "Finance" },
  { label: "Paiements fournisseurs", href: "/paiements-fournisseurs", icon: BanknoteArrowDown, group: "Finance" },
  { label: "Rapports", href: "/rapports", icon: FileSpreadsheet, group: "Système" },
  { label: "Paramètres", href: "/parametres", icon: Settings, group: "Système" },
];
