# Arcade Audio — Voxel Player

A fully responsive pixel/voxel-themed music player UI, built with React (JavaScript + JSX only).

## Stack
- React 19 + Vite
- react-router-dom (Home / Search / Library routes)
- Plain CSS with a pixel-art design system (no Tailwind/UI kits) — thick black borders, hard offset shadows, graph-paper background, "Press Start 2P" + "VT323" fonts
- React Context for player state (current track, play/pause, queue, like, shuffle/repeat, seek)

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Structure
```
src/
  components/   Sidebar, BottomNav, PlayerBar, NowPlayingSheet, SongRow, PixelArt
  context/      PlayerContext.jsx — all playback state/logic
  data/         mockData.js — songs, playlists, categories
  pages/        Home.jsx, Search.jsx, Library.jsx
  styles/       theme.css — design tokens & shared pixel primitives
```

## Responsive behavior
- **Desktop (>=860px):** left sidebar nav, full-width bottom player bar with scrubber and transport controls.
- **Mobile:** bottom tab bar (Home/Search/Library) + compact mini player above it; tapping the mini player opens a full-screen "Now Playing" sheet with big art, scrubber, and transport controls (matches the mobile mockups).

## Notes
- Album art is generated procedurally per track (`PixelArt.jsx`) as a deterministic pixel-block pattern tinted by the track's color — no external image assets required.
- Playback is simulated (a timer advances "elapsed" seconds); swap in a real `<audio>` element or streaming SDK inside `PlayerContext.jsx` when wiring up real audio.
