# Atelier Architecture

## Goal

Build a truck workshop operations app for one workshop with:

- clients
- vehicles
- suppliers
- parts stock
- purchase orders
- delivery notes
- repair orders
- invoices derived from repair orders
- customer receipts
- supplier payments
- reporting exports

This is workshop accounting, not full company accounting.

## Domain Boundaries

### Reference data

- `customers`
- `vehicles`
- `suppliers`
- `products`
- `services`
- `users`

### Operational documents

- `purchase_orders`
- `delivery_notes`
- `repair_orders`
- `invoices`

### Financial tracking

- `customer_payments`
- `supplier_payments`

### Stock

- `stock_movements`

## Non-Negotiable Invariants

- Stock is derived from `stock_movements`, not maintained by scattered counters.
- A received purchase order adds stock.
- A validated repair order removes stock for product lines.
- A repair order generates at most one invoice.
- Customer balance = issued invoices minus customer payments.
- Supplier balance = received purchases minus supplier payments.
- Validated documents are not freely editable.
- Cancellation must preserve traceability.

## Application Structure

```text
src/
  app/
    (auth)/
    (dashboard)/
  components/
    documents/
    layout/
    modules/
    ui/
  lib/
    data/
    domain/
    formatting/
    navigation/
    validation/
  types/
prisma/
docs/
```

## Build Strategy

1. Lock the visual system
2. Build app shell
3. Define Prisma schema
4. Build reference modules
5. Build stock engine
6. Build purchase orders
7. Build repair orders
8. Build invoice derivation
9. Build payments
10. Build reports and exports

## Page Strategy

- Use route groups to separate auth from dashboard routes.
- Keep pages thin and push data shaping into `lib/` and future server actions.
- Shared dashboards and document surfaces belong in reusable components.

## Data Strategy

- Use Prisma as the single schema source of truth.
- Seed enough workshop sample data to exercise tables and cards.
- Keep IDs opaque and rely on document numbers for user-facing references.

## Status Model

### Purchase order

- `DRAFT`
- `VALIDATED`
- `RECEIVED`
- `CANCELLED`

### Repair order

- `DRAFT`
- `IN_PROGRESS`
- `COMPLETED`
- `INVOICED`
- `CANCELLED`

### Delivery note

- `DRAFT`
- `VALIDATED`
- `DELIVERED`
- `CANCELLED`

### Invoice

- `DRAFT`
- `ISSUED`
- `PARTIALLY_PAID`
- `PAID`
- `CANCELLED`

## V1 Scope Exclusions

- full legal accounting
- tax engine and VAT workflows
- labor-hour estimation
- multi-workshop support
- miscellaneous workshop expenses
- workforce scheduling
- bay occupancy planning
