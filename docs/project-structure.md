# Project directory

This tree lists the project files and excludes generated build output, dependencies, and Git internals.

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml                 # Builds and deploys the web prototype to GitHub Pages
├── docs/
│   ├── references/                    # IndiaMART reference screenshots
│   │   ├── location-and-best-price.jpg
│   │   ├── messages-and-supplier-chat.jpg
│   │   ├── search-and-supplier-results.jpg
│   │   └── seller-and-enquiry.jpg
│   ├── project-structure.md           # This file
│   └── visual-guidelines.md           # Visual rules and reusable component guidance
├── mobile/                            # Separate Expo / React Native app prototype
│   ├── assets/                        # App icons, splash and iPhone mockup images
│   ├── data/
│   │   └── suppliers.js               # Mobile prototype supplier sample data
│   ├── App.js                         # Mobile app screen and interactions
│   ├── app.json                       # Expo app configuration
│   ├── index.js                       # Expo entry point
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   └── LICENSE
├── src/                               # Main web prototype
│   ├── assets/
│   │   └── indiamart-logo.png
│   ├── components/
│   │   ├── ComponentCatalog.jsx       # Component library preview page
│   │   ├── SupplierComparisonView.jsx # Supplier comparison experience
│   │   ├── ui.jsx                     # Shared UI components
│   │   ├── index.js                   # Component exports
│   │   └── README.md                  # Component usage notes
│   ├── data/
│   │   ├── geo.js                     # Map and location helpers
│   │   ├── prototypeStorage.js        # Local prototype state persistence
│   │   └── suppliers.json             # Bengaluru supplier sample data
│   ├── App.jsx                        # Discovery map and list experience
│   ├── design-tokens.css              # Colours, spacing and component tokens
│   ├── main.jsx                       # Web app entry point
│   └── styles.css                     # Web prototype styles
├── walkthrough/
│   └── README.md                      # Walkthrough video filenames and upload notes
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Main areas

- The root app is the browser-based discovery prototype deployed through GitHub Pages.
- `src/components/` holds reusable interface components and the comparison view.
- `src/data/` keeps supplier examples and map-related data separate from the interface.
- `mobile/` is an independent mobile app prototype; it has its own dependencies and setup.
- `docs/` contains project design guidance and visual reference material.
- `walkthrough/` is reserved for Discovery, Comparison and Post-Inquiry walkthrough videos.

## Walkthrough files

The folder currently includes a README with the planned names:

- `walkthrough/Discovery.mp4`
- `walkthrough/Comparison.mp4`
- `walkthrough/Post-Inquiry.mp4`

The Discovery recording upload is still pending; the other two are placeholders for future walkthroughs.
