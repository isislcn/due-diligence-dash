# Due Diligence Dash

An arcade-style browser game for the course **Beyond the Brand: Harnessing Emerging Technology in Ethical Sourcing**.
Players follow a product from **farm → transit → audit → border**, using satellite images, smart sensors, AI forensics, verifiable credentials and zero-knowledge proofs to decide what's real, without harming honest producers along the way.

**▶ Play now: <https://isislcn.github.io/due-diligence-dash/>**

A run takes about 4–5 minutes in Arcade mode, or about 8 in Analyst mode.
How the game was built, its sources and its limitations: [Methodology & Sources](https://isislcn.github.io/due-diligence-dash/methodology.html).

![Stages](https://img.shields.io/badge/stages-4%20%2B%20boss-ff2e9a) ![Packs](https://img.shields.io/badge/scenario%20packs-6-2ef2ff) ![No build step](https://img.shields.io/badge/build-none-7cff6b)

---

## Play it locally (VS Code)

1. Unzip the folder and open it in VS Code (**File → Open Folder…**).
2. Install the recommended extension **Live Server** (VS Code will prompt you), then right-click `index.html` → **Open with Live Server**.
   - Or, with Node.js installed, run `npm start` and open <http://localhost:5500>.
   - Or simply double-click `index.html`; it also runs straight from the file.

There is no build step: it's plain HTML, CSS and JavaScript.

## Publish on GitHub Pages (free download + play link)

The official copy is already live at <https://isislcn.github.io/due-diligence-dash/> (source: <https://github.com/isislcn/due-diligence-dash>). To publish your own copy:

1. Create a new repository on GitHub, e.g. `due-diligence-dash`.
2. In VS Code: **Source Control → Publish to GitHub**, or in a terminal:
   ```bash
   git init
   git add .
   git commit -m "Due Diligence Dash"
   git branch -M main
   git remote add origin https://github.com/<your-account>/due-diligence-dash.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) publishes on every push to `main`.
   Your game will be at `https://<your-account>.github.io/due-diligence-dash/`.
5. **Link previews**: `index.html` and `methodology.html` carry Open Graph and Twitter card tags pointing at `assets/social/og-1200x630.png`. If you publish your own copy, change the `isislcn.github.io` URLs in those tags. For the GitHub repository card, upload `assets/social/github-1280x640.png` under **Settings → General → Social preview**.
6. For a **download**: GitHub's green **Code → Download ZIP** button works out of the box. For versioned downloads, create a **Release** (Releases → Draft a new release) and attach the zip.

### Handy links for class

| Link | Opens |
|---|---|
| <https://isislcn.github.io/due-diligence-dash/?pack=seafood> | Menu with the Seafood pack pre-selected |
| <https://isislcn.github.io/due-diligence-dash/?mode=analyst> | Analyst mode |
| <https://isislcn.github.io/due-diligence-dash/?pack=battery&screen=stage2> | Jump straight to a stage (for demos; counts as a run on that device) |
| <https://isislcn.github.io/due-diligence-dash/methodology.html> | Methodology, sources, trade data and limitations |

Pack ids: `cocoa`, `cotton`, `battery`, `seafood`, `palm`, `cattle`.

---

## What's in the game

| Stage | Minigame | Technology taught | Controls |
|---|---|---|---|
| 1 · Farm / Mine / Sea | Before/after satellite compare: tap the change | Satellite imagery, radar (SAR), plant-health view, change detection | Tap · drag divider · R/S/F tools · C pass |
| 2 · Transit | Slice tampered sensor readings | Smart (IoT) sensors, GPS, tamper seals, ship tracking (AIS) | Swipe · number keys · Q/W tools |
| 3 · Audit | Real or AI/staged supplier photos | AI forensics, content credentials (C2PA), photo metadata (EXIF), issuer registries | Drag/swipe · ← → · D/I/V tools |
| 4 · Border + boss | Read the dossier, hold to stamp | Verifiable credentials (DIDs), zero-knowledge proofs, import rules | Hold R/D (C in Analyst) · E evidence |

Built-in features:

- **Verification budget**: one budget across the run; every extra check costs money and sometimes time.
- **Trust and Harm meters**: wrong flags hurt honest producers; harm caps the grade.
- **Evidence tokens**: earned in stages 1–3 and spent at the border.
- **Screen guide**: the first time a player reaches each stage on a device, an 8-second overlay labels what each part of the screen shows; SKIP (or Esc) ends it early, and the clock only starts afterwards. Later visits skip it, and the intro card offers "Show the screen guide first". Add `?guide=1` to the URL to always show it (handy for class demos). There is no 3-2-1 countdown: READY starts the stage.
- **Stage practice**: click any stage box on the landing page to play just that stage. Practice runs are graded but not ranked, and they do not unlock the Case File (a full run starts with a fresh budget and carries tokens between stages).
- **Case Files**: a real-world briefing per pack, collected by finishing a run. The full Case File for each sector lives on the methodology page (`methodology.html#sector-<id>`): the risk, the law and its dates, what each stage shows, real trade data, a discussion question and sources. Until a sector is unlocked (in the same browser), the methodology page and the in-game Case Files list show only a short summary and say how to unlock it; add `?all=1` to the methodology URL to show every file, for example when teaching. On laptops the sector preview links to an unlocked file; the debrief always links to the sector.
- **Mission briefing** (`js/screens/brief.js`): Shown after START on every new game, for the selected sector only: what is at stake, the rule in play, and the 4 missions with why the tech matters. How to play sits on each stage's intro card.
- **Phone version** (`js/phone.js`, `js/phone-games.js`, `css/phone.css`): Turns on by itself on phones (add `?phone=1` to try it on a laptop, `?phone=0` to turn it off). Menus run upright and shrink to fit the screen, so nothing needs scrolling: landing, avatar ring, sector (with the laptop's sparkles), short briefing. On Android the game asks for full screen on the first tap; on iPhone, adding it to the Home Screen (`manifest.webmanifest`) hides the browser bars. Each stage starts from a rotate prompt (or a ready card if the phone is already sideways) that shows how to win, and the games run sideways with a small HUD and a corner pause button, laid out for thumbs: a full-height map with round tool buttons and a big ✓, a route with a moving truck or ship, a full-height photo with ✕ / ✓ and a MORE sheet, and container-style evidence boxes with a padlock seal, crane, LIVE ticker and a reporter pop-up. Between stages a card shows the result, the token earned and how to win the next stage. Turning the phone upright mid-game pauses it. The debrief has an upright and a sideways layout, and its Case File links to that sector's section of the methodology page (`methodology.html#sector-<id>`).
- **Methodology page** (`methodology.html`): a ~2-minute "why it matters" context, the six sector Case Files, then what each stage models, a fact sheet with sources, real trade data from Sayari, limitations and references. Linked from the bottom-right corner of the landing and results screens.
- **Debrief prompt**: based on the player's weakest stage.
- **Analyst mode**: tighter budget, conditional release option, and a downloadable memo.
- **Player profile**: callsign, avatar (no photo uploads) and role perks.
- **Leaderboard**: stored on the device.
- **Pause and accessibility menu (P / Esc)**:
  - reduce motion
  - high contrast
  - captions
  - screen-reader announcements
  - keyboard-only play
  - system cursor
  - tap instead of hold
  - timer speed or practice mode
  - text size
  - colour-blind mode, which adds shapes as well as colour
- **Custom neon cursors per stage**, with a cursor-following action hint and a short demo before each stage.
- **Generated sound**: Web Audio effects and layered music (shared synth base, a layer per pack, tempo per stage). No audio files needed.

## Project structure

```
index.html              entry point
methodology.html        methodology, sources, trade data, limitations (static page)
css/fonts.css           self-hosted @font-face rules (no Google Fonts request)
css/style.css           theme, HUD, neon text, accessibility modes, cursors
css/phone.css           phone layouts (only used when the phone version is on)
js/core.js              state, router, HUD, overlays, budget, hints, helpers
js/audio.js             sound effects + generative music
js/scenes.js            procedural satellite imagery + audit photo scenes
js/data/packs.js        ALL pack content (edit this to change the game)
js/data/avatars.js      avatars, roles, Tech Codex text
js/screens/*.js         menu, profile, brief, stage1–4, results, pause
js/phone.js             phone version: fit, rotate gate, transitions, phone screens
js/phone-games.js       phone layouts for the four games (round tool buttons, photo sheet, container dossier, reporter)
assets/cursors/*.svg    game cursors
assets/fonts/           Orbitron, Rajdhani, Tilt Neon (woff2) + their OFL licences
assets/social/          link-preview images (Open Graph 1200×630, GitHub 1280×640)
.github/workflows/      GitHub Pages deployment
```

## Editing content

Everything a teacher would want to change lives in **`js/data/packs.js`**:

- `s1`: stage 1 terrain (`forest`, `cropland`, `mining`, `ocean`) and mission text
- `s2.readings`: sensor readings. `bad: true` means tampered, `false` means clean, `null` means offline.
- `s3.cards`: photos. `real`, plus `tells` (`clone`, `sign`, `shadow`), `c2pa`, `exif`, `issuer`, `stock`.
- `s4.ships`: dossiers. Credential status, proof result, tracking gap, the correct `answer`, and an optional `more` evidence text.
- `boss`: reporter questions (`c` is the index of the correct answer)
- `cf`: the Case File text and links

To add a pack, copy an existing object, give it a new `id`, and edit it.

### About the content

- Companies, farms, vessels, people and credential issuers are **fictional**.
- Regulations, dates and "Go deeper" links are **real**, and were checked in December 2026. These rules change; the EUDR, for example, has been delayed more than once. Please re-check dates before each teaching term.
- The satellite images and photos are **procedurally generated placeholders**. For the real thing, consider:
  - **Real imagery**: free Sentinel-2 or Landsat tiles, with Global Forest Watch loss layers as the answer key.
  - **Real photo pairs**: licensed real photos alongside AI-generated versions made from the same prompt.

## Known limits / next steps

- **Leaderboard**: stored on each device only. Class and school boards need a small backend, such as Supabase, Firebase or a Google Sheet endpoint, keyed by a class code.
- **Fonts**: Orbitron, Rajdhani and Tilt Neon are bundled in `assets/fonts/`, so the game works fully offline. They cover Latin and Latin Extended characters.
- **Touch**: works on tablets. Phones get their own version (see above); the games need the phone turned sideways.

## Licence

Code: MIT (see `LICENSE`). Fonts: SIL Open Font License 1.1 (see `assets/fonts/OFL-*.txt`). Course content and Case File text belong to the course owner. Linked sources belong to their publishers.
