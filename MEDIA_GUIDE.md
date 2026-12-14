# Phase 2 Media Replacement Guide — Ascent Hour Productions

Every photo and video in Phase 1 is a labelled placeholder stored inside `/public/media/`. All paths are wired through **`/data/site.js`** and **`/data/projects.js`**—never hard-coded inside React components.

To replace Phase 1 placeholders with your real studio footage, **overwrite the files below using the exact same filenames and folders** (no code edits required).

---

## Video Encoding Guidelines (Recommended for Lighthouse 90+ Speed)

- **Format & Codec**: `.mp4` with **H.264 (`libx264`)**, pixel format `yuv420p`, and `+faststart` moov atom flag enabled.
- **Audio**: Strip audio tracks (`-an`) on looping background & preview clips to reduce file size.
- **Poster Frame**: Always include matching `.jpg` / `.webp` posters so mobile / `Save-Data` users and slow connections render instantaneously.

---

## 0. Brand Logo & Opening Intro Assets

Configured in `/data/site.js` under `SITE.brandLogo` and `SITE.intro`.

| File Path | Slot | Aspect Ratio | Recommended Size | Format & Target Size | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/public/brand/ascent-hour-logo.png` | Full Brand Logo (Intro, Header, Menu, Footer) | `3.22 : 1` (cropped lockup) | `1068 × 332` (or transparent SVG `/brand/ascent-hour-logo.svg`) | Transparent `.png` / `.svg` (or white-on-black `.png`), **< 150 KB** | White only on dark surfaces. `hasBlackBackground: true` in `/data/site.js` applies `mix-blend-mode: screen` so black drops out cleanly. |
| `/public/brand/ah-mark.png` | AH Monogram Mark Only | `1 : 1` | `512 × 512` | Transparent `.png`, **< 80 KB** | Used for compact lockups and generating favicon/OG assets. |
| `/public/brand/og-image.png` | Social Share Image (Open Graph / Twitter) | `1.91 : 1` | `1200 × 630` | `.png` / `.jpg`, **< 300 KB** | AH mark centered on dark studio canvas. |
| `/app/icon.png` & `/app/apple-icon.png` | Browser Favicon & Touch Icon | `1 : 1` | `512 × 512` / `180 × 180` | `.png`, **< 60 KB** | AH monogram mark on solid near-black `#0A0A0A`. |
| `/public/media/intro/ocean-wave.jpg` | Master Intro Wave Photograph | `16 : 9` (Landscape) | **`1920 × 1080` minimum** (or `2560 × 1440`) | `.jpg` / `.webp`, **< 350 KB** | Source photo from which the blurred & soft copies below are pre-rendered. |
| `/public/media/intro/ocean-wave-blur.jpg` | Opening Intro Starting Frame (Pre-blurred) | `16 : 9` (Landscape) | `1600 × 1314` (or `1920 × 1080`) | `.jpg`, **< 100 KB** | Pre-rendered heavy Gaussian blur copy (avoids live GPU blur flicker). |
| `/public/media/intro/ocean-wave-soft.jpg` | Opening Intro End Frame & Hero Backdrop | `16 : 9` (Landscape) | `1600 × 1314` (or `1920 × 1080`) | `.jpg`, **< 200 KB** | Lightly softened wave copy carried seamlessly from intro into the Hero underneath `hero.mp4`. |

---

## 1. Hero Section (`/public/media/hero/`)

Configured in `/data/site.js` under `SITE.hero.scenes`.

| File Path | Slot | Aspect Ratio | Recommended Size | Format & Target Size | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/public/media/hero/hero.mp4` | Primary Hero Looping Cloud Reel | `16:9` (Landscape) | `1920 × 1080` | H.264 `.mp4`, seamless loop (`1.58 MB`) | Slowly dissolves in ~1.2 s after the ocean wave hold and loops infinitely behind the Hero. |
| `/public/media/intro/ocean-wave-soft.jpg` | Hero Initial Ocean Wave Backdrop | `16:9` (Landscape) | `1600 × 1314` (or `1920 × 1080`) | `.jpg` / `.webp`, **< 350 KB** | Carries seamlessly from the intro into the Hero before dissolving into `hero.mp4`. |
| `/public/media/hero/hero-02.mp4` | Scene 02 Crossfade Reel | `16:9` (Landscape) | `1920 × 1080` | H.264 `.mp4`, 6–12s loop, **< 5 MB** | Optional extra scene that crossfades every 7 seconds (add/remove scenes in `/data/site.js`). |
| `/public/media/hero/hero-02-poster.jpg` | Scene 02 Poster | `16:9` (Landscape) | `1920 × 1080` | `.jpg` / `.webp`, **< 300 KB** | Fallback still for Scene 02. |

---

## 2. Featured Work (`/public/media/work/project-01/` … `project-05/`)

Configured in `/data/projects.js` (`PROJECTS` array). Each of the 5 project folders (`project-01` through `project-05`) shares the exact same file structure:

| File Path (per project) | Slot | Aspect Ratio | Recommended Size | Format & Target Size | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/public/media/work/project-0X/background.mp4` | Full-Viewport Ambient Background | `16:9` (Landscape) | `1920 × 1080` (or `1280 × 720`) | H.264 `.mp4`, muted 5–10s loop, **< 3 MB** | Auto-plays only while project block is visible on screen. |
| `/public/media/work/project-0X/background.jpg` | Ambient Background Poster | `16:9` (Landscape) | `1920 × 1080` | `.jpg` / `.webp`, **< 250 KB** | Shown behind `background.mp4` & if you prefer a still image instead of video. |
| `/public/media/work/project-0X/thumb-a.jpg` | Staggered Portrait Still A (Lower Front) | `3:4` (Portrait) | `900 × 1200` (min `750 × 1000`) | `.jpg` / `.webp`, **< 200 KB** | Portrait frame aligned bottom-right. Moves at primary parallax speed. |
| `/public/media/work/project-0X/thumb-b.jpg` | Staggered Portrait Still B (Elevated Back) | `3:4` (Portrait) | `900 × 1200` (min `750 × 1000`) | `.jpg` / `.webp`, **< 200 KB** | Overlapping elevated portrait frame. Moves at faster parallax speed. |
| `/public/media/work/project-0X/film.mp4` | Full Film + Hover Preview | `16:9` (Landscape) | `1920 × 1080` | H.264 `.mp4` with audio, **< 25 MB** | Plays inside the fullscreen lightbox on click, and muted inside thumbnails on hover. |

### Using YouTube or Vimeo Instead of Local `film.mp4`

In `/data/projects.js`, set these fields on any project entry:

```js
lightboxType: "embed",
embedUrl: "https://vimeo.com/YOUR_VIDEO_ID", // or standard YouTube watch/youtu.be URL
```

You can still keep a lightweight local clip in `previewVideo` for the thumbnail hover preview!

---

## 3. About Section (`/public/media/about/`)

Configured in `/data/site.js` under `SITE.about.media`.

| File Path | Slot | Aspect Ratio | Recommended Size | Format & Target Size | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/public/media/about/studio-still.jpg` | Studio Editorial Frame | `4:5` (Portrait) | `1200 × 1500` | `.jpg` / `.webp`, **< 250 KB** | Behind-the-scenes cinema rig, director portrait, or studio mood frame in monochrome. |

---

## 4. Fonts (`/public/fonts/`)

| File Path | Purpose | Notes |
| :--- | :--- | :--- |
| `/public/fonts/Vellane.otf` | Display Serif (Primary) | Replace personal demo copy with commercial license file. |
| `/public/fonts/Vellane.ttf` | Display Serif (Fallback format) | Replace personal demo copy with commercial license file. |

---

## Quick Checklist Before Phase 2 Launch

1. Replace placeholder `[XX]` studio stats in `/data/site.js` when ready.
2. Replace `[CLIENT NAME — PHASE 1 PLACEHOLDER]` and project descriptions in `/data/projects.js`.
3. Drop your final compressed photos and videos into `/public/media/` matching the exact filenames above.
4. Set `NEXT_PUBLIC_WEB3FORMS_KEY` (or `NEXT_PUBLIC_FORMSPREE_ID`) and `NEXT_PUBLIC_SITE_URL` in `.env.local` and your deployment dashboard.
