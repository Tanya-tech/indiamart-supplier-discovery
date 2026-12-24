# Reusable UI components

This folder contains the small, reusable React component set used by the supplier discovery screen.

## Open the visual catalog

Run the app, then open `/?ui-kit` on the local site. The catalog lets you inspect the shared header, search and location controls, chips, buttons, supplier cards, preview card, dialog, empty state, and bottom navigation. Several controls can be changed directly to preview selected and open states.

## Import components

```jsx
import {
  ActionButton,
  BottomNavigation,
  FilterChip,
  LocationSelector,
  ProductSearchField,
  SupplierCard,
} from './components/ui.jsx';
```

`src/design-tokens.css` holds the core color, spacing, radius, and shadow values as CSS custom properties. Shared components are in `ui.jsx`; the working preview is `ComponentCatalog.jsx`.

## Component props

- `ActionButton`: `variant="primary" | "outline"`, plus regular button props.
- `FilterChip`: `active`, `onClick`, optional `leading`, and child label.
- `LocationSelector`: current `value`, optional `displayValue`, string `options`, and `onChange`.
- `ProductSearchField`: controlled `value` and `onChange`.
- `SegmentedControl`: selected `value`, `{ value, label, icon }[]` options, and `onChange`.
- `SupplierCard`: `supplier`, `selected`, and `onSelect`, `onDetails`, `onEnquiry` callbacks.
- `SupplierPreviewCard`: `supplier`, `onClose`, `onDetails`, and `onEnquiry` callbacks.
- `BottomNavigation`: `active` item label and optional `onChange` callback.
- `VerifiedBadge`, `Rating`, `Modal`, and `EmptyState`: small display components for common states.

Use real supplier data passed in as props. Keep search, filtering, selection, and navigation state in the screen that owns the flow; components should display state and call their callbacks.
