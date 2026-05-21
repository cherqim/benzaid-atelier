# Atelier Design System

This file is the source of truth for the app's visual identity. All screens, components, documents, and future design work must stay aligned with these tokens and rules.

## Product Tone

- Industrial, precise, and operational
- Premium back-office software, not consumer SaaS
- Desktop-first and data-dense
- Clear, high-contrast, and print-aware
- Serious and trustworthy, never playful

## Core Rules

- Visual identity must remain consistent across the whole app.
- Use the same component shapes, spacing rhythm, and status language everywhere.
- Prefer white and warm neutral surfaces with dark text.
- Use accent colors strategically, not decoratively.
- Tables and forms are primary UI surfaces and must remain compact and readable.
- All monetary values are displayed in `DHs`.
- Document pages must feel like printable workshop paperwork, not marketing pages.

## Color Tokens

```text
Background:            #faf9f7
Surface:               #ffffff
Surface low:           #f4f3f1
Surface container:     #efeeec
Surface high:          #e9e8e6
Surface highest:       #e3e2e0
Foreground:            #1a1c1b
Foreground muted:      #42474b
Outline:               #72787c
Outline soft:          #c2c7cc

Primary:               #012535
Primary container:     #1b3b4b
Primary soft:          #abcbdf

Secondary:             #a04100
Secondary container:   #fc7728
Secondary soft:        #ffdbcb

Tertiary:              #172333
Tertiary container:    #2d384a

Success:               #2f6f44
Success soft:          #d9f2df
Warning:               #a04100
Warning soft:          #ffdbcb
Danger:                #ba1a1a
Danger soft:           #ffdad6
```

## Typography

- Primary font family: `Inter`
- Numeric values: use tabular figures where possible

```text
Display large:   48 / 56 / 700
Headline large:  32 / 40 / 600
Headline medium: 24 / 32 / 600
Body large:      18 / 28 / 400
Body medium:     16 / 24 / 400
Body small:      14 / 20 / 400
Label medium:    12 / 16 / 600 / tracking 0.05em
```

## Spacing And Shape

- Base unit: `8px`
- Sidebar width: `260px`
- Desktop page padding: `32px`
- Standard content gutter: `16px`
- Inputs and buttons: `4px` radius
- Cards: `8px` radius
- Status badges: `2px` to `9999px` depending on context, but visually compact

## Component Rules

### Cards

- White or warm-neutral surfaces
- Thin low-contrast border
- Short shadow only when needed for overlays

### Buttons

- Primary: petroleum blue background, white text
- Secondary: white/transparent with border
- Warning or critical actions use safety orange or muted red only when necessary

### Tables

- Sticky or visually strong headers
- Compact rows
- Strong horizontal scanning
- Right-align all currency columns
- Use subtle separators, not heavy boxes

### Forms

- Labels always visible
- Use clear sections and grouped blocks
- Validation must feel operational and direct

### Statuses

Use the same status chips across all modules:

- `Brouillon`
- `Validé`
- `Reçu`
- `En cours`
- `Terminé`
- `Facturé`
- `Émise`
- `Partiellement payée`
- `Payée`
- `Annulée`
- `Stock bas`

## Document Rules

Printable documents must follow these constraints:

- A4-friendly proportions
- Strong workshop header and legal identity area
- Tabular rows with clean totals area
- Signature-ready footer zone
- French labels
- Monetary blocks in `DHs`

## UX Rules

- The app is desktop-first. Optimize for office and workshop desks, not phones.
- Keep navigation fixed and predictable.
- Favor dense pages with fast scanning over oversized cards.
- Never introduce unrelated visual themes per module.
- New components must be composed from existing tokens first.
