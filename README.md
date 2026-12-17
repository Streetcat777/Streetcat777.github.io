# Ascent Hour Productions — Website (Phase 1 Base)

Cinematic video production studio website for **Ascent Hour Productions** (Kochi, Kerala, India), built with **Next.js (App Router)**, **Tailwind CSS v4**, and **GSAP + ScrollTrigger**.

---

## 1. Tech Stack

- **Framework**: Next.js (App Router, clean JavaScript/JSX)
- **Styling**: Tailwind CSS v4 + monochrome grey/silver design tokens (`#A6A6A6` base) in `app/globals.css`
- **Motion**: GSAP + ScrollTrigger (scrubbed thumbnail parallax, line-by-line story reveals, drifting organic wave backdrops, menu transition) respecting `prefers-reduced-motion`
- **Typography**: Local `@font-face` `"Vellane"` (`/public/fonts/`) with Google Fonts `"Playfair Display"` fallback + `"Inter"` body/UI sans

---

## 2. Run Locally

### Quick Start (Automatic Install, Build & Launch)

- **Windows**: Double-click **`Start-Website.bat`** in the project folder. It installs packages (if needed), builds the production bundle, starts the server, and opens the site automatically in your browser.
- **macOS / Linux**: Run `./Start-Website.sh` in Terminal (`chmod +x Start-Website.sh` first if needed).

### Manual Commands

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.example .env.local

# 3. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

For production verification locally:

```bash
npm run build
npm run start
```

---

## 3. Configure the Contact Form Key

The Contact / Enquiry card (`components/ContactSection.jsx`) validates inputs, includes a hidden anti-spam honeypot field (`botcheck`), and supports **Web3Forms** or **Formspree** with zero backend server setup.

### Option A — Web3Forms (Recommended)

1. Go to [https://web3forms.com](https://web3forms.com) and enter **`ascenthourmedia@gmail.com`** to receive an Access Key.
2. Open `.env.local` (create it from `.env.example` if needed) and paste your key:
   ```env
   NEXT_PUBLIC_WEB3FORMS_KEY=your-web3forms-access-key-here
   ```
3. Restart `npm run dev` (or add the same variable in your hosting dashboard). All submissions will be delivered directly to **`ascenthourmedia@gmail.com`**.

### Option B — Formspree

1. Create a form at [https://formspree.io](https://formspree.io) configured to deliver to **`ascenthourmedia@gmail.com`** and copy your Form ID (e.g. `mxyzabcd`).
2. Paste it into `.env.local`:
   ```env
   NEXT_PUBLIC_FORMSPREE_ID=your-formspree-id-here
   ```

> **Note:** During Phase 1, if neither key is set yet, submitting the form still runs full client-side validation and displays an informational status notice reminding you where to paste the key.

---

## 4. Customizing Copy, Projects & Contact Details

All editable content lives in two files—no component edits required:

- **[data/site.js](data/site.js)**: Brand tagline, hero scenes, About lines, 3 studio stats (`[XX]+`), 6 services, studio contact details (`ascenthourmedia@gmail.com`, `+91 75588 43239`, `@ascenthour`), SEO metadata, and Privacy Policy copy.
- **[data/projects.js](data/projects.js)**: The 5 Featured Work blocks (`Monsoon Alchemy`, `Vanguard Kinetic`, `Chrono Atelier`, `Malabar Loom`, `Horizon Port`), monochrome background tone values, media paths, and optional YouTube/Vimeo `embedUrl`.

---

## 5. Swapping the Licensed `Vellane` Font

The current `/public/fonts/Vellane.otf` and `/public/fonts/Vellane.ttf` files are the personal-use demo copy.

When you purchase a commercial license:

1. Replace `/public/fonts/Vellane.otf` and `/public/fonts/Vellane.ttf` with your licensed files using the exact same filenames.
2. No CSS or component changes are needed (`@font-face` in `app/globals.css` loads `/fonts/Vellane.otf` and `/fonts/Vellane.ttf`, with `Playfair Display` automatically wired as the fallback if you remove or switch fonts).

---

## 6. Swapping Real Photos & Videos (Phase 2)

See **[MEDIA_GUIDE.md](MEDIA_GUIDE.md)** for the complete slot-by-slot checklist, exact filenames, resolutions, aspect ratios, and compression targets.

---

## 7. Deploying & Updating the Live Site

### GitHub Pages via GitHub Actions (`https://ascenthour.in` — Automated CI/CD)

Static exports build to `/out` via `next.config.mjs` (`output: "export"`) with custom domain config in `public/CNAME` and deploy automatically via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) using `actions/upload-pages-artifact` and `actions/deploy-pages`.

#### Publishing Approved Updates
Whenever you push approved commits to `main`:

```bash
git add -A
git commit -m "Update website"
git push origin main
```

GitHub Actions automatically runs `npm ci`, builds `out/` (`npm run build`), cancels deployment if the build fails, and publishes to `https://ascenthour.in/`. You can also trigger a manual build anytime under **GitHub → Actions → Deploy Ascent Hour Productions to GitHub Pages → Run workflow**.

#### Contact Form Secret (GitHub Actions)
Add `NEXT_PUBLIC_WEB3FORMS_KEY` (or `NEXT_PUBLIC_FORMSPREE_ID`) under **Repository Settings → Secrets and variables → Actions → Repository secrets** so Contact form submissions deliver live to `ascenthourmedia@gmail.com`.

#### Rollback Instructions
If a live deployment introduces an issue:
1. **Recommended (Git revert on `main`)**:
   ```bash
   git revert HEAD
   git push origin main
   ```
   GitHub Actions automatically rebuilds and restores the previous commit on `https://ascenthour.in/`.
2. **Instant GitHub Pages Fallback**: Under **Settings → Pages → Build and deployment**, switch Source temporarily from **GitHub Actions** back to **Deploy from a branch (`gh-pages` / `/`)**, or re-run the last passing workflow under **Actions → Deploy Ascent Hour Productions to GitHub Pages → Re-run all jobs**.

### Legacy Manual Fallback (`gh-pages` branch)

`npm run deploy` (`scripts/deploy-gh-pages.mjs`) remains available for local manual emergency pushes to the `gh-pages` branch.

### Vercel (Alternative)

1. Push your repository to GitHub / GitLab / Bitbucket.
2. Import the repository at [https://vercel.com/new](https://vercel.com/new) (Framework Preset: **Next.js**).
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_WEB3FORMS_KEY` (or `NEXT_PUBLIC_FORMSPREE_ID`)
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://ascenthour.in`)
4. Click **Deploy**.

### Netlify

1. Connect your repository at [https://app.netlify.com](https://app.netlify.com).
2. Netlify auto-detects Next.js (`Build command: npm run build`).
3. Add `NEXT_PUBLIC_WEB3FORMS_KEY` (or `NEXT_PUBLIC_FORMSPREE_ID`) and `NEXT_PUBLIC_SITE_URL` under **Site configuration → Environment variables**.
4. Trigger **Deploy site**.
