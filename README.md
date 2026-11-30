# Letter Weather

**Find the words before the storm does.**

Letter Weather is a mobile word search where the weather fights back. Wind slides rows of letters, monkeys swap tiles, snow buries the board, twisters spin rings of letters, and lightning scrambles patches of the grid. Players have to spot each word and swipe it before the storm moves it.

A game by **3ParksStudio**.

## What's in the game

- **7 free worlds, 35 levels:** Sunny City, Breezy Beach, Monsoon Jungle, Snowy Peak, Tornado Alley, Hurricane Bay and Weather Station, each with its own weather, scenery and sound.
- **Far Skies pack, 20 more levels:** Cherry Storm, Sandstorm Mesa, Ember Island and Aurora Fjord.
- **Gust words:** hidden bonus words that only line up while the wind holds a row in place.
- **Puzzle of the day:** the same board for every player, with streaks.
- **Relaxed mode, hints, coins, ranks, stats and badges.**
- **Colorblind option, guided first level, and resume mid-level.**
- **Offline play:** it installs as an app and works without a connection.

## How it's built

- Plain HTML, CSS and JavaScript, with no framework and no build step.
- Every scene is drawn live on a canvas, and every sound is synthesized live with the Web Audio API. There are no image or audio files besides the icons.
- A service worker caches the game for offline play.
- Progress is saved on the device with localStorage. The game collects no data.

| File | What it does |
|---|---|
| `index.html` | Screens: studio card, title, map, game board, help |
| `js/data.js` | Worlds, levels, word lists, weather per level |
| `js/save.js` | Saved progress and unlock rules |
| `js/audio.js` | Music, weather sounds and effects |
| `js/scene.js` | Animated scenery for each world |
| `js/game.js` | Board building, swiping, weather events, scoring |
| `sw.js` | Offline caching |

## Running it locally

Serve the folder with any static web server, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Deploying

The game is hosted on Cloudflare Workers. Zip the contents of this folder (not the folder itself) and upload it as a new deployment. Bump the cache number in `sw.js` with each release so players get the update.

---

© 2026 3ParksStudio. All rights reserved.

This code is shared privately and is not licensed for reuse, copying or distribution.
