# Princess Vanish

A full-screen web version of the Princess Vanish iPhone app. The spectator thinks of an app on what looks like your home screen. That app vanishes from the grid, and turns up alone on the next page.

Plain static files, with no build step or dependencies. It works offline once it has loaded.

## Performing

1. Open it from the Home Screen. They think of any of the 16 apps.
2. **Tap an empty spot or a widget** (not an icon). All 16 apps are swapped for 15 lookalikes in similar colours, leaving one gap.
3. They name their app. **Start your swipe to the next page on the spot where it used to be.** That app is waiting on page 2. For Revolut, start on the gap.
4. **Tap Phone** in the dock to reset.

The city on the weather widget shows the app that is set, so you can check it: New York before the vanish, then Revolut until you touch a spot.

Notes in the dock opens the tutorial video.

## Install on an iPhone

It has to be served over HTTPS. In Safari, open the Share menu, tap View More if you need to, then Add to Home Screen. Leave Open as Web App on. Open it once from the Home Screen while online so it saves itself for offline use, and turn on Portrait Orientation Lock before you perform.

## Files

| File | What it does |
|---|---|
| `src/trick.js` | The method: the two grids, which slot reveals which app, and the paging rule. |
| `src/app.js` | Builds the screen, and handles touches, paging and fitting the phone. |
| `src/styles.css` | Layout, using the SwiftUI app's sizes. |
| `sw.js` | Offline cache. **Bump `CACHE_VERSION` on every deploy.** |

`GRID_A` and `GRID_B` match by position, so to swap an app, change the same slot in both and put its image in `img/`.

```sh
npm run serve   # http://localhost:8080
npm test
```
