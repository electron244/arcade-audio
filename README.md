# Arcade Audio — Voxel Player

A fully responsive pixel/voxel-themed music player, built with React (JavaScript + JSX only).

## Stack
- React 19 + Vite, react-router-dom, Framer Motion
- Plain CSS with a pixel-art design system (no Tailwind/UI kits) — thick black borders, hard offset shadows, graph-paper background, "Press Start 2P" + "VT323" fonts (bundled in `src/assets/fonts`)
- React Context for player, library and dialog state; likes, playlists, volume and settings are kept in `localStorage`

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Where songs come from
| Source | What you get | Setup |
| --- | --- | --- |
| Your files | Full songs from `src/assets/audio` (mp3, wav, ogg, m4a, flac). Title, artist and cover are read from the file's tags; name files `Artist - Title.mp3` as a fallback. | Drop files in the folder |
| [Audius](https://audius.co) | Full songs by independent artists: trending, genres, mixes, search | None, no key |
| iTunes Search | Official 30-second previews of mainstream songs, India store (`ITUNES_COUNTRY` in `src/services/onlineMusic.js`) | None, no key |

## Import Spotify playlists
1. Export your playlists as CSV at [exportify.app](https://exportify.app/).
2. In the app: Library → **Import from Spotify** → choose the CSV files (several at once is fine).

Songs play as Spotify's 30-second previews. If the same song is in `src/assets/audio`, the full file plays instead, so adding an MP3 upgrades it in every playlist. Importing a playlist again updates it. Playlists are stored in the browser you import them in.

## Keyboard
Space play/pause · ← → skip 5 seconds · M mute · keyboard media keys work too

## Structure
```
src/
  components/   Sidebar, BottomNav, PlayerBar, NowPlayingSheet, SongRow, SongList, Dialogs, ...
  context/      PlayerContext (audio + queue), LibraryContext (songs, likes, playlists), UIContext
  data/         catalog.js — search categories and online mixes
  pages/        Home, Search, Library, Playlist
  services/     onlineMusic.js — Audius and iTunes
  styles/       theme.css — design tokens & shared pixel primitives
  utils/        loadLibrary.js — reads local files, plus small helpers
```

## Responsive behavior
- **Desktop (>=860px):** left sidebar nav, full-width bottom player bar with scrubber, transport and volume.
- **Mobile:** bottom tab bar + compact mini player; tapping the mini player opens the full-screen "Now Playing" sheet.
