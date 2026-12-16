# Fairway · AR glasses + iPhone prototype

Interactive coded prototype for **Fairway**, a golf companion for Ray-Ban Meta Display glasses and an iPhone app (IXD620).

**Run it:** open `index.html` in Chrome or Edge, or serve the folder (`npx serve .`). With GitHub Pages enabled, it runs at `https://<user>.github.io/<repo>/`.

## What's in it
- **iPhone app** – Home, Course (map, distance and angle cards), Glasses, Profile and Library, with smart-animate transitions and a live bottom nav. Connecting the glasses is optional and returns you to where you were.
- **Glasses** – one live HUD in four zones (Status · Information · Area · Voice Bar) driven by voice:
  - *Find my ball* – flight clue, likely area, candidates (Mine / Not mine), Mark here, search timer.
  - *Plan a shot* – target, plays-like distance, suggested club, preview, Lock / Adjust. Say a club or target at any time.
  - *Record my shot* – REC stays on across tasks; Stop → Keep / Discard → saved → synced to the phone Library.
  - Global commands: **Help**, **Back**, **Cancel**, **Go home**.
- Switch between **iPhone app** and **Glasses** at the top left; progress is kept.

## Voice input
- Type what you'd say, tap a suggested phrase, or turn on the microphone (Chrome / Edge, browser speech recognition).
- Keys: **M** mic · **H** help · **Esc** back · **R** restart.

## Real vs simulated
Screens come from the Figma file *hi-fidelity-prototype* (page prototype-v9-final). Course scenes, ball tracking, distances, wind and sync are demo data; voice recognition is real when the browser allows the microphone.
