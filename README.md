# The Telescope

A space-themed study game for the **AICE Global Perspectives** written exam (Paper 1 style). Students fly a pixel-art
spaceship through real galaxies while working through the exam's source-based questions in three escalating stages.

- **Galaxy 1 – Milky Way:** drag pre-highlighted sentences into answer boxes.
- **Galaxy 2 – Andromeda Galaxy:** highlight the answers yourself.
- **Galaxy 3 – Large Magellanic Cloud:** type answers from scratch; Questions 2 and 3 are marked by Gemini against a mark-scheme rubric.

Routes: **Home** (`/`, the observatory landing page) · **Missions** (`/missions`, paper selection; `/missions/[id]`, the selected game) · **Deepest in Space** (all-time Stardust ranking) · **Old Launches** (saved results, answers and keys) · **Atlas** (`/field-guide`, 50 real objects grouped by host galaxy).

## Stack

Next.js 15 (App Router, TypeScript) · Canvas 2D pixel engine · Firebase Auth (Google sign-in) · Turso (libSQL) · Google Gemini · Vercel

## Quick start

```powershell
npm install
copy .env.example .env.local   # then fill in the keys (all optional for a first look)
npm run dev                    # http://localhost:3000
```

The game plays without any keys. Without Firebase you can't log in; without Turso a local `local.db` SQLite file is
used; without a Gemini key, Stage 3 essays show "ungraded".

## Environment variables

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` | Firebase web login (client) |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Server-side verification of login tokens |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Database (blank = local SQLite file) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Stage 3 grading (default model `gemini-2.5-flash`) |

Setup notes:

1. **Firebase:** create a project, enable *Authentication → Google*, add your domain (and `localhost`) to authorized domains,
   register a Web app for the `NEXT_PUBLIC_*` values, and generate a service-account key for the `FIREBASE_*` values.
2. **Turso:** `turso db create tdst`, `turso db show tdst --url`, `turso db tokens create tdst`. Tables are created
   automatically on first use; `db/schema.sql` documents them.
3. **Gemini:** create a key in Google AI Studio.

## Deploying to Vercel

Import the repo, add the environment variables above in *Project Settings → Environment Variables* (use real Turso
credentials; Vercel's filesystem can't persist a local SQLite file), and deploy. No cron job is needed: the daily
launch is chosen from the UTC date.

## Project layout

```
src/app                 routes: Home (/), /missions[/id], /deepest-in-space, /old-launches[/date], api/*
src/components          Home, Game (orchestrator), DocViewer, TaskPanel, FlightLane, ResultPanel, TopBar, AuthProvider
src/engine              canvas space renderer (space.ts), pixel sprite generator (sprites.ts), SpaceProvider
src/game                types, galaxies/formations, task definitions, scoring
src/content             mission papers (src/content/papers/*); catalogue in PAPERS
src/lib                 db (Turso), auth (Firebase Admin), gemini + rubric, difficulty
db/schema.sql           database schema reference
```

## How it works

- **Mission selection:** `/missions` lists `PAPERS` from `src/content/index.ts`, with two reserved slots. Each paper opens at `/missions/[id]`. The old `/todays-mission` route redirects to the catalogue.
- **Difficulty:** `src/lib/difficulty.ts` scores reading grade, long-word ratio and the density of figures to weigh, on a
  1–5 scale (Cadet → Admiral). Level 1 is the standard AICE level; it is never easier than that.
- **Scoring:** each task is scored 0–1 from fixed answer keys (galaxies 1–2) or keywords/Gemini (galaxy 3). Stardust =
  score × the galaxy's base (100 / 150 / 250 per task). The server recomputes Stardust from the score; clients can't set it.
- **Ship progress:** the flight lane moves the ship by the task score, so weaker answers travel less far. Finishing all
  three tasks turns the button into **HYPER JUMP**, which warps to the next galaxy.
- **Space art:** formations are drawn as procedural pixel art (`src/engine/sprites.ts`), deterministic per formation.
  Real objects per galaxy are listed in `src/game/galaxies.ts`.

## Adding a mission paper

Copy `src/content/papers/robots-in-healthcare.ts`, then:

1. Split each document into sentences with unique ids (`A1…`, `B1…`).
2. Fill the `key`: Q1(a)/(b) items and the sentences that evidence them (a sentence listing several items can answer a whole
   box), Q2 strong/weak evidence, and Q3 argument sentences. Mark extra acceptable answers with `alt: true`; they appear as
   "Other acceptable answers".
3. Add the exam label, source PDF paths, and paper-specific `marking` guidance and assessment grids. Put the PDFs under `public/papers/`.
4. Add it to `PAPERS` in `src/content/index.ts` and replace a reserved catalogue slot when ready. Verify document restrictions, answer exclusions, and required selections in `buildTasks`.

## Grading rubric

The Robots in healthcare mission uses the supplied 2023 specimen mark scheme: Q2 has three assessment aspects out of 5, and Q3 has five out of 5. Paper-specific grids and indicative content are in `src/content/papers/robots-mark-scheme.json`; Gemini receives these ahead of the generic fallback in `src/lib/rubric.ts`. Results show AI practice feedback, the student answer, marking guidance, and a link to the original mark scheme.

## Credits / notes

The example paper ("Medical ethics and priorities") is Cambridge-style exam material supplied for personal study use.
Pixel art is generated in code; no third-party image assets are bundled.


## Guest progress

Mission progress saves automatically on the current browser, including the current stage and task, document selection, selected evidence, essay drafts, and results. Refreshing or returning to `/missions/[id]` resumes that paper for the current UTC date. Different papers and dates have separate saves.

The `tdst_guest_progress` cookie contains only a small mission marker (30 days, SameSite=Lax, Secure on HTTPS). Full answers remain in localStorage so essays can exceed the cookie size limit. Signing in is optional; it enables the existing server-side result history and rankings. Browser saves do not sync between devices and are removed when the visitor clears site data. If storage is blocked or full, the mission remains usable and displays a save warning.

Run persistence checks with `node --test tests/mission-progress.test.cjs`.

## Natural-color field atlas

The field atlas at `/field-guide` contains 50 distinct illustrated objects: 30 in the Milky Way, 5 in Andromeda and 15 in the Large Magellanic Cloud. Mission waypoints and ambient objects use this same host-scoped catalog, so unrelated galaxies do not share formations. Every object has a unique artwork cell, description, color-basis note and astronomy reference.

Planetary colors approximate reflected sunlight. Deep-space illustrations interpret optical emission and starlight; they are not calibrated photographs or naked-eye views. The home galaxy is labeled as an artist reconstruction. Full references and generation prompts are in `design/FORMATION-REFERENCES.md` and `design/formation-prompts.json`.

Run all catalog, sprite and guest-save checks with `node --test tests/*.test.cjs`.

## Live pixel animation

All 50 formation entries now use a shared live material renderer. Planet surfaces rotate, gas bands and Earth clouds have separate currents, ring glints move, cluster stars scintillate, nebula gas and dust deform internally, comet tails stream, and supernova knots brighten along expanding fronts. The home galaxy uses a 48-second rigid disk rotation sampled from immutable source coordinates, preventing cumulative winding or thinning during long sessions. The existing astronomy artwork supplies texture and morphology; it is no longer displayed as a floating static image.

The renderer shares one WebGL context and one 24fps animation clock, caches same-object frames, and pauses offscreen cards and hidden pages. A 96px sprite surface, color quantization and dither add a slightly grainier game-art finish. Reduced-motion settings freeze the animation. If WebGL is unavailable, the original artwork remains visible as a static fallback.

The new Webb-inspired foreground is drawn from geometric pixel primitives every frame, including 18 mirror segments, five sunshield layers, the secondary mirror supports, spacecraft bus and solar array. Its projected optical axis points toward the center of the page. Structural reference: [NASA spacecraft diagram](https://science.nasa.gov/asset/webb/webb-telescope-spacecraft-diagram/).

The starfield moves vertically downward with fractional coordinates and continuous wrapping. Buttons, panels and tabs use a raised pixel-game HUD treatment.

Galaxy shape regression: run `node tests/create-galaxy-regression.cjs`, then open `/__galaxy-regression.html` in the local app. It exercises the actual production GPU shader at timestamps from startup through 10,000,000 seconds and checks every second of a full rotation for edge clipping, repeatable area and bounds at matching orbital phases, bounded density, stable brightness, and continuing animation. Remove `public/__galaxy-regression.html` after verification.

## Telescope identity and mission workspace

The original pixel logo is shared by the header and favicon. Telescope Relay is a locally hosted custom font with original 5×7 glyphs; rebuild it with `node scripts/build-interface-font.cjs`. Exam papers retain Georgia.

Small distant formations pass vertically through the background. The black mission map has irregularly placed formations and a Webb model that travels by task completion, eases between stops, and turns toward the nearest formation. Scroll the page or use **Expand reading view** to move the map above the reading workspace. Sentence dragging uses a text-only pointer layer with an animated drop, plus click and keyboard alternatives.

Mission maps also show up to nine smaller formations from the current host galaxy, with faster live materials and subtle orbital movement. Home background depth changes size, brightness and travel speed; spatial placement favors natural gaps. The lowercase descenders in Telescope Relay share the normal x-height. Rebuild browser and search favicon assets from the logo with `node scripts/build-favicons.cjs`.

## Space-travel effects

The sky and mission map share bright and dim pixel stars, diagonal asteroid belts with clusters and singles, and changing color auras around formations. Boost starts a short foreground star tunnel immediately; Hyper Jump uses a longer, denser transition. Exiting a mission cancels pending jump timers and clears its visual effect. Reduced-motion preferences keep the travel announcement without moving tunnel particles.

Sentence previews flip to the left near the right screen edge and clamp inside the viewport. Side hysteresis prevents flicker at the flip threshold. For visual checks, `node tests/create-travel-review.cjs` creates temporary `/__travel-review.html` and `/__drag-review.html` pages against the production render and drag functions; remove both generated HTML files after reviewing them.

Saved results use `mission_attempts`, keyed by student, date, paper, stage, and task. Initialization copies legacy `attempts` records without deleting them; repeat initialization does not overwrite newer records. Old Launches links include the paper ID to keep reviews separate.

Run exam and migration regression checks with `node --test tests/exam-missions.test.cjs`.
