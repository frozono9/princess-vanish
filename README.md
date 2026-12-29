# Princess Vanish

A full-screen web version of the Princess Vanish iPhone app. The spectator thinks of an app on what looks like your home screen. That app vanishes from the grid, and turns up alone on the next page.

Plain static files, with no build step or dependencies. It works offline once it has loaded.

## Performing

1. Open it from the Home Screen. They think of any of the 16 apps.
2. **Tap an empty spot or a widget** (not an icon). As in the Princess Card Trick, every icon changes: 15 are swapped for near-twins (Spotify for Xbox, Uber for BeReal) and one slot is left empty.
3. They name their app. **Find its first letter in the word game widget.** The tiles are laid out like the apps, so the letter's row and column are where that app used to be: F for Facebook is row 2, column 3.
4. **Start your swipe to the next page on that spot.** The app is waiting on page 2. For Revolut, start on the gap.
5. **Tap Phone** in the dock to reset.

The word game shows ordinary letters until the vanish, so the real ones never appear next to the apps they stand for. The city on the weather widget shows the app that is set, so you can check it: New York before the vanish, then Revolut until you touch a spot.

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

`GRID_A` and `GRID_B` match by position, so to swap an app, change the same slot in both and put its image in `img/`. Pick twins with the same background colour and the same rough shape, but plainly a different app. Every app in `GRID_A` needs a different first letter, because the word game is built from them. An app can only appear once across both grids, page 2 and the dock, and `sw.js` has to list every image.

```sh
npm run serve   # http://localhost:8080
npm test
```
