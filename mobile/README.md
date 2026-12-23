# IndiaMART Supplier Discovery (iPhone prototype)

This is the native React Native + Expo app. It is separate from the earlier Vite website prototype. The app uses MapLibre Native with OpenStreetMap raster tiles and a local Bengaluru supplier dataset.

## Start the iPhone app

1. Install Xcode and its iOS simulator tools on macOS, or connect an iPhone with Developer Mode enabled.
2. From this folder, run `npm install` if packages have not been installed.
3. Run `npx expo run:ios` to compile and launch the native app in the iOS simulator. The first build compiles MapLibre and may take a few minutes.
4. For an installed iPhone build, configure Expo Application Services and use an iOS development build. MapLibre is a native module, so the app cannot run inside Expo Go.

The interactive screen includes product search, Bengaluru area and distance filters, verified/high-rating filters, clustered native map points, list/map switching, supplier details, and a local demo enquiry confirmation.

The iPhone 16 presentation image is in `assets/iphone-16-supplier-discovery.jpg`. It is a visual mockup of the app experience; the interactive native interface is implemented in `App.js`.

Map tiles require internet access and are attributed to OpenStreetMap. The public tile server is suitable only for light prototype use; choose a provider and review its usage terms before broad distribution.
