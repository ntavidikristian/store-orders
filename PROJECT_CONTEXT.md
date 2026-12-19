# Langano Form — project context

This document captures the product requirements and design decisions agreed so far. Read it before making user-facing changes or starting a future session on this project.

## Product purpose

Langano Form is a Greek-language order form for Langano Espresso Bar. It lets a user choose products and quantities, review the order, then preview and download a PDF.

Keep the current scope simple:

- Product orders have no prices or totals.
- A product can be ordered by package (`Κιβώτιο` / `Κιβώτια`), by unit (`Τεμάχιο` / `Τεμάχια`), or by both.
- Quantities are entered directly as non-negative whole numbers.
- Store name and delivery date are required order details; both also appear in the PDF.
- The PDF has no prices or totals.
- The product catalog is currently a local JSON file; do not assume there is a backend.

## Current behavior and architecture

- `public/products.json` is the current catalog, transcribed from the user's order-form image. The app fetches `/products.json` and validates its shape through `ProductCatalogService`.
- `Product.orderTypes` uses the values `package` and `unit`. `category` may remain in catalog data, but **do not show product categories on the cards**.
- `App` owns catalog loading, quantity state, selected-order derivation, and opening the review dialog.
- Product list and card are separate components. Keep product-specific rendering and quantity controls in the card component.
- The review dialog shows the selected product/quantity lines, creates a PDF with jsPDF, embeds the local Noto Sans Greek font, displays a preview, and offers a download. When file-based Web Share is supported, it also offers sharing the PDF through the device share sheet so the user can choose an email app.
- The PDF must render Greek correctly. The font is under `public/fonts/`; its OFL license is `public/fonts/OFL.txt`.

Useful files:

- `src/app/app.ts`, `src/app/app.html`, `src/app/app.scss` — page state, shell, hero and footer.
- `src/app/models/product.model.ts` — product, order, and quantity types.
- `src/app/services/product-catalog.service.ts` — catalog loading and validation.
- `src/app/components/product-list/` — catalog list.
- `src/app/components/product-card/` — individual product and quantity inputs.
- `src/app/components/order-review-dialog/` — order review and PDF preview.
- `src/app/services/order-pdf.service.ts` — PDF generation.
- `src/styles.scss` — Angular Material M3 theme palettes.

## Visual and interaction decisions

- The UI language is Greek; use Greek labels and messages for user-facing text.
- Brand direction comes from Langano Espresso Bar: deep espresso brown, caramel/amber, warm cream, and green accents.
- The header/intro and order footer are dark espresso bands; the catalog background is warm and light.
- Product cards should be white to stand apart from the catalog background. A selected card may keep its warmer highlighted treatment.
- Do not display category labels on product cards, even when the data has a category.
- Display product names in uppercase on cards, in order review, and in the PDF; keep the catalog's stored names unchanged.
- Package fields use a box icon and amber accents; unit fields use a shopping-bag icon and green accents.
- Show a clear-all action when there are selected quantities; clearing returns all fields to blank.
- The clear-all action resets product quantities only; it must preserve the store name and delivery date.
- The store-name field uses browser-native organization autocomplete. The delivery date defaults to the next weekday (Monday–Friday); public holidays are not currently excluded.
- Use Angular Material's datepicker for the delivery date and keep its locale Greek (`el-GR`).
- Keep the order review action visually clear, including its disabled state.
- Preserve the responsive layout. Mobile layouts have been checked down to 320px; avoid horizontal overflow. Quantity fields should stack into a responsive grid, and the footer should not obscure the catalog when no order is selected.
- Use Angular Material components and the existing jsPDF dependency rather than adding replacements.

## Development and validation

The project uses Angular 22, Angular Material 22 (M3 theming), TypeScript, and Vitest.

```bash
npm start
npm run build
npm test -- --watch=false
```

Use a Node.js version supported by the installed Angular CLI (at least Node 22.22.3 or Node 24.15.0).

The production build currently succeeds but warns that the initial bundle is about 575 kB, above the configured 500 kB warning budget. It also reports existing CommonJS dependencies from the PDF rendering stack. These warnings are not blockers for ordinary UI changes.

## Decisions captured from earlier requests

1. Use Langano's coffee-bar branding as the basis for the Angular Material theme.
2. Build an order form with separate product components, a local JSON catalog for now, and PDF review/download.
3. Keep the interface Greek; quantities are typed directly; the PDF contains only products and quantities.
4. Improve the mobile layout, especially the quantity controls and footer behavior.
5. Move toward a darker, more expressive espresso-and-caramel palette with green accents.
6. Add distinct icons for package and unit quantity inputs.
7. Make product cards white for contrast and hide category labels.
