# IndiaMART Buyer App · Supplier Discovery

This repository contains the native iPhone prototype in `mobile/` and an earlier browser demo in the repository root. The native app is the primary version: it uses React Native, Expo, MapLibre Native, OpenStreetMap tiles, and local dummy supplier records.

## Run the native iPhone app

See [`mobile/README.md`](mobile/README.md). With Xcode installed on macOS, run `cd mobile && npx expo run:ios`. MapLibre is a native module and requires a development build; it does not run in Expo Go.

The mobile app supports supplier search, Bengaluru area and distance filters, rating and verified filters, map/list switching, clustered map points, supplier details, and a local demo enquiry confirmation.

## Browser demo

The original Vite demo is a mobile-first browser prototype. It uses dummy suppliers and local state for search, filters, map/list switching, supplier previews, details, and enquiry confirmation.

### Run the browser demo locally

1. Install Node.js (the current LTS release is suitable).
2. In this folder, run `npm install`.
3. Run `npm run dev` and open the local address Vite prints.

### Change the browser demo suppliers

Edit `src/data/suppliers.json`. Each supplier has an `id`, display information, a rating, and `lat`/`lng` coordinates. Coordinates are decimal latitude and longitude. Keep IDs unique. The map reads the same records as the list, so filters update both views together.

### Publish the browser demo on GitHub Pages

1. Push this project to a GitHub repository.
2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source.
3. Push to the `main` branch. The included workflow builds the app and publishes it. Vite automatically uses the repository path on GitHub Pages.

The map uses CARTO's light OpenStreetMap-based tiles and displays attribution. Public tile services have usage policies and are not a production hosting guarantee; choose a provider and review its terms before sharing the prototype widely.

## Prototype boundaries

- Supplier records and enquiry details are not sent to a server.
- “Submit enquiry” only shows a demo confirmation.
- The location selector filters Bengaluru areas; it does not request device location.
- The map needs an internet connection to load its tiles.

## Design reference

See [Visual guidelines](docs/visual-guidelines.md) for the app visual direction, reusable components, and the supplied screenshots.
