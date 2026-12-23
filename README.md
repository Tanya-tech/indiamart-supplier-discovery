# IndiaMART Buyer App · Supplier Discovery

A mobile-first, front-end-only prototype for exploring dummy industrial pump suppliers in Bengaluru. The list, map, filters, supplier preview, profile panel, and enquiry confirmation all run in the browser; no account or backend is required.

## Run it locally

1. Install Node.js (the current LTS release is suitable).
2. In this folder, run `npm install`.
3. Run `npm run dev` and open the local address Vite prints.

## Change the sample suppliers

Edit `src/data/suppliers.json`. Each supplier has an `id`, display information, a rating, and `lat`/`lng` coordinates. Coordinates are decimal latitude and longitude. Keep IDs unique. The map reads the same records as the list, so filters update both views together.

## Publish on GitHub Pages

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. Push to the `main` branch. The included workflow builds the app and publishes it. Vite automatically uses the repository path on GitHub Pages.

The map uses CARTO's light OpenStreetMap-based tiles and displays attribution. Public tile services have usage policies and are not a production hosting guarantee; choose a provider and review its terms before sharing the prototype widely.

## Prototype boundaries

- Supplier records and enquiry details are not sent to a server.
- “Submit enquiry” only shows a demo confirmation.
- The location selector filters Bengaluru areas; it does not request device location.
- The map needs an internet connection to load its tiles.
