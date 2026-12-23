# IndiaMART Buyer App — visual guide

This guide collects the visual direction for the supplier discovery prototype in one place. It is written for a designer or student who may want to change the screens, colors, spacing, or components later.

The attached IndiaMART screenshots are **visual references**, not a complete specification of the prototype. They show familiar app patterns for search, location, suppliers, enquiries, and messages. The prototype uses those patterns for a Bengaluru supplier map with sample data; it does not reproduce all of the pictured flows.

## Reference screens

These supplied screenshots are included here so the team can refer to them from the repository.

### Search and supplier results

The first reference shows product search, location and category chips, supplier results, and the current IndiaMART style cues.

![Search and supplier results reference](references/search-and-supplier-results.jpg)

### Location and best price

The second reference shows location selection and the product requirement / best price flow.

![Location and best price reference](references/location-and-best-price.jpg)

### Seller and enquiry

The third reference shows seller information, supplier credibility details, and an enquiry conversation.

![Seller and enquiry reference](references/seller-and-enquiry.jpg)

### Messages and supplier chat

The fourth reference shows the message list and a supplier chat.

![Messages and supplier chat reference](references/messages-and-supplier-chat.jpg)

## Design principles

1. **Keep it recognizably IndiaMART.** Use teal for the app header and search controls, indigo for selected navigation and important actions, and familiar supplier trust details such as verified status and ratings.
2. **Make the next step easy to spot.** Search, location, filters, map/list switching, supplier details, and enquiry actions should be easy to find with one thumb.
3. **Show useful business facts first.** Lead with supplier name, location, verification, rating, and the product being offered. Keep sample data clearly identified as sample data.
4. **Let the map support the results.** The map should make geographic spread and clusters clear. Selecting a marker should reveal a supplier card without hiding the map entirely.
5. **Keep mobile controls comfortable.** Use clear labels, high contrast, and touch targets around 44 px where space allows.

## Color palette

The values below are practical prototype tokens sampled from the references and current UI. They are **visual estimates for this project**, not a claim that these are IndiaMART’s official brand specifications.

| Token | Suggested value | Use |
| --- | --- | --- |
| `brand-teal` | `#009F91` | App header, search area, primary discovery accents |
| `brand-teal-dark` | `#007E72` | Teal icons and pressed states |
| `brand-teal-soft` | `#DDF3F0` | Location chip, gentle selected surfaces |
| `brand-indigo` | `#292579` | Active bottom-nav item, key headings, outlines |
| `brand-indigo-action` | `#34368F` | Strong actions and selected map markers when needed |
| `text-primary` | `#20212B` | Main copy and supplier names |
| `text-secondary` | `#666A76` | Supporting copy, metadata, inactive navigation |
| `surface` | `#FFFFFF` | Cards and primary content |
| `surface-muted` | `#F4F5F7` | Page background and quiet sections |
| `border` | `#E1E3E8` | Dividers, inputs, and card boundaries |
| `rating-gold` | `#F2A900` | Star rating |
| `verified-green` | `#0A9A82` | Verification indicator |

### Color usage

- Keep the top app bar and product search area in a continuous teal band.
- Put the location chip and supplier discovery content on a white surface, as in the reference.
- Use indigo to mark the current bottom-navigation destination and for important secondary actions.
- Reserve bright teal for the main enquiry action, map pins, and meaningful discovery cues. Avoid making every button teal.
- Use white text on filled teal or indigo controls. Check contrast before using small text on pale fills.

## Typography and layout

- Use a simple sans-serif family. The current prototype uses DM Sans for UI copy and Manrope for headings; the system font stack is an acceptable lightweight fallback.
- Screen titles: bold, around 24–28 px on a phone.
- Section headings: semibold or bold, around 18–22 px.
- Body text: 14–16 px. Metadata and helper text should generally stay at 12 px or larger.
- Keep phone screen side padding near 16 px. Use consistent 8 px spacing steps for gaps and padding.
- Use rounded search fields, pill-shaped location and filter chips, and lightly rounded supplier cards. Avoid heavy shadows; use a light border and a small shadow only when an element floats above the map.
- Keep the bottom navigation fixed to the bottom edge, with five evenly spaced destinations and both an icon and text label.

## Component guide

| Component | Appearance | Behavior and content |
| --- | --- | --- |
| **App header** | Teal band, menu icon at left, supplied IndiaMART logo, notification bell at right | Stays visually compact. Use the real supplied logo asset rather than recreating its wordmark with text. |
| **Product search** | White rounded field inside the teal band; teal search, camera, and microphone icons | Shows the current query, supports editing and clearing, and keeps photo / voice affordances visually separate. This prototype does not request microphone or camera permission. |
| **Location selector** | Soft teal pill on white with a location icon, city name, and chevron | Opens a list of sample Bengaluru areas. A future “Near me” action should ask for location access only after the buyer taps it. |
| **Supplier heading** | Dark indigo title and one quiet supporting line | Name the result area, for example “Suppliers near Bengaluru,” followed by a short description. |
| **Filter chips** | Rounded outline chips; selected chip has a pale indigo fill and stronger type | Show selected state clearly. Keep horizontal scrolling available on narrow phones. Filters update both list results and map markers. |
| **Map / list switch** | Compact two-option control with a clear active state | Switches between the geographic overview and supplier list while retaining query and filters. |
| **Map canvas** | Light, low-contrast map with attribution visible | Frame the current city and visible suppliers. Cluster nearby points at low zoom; show individual pins at closer zoom. Don’t use map labels or imagery that compete with the supplier markers. |
| **Supplier marker** | Teal location marker; indigo or outlined treatment for the selected supplier | Selecting a marker opens the matching preview card. A cluster shows the number of suppliers and zooms or expands when selected. |
| **Supplier preview card** | White floating card with a subtle border/shadow, supplier name, verification, rating, location, and two actions | Place above the bottom navigation. “View details” is outlined; “Send enquiry” is the prominent filled action. Selecting a result in the list should select its marker and card too. |
| **Supplier list card** | White card with supplier identity, category, rating, location, experience, and price when available | Tapping the card selects the same supplier as the map. Keep enquiry and details actions separate and readable. |
| **Supplier details** | Simple white sheet or dialog with clear heading and grouped facts | Include product, location, rating, price, and years in business when available. Provide a clear enquiry action. |
| **Enquiry form** | Short form with large fields and one strong submit button | Use sample-only copy and clearly say that details are not sent or stored in this prototype. |
| **Bottom navigation** | White bar with five evenly spaced outline icons and labels | Match the reference: Home, Search, Messages, Enquiries, Profile. Highlight the active item in indigo; keep inactive items gray. |

## Interaction states to design

For each interactive control, include at least the following visual states:

- **Default:** readable text, clear boundary, obvious tap area.
- **Selected:** a visible color or fill change, not color alone where a label or icon can also change.
- **Pressed / focused:** a subtle pressed fill and a visible keyboard focus outline for keyboard users.
- **Loading / unavailable:** plain language and a stable layout; do not leave a blank map or disabled-looking control without explanation.
- **Empty results:** explain that no sample suppliers match and offer a simple way to clear filters.
- **Selected supplier:** selected marker, matching preview card, and matching highlighted list row use the same supplier identity.

## Map and card synchronization

- Search and filters determine a single `visibleSuppliers` set. Use that same set for markers, clusters, list cards, and result counts.
- Keep one selected supplier ID as the source of truth for marker styling, list highlighting, and the preview card.
- On initial load, fit the map to the visible supplier coordinates. Selecting a supplier may pan closer to it; filtering should refit to the remaining suppliers.
- Closing a preview card clears only the selection. It should not silently reset search or filters.
- If a supplier has no coordinates, show it in the list with a clear location label, but omit its marker.

## Accessibility and content

- Every icon-only action needs an accessible label, including menu, notifications, map recenter, photo search, and voice search.
- Do not rely on teal vs. indigo alone to explain the selected state; pair color with text, shape, or an indicator.
- Keep controls large enough for touch and maintain a visible focus state.
- Use plain labels: “View details,” “Send enquiry,” “Verified,” and a real city / area name.
- Mark all demo business names, ratings, prices, and contact flows as sample content. Do not imply that an enquiry reaches an actual supplier.
- Keep OpenStreetMap attribution visible when using its map tiles.

## Prototype component inventory

The current React implementation is intentionally small. The following names are a suggested organization for future extraction; they do not require a framework change:

```text
App
├── AppHeader
├── ProductSearchBar
├── LocationSelector
├── DiscoveryHeading
├── SupplierFilters
├── ResultsToolbar
├── SupplierDiscovery
│   ├── SupplierMap
│   │   ├── SupplierCluster
│   │   └── SupplierMarker
│   └── SupplierList
│       └── SupplierCard
├── SupplierPreviewCard
├── SupplierDetailsSheet
├── EnquiryForm
└── BottomNavigation
```

Keep sample supplier records separate from visual components. A supplier record should include a stable ID, name, city, area, coordinates (when available), verification flag, rating, product/category, and optional price / experience fields.

## Reference-to-prototype mapping

| Reference pattern | Prototype component |
| --- | --- |
| Teal header and white product search | `AppHeader`, `ProductSearchBar` |
| City chips and location picker | `LocationSelector` |
| Product / seller filter chips | `SupplierFilters` |
| Supplier product row and business facts | `SupplierCard` |
| Seller detail and enquiry buttons | `SupplierPreviewCard`, `SupplierDetailsSheet`, `EnquiryForm` |
| Home / Search / Messages / Enquiries / Profile bar | `BottomNavigation` |
| Geographic discovery (new prototype capability) | `SupplierMap`, `SupplierCluster`, `SupplierMarker` |

## Screenshot assets

The reference images are stored in [`docs/references/`](references/). They are compressed JPEG copies for convenient viewing and repository size; the screenshots supplied in the chat remain the originals.
