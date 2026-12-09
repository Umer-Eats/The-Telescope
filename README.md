# The Telescope

A space-themed study game for the **AICE Global Perspectives** written exam (Paper 1 style). Students fly a pixel-art
spaceship through real galaxies while working through the exam's source-based questions in three escalating stages.

- **Stage 1:** drag pre-highlighted sentences into answer boxes.
- **Stage 2:** highlight the answers yourself.
- **Stage 3:** type answers from scratch; Questions 2 and 3 are marked by Gemini against a mark-scheme rubric.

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
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Stage 3 grading (default model `gemini-3.5-flash-lite`) |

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

- **Mission selection:** `/missions` lists eleven playable papers from `PAPERS` in `src/content/index.ts`, with question paper, documents and mark scheme links. Each paper opens at `/missions/[id]`. The old `/todays-mission` route redirects to the catalogue.
- **Difficulty:** all eleven missions have an editorial comparison in `src/content/difficulty-reviews.json`, based on their documents, questions and marking guidance. `src/lib/difficulty.ts` weights reading/concepts (20%), answer extraction (15%), evidence evaluation (35%) and argument comparison (30%). Weighted scores up to 2 / 2.7 / 3.4 / 4.2 / 5 map to Cadet / Pilot / Navigator / Commander / Admiral. The mission cards explain each rating. These are relative practice estimates, not official Cambridge ratings or student-performance predictions; Cadet still requires the full AICE standard. Unreviewed future papers receive an explicitly provisional reading-only estimate. Run regression checks with `node --test tests/difficulty.test.cjs`.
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
4. Add it to `PAPERS` in `src/content/index.ts`. Set `q1Marks` if Question 1 uses a different split from the default 2/3, and add paper-specific `q1Guidance`. Verify document restrictions, answer exclusions, and required selections in `buildTasks`.

The first five PapaCambridge missions cover youth justice, universal healthcare and international aid (May/June 2023), tourism (October/November 2024), and lithium extraction (May/June 2025). All have complete inserts, matching question papers and mark schemes under `public/papers/`. Sources and selection notes are recorded in [public/papers/SOURCES.md](public/papers/SOURCES.md). These papers use the current 45-mark format; Question 1's 3/2 or 2/3 mark split follows each original paper. Run content and scoring checks with `node --test tests/past-papers.test.cjs`.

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

The field atlas at `/field-guide` contains 77 illustrated entries across eleven real galaxies: 31 in the Milky Way, 5 in Andromeda, 15 in the Large Magellanic Cloud, 4 each in Whirlpool and Sombrero, and 3 each in Triangulum, the Small Magellanic Cloud, Pinwheel, Bode’s Galaxy, Cigar and Centaurus A. Entries include objects, regions and one explicitly unconfirmed planetary candidate, M51-ULS-1b. Proxima Centauri b is a confirmed Milky Way exoplanet; both planetary additions use artist concepts with unknown surface appearance clearly noted. Mission waypoints and ambient objects use this same host-scoped catalog, so unrelated galaxies do not share formations. Every object has a unique artwork cell, description, color-basis note and astronomy reference.

Planetary colors approximate reflected sunlight. Deep-space illustrations interpret optical emission and starlight; they are not calibrated photographs or naked-eye views. The home galaxy is labeled as an artist reconstruction. Full references and generation prompts are in `design/FORMATION-REFERENCES.md` and `design/formation-prompts.json`.

Run all catalog, sprite and guest-save checks with `node --test tests/*.test.cjs`.

## Live pixel animation

All 77 formation entries use a shared live material renderer. Planet surfaces rotate, gas bands and Earth clouds have separate currents, ring glints move, cluster stars scintillate, nebula gas and dust deform internally, comet tails stream, and supernova knots brighten along expanding fronts. The home galaxy uses a 48-second rigid disk rotation sampled from immutable source coordinates, preventing cumulative winding or thinning during long sessions. The existing astronomy artwork supplies texture and morphology; it is no longer displayed as a floating static image.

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

## Mission galaxies and second paper expansion

Five more complete PapaCambridge packs add population and migration (February/March 2023), hosting the Olympics (October/November 2023), the global coffee trade (February/March 2024), trophy hunting (February/March 2025), and climate activism (October/November 2025). The catalogue now has ten past papers plus the original specimen mission.

Every mission has a unique, explicit galaxy assignment in `MISSION_GALAXIES` in `src/game/galaxies.ts`. Catalogue order does not affect it. The catalogue card, active game, stage transitions and debrief use `missionGalaxy(paper.id)`. All three learning stages explore the assigned host; the three landmarks are revisited with increasing independence. Objects from other hosts are never relabeled or borrowed.

The 27 new artwork cells use the same built-in ImageGen technique as the original set: transparent 3×3 atlases, detailed pixel clusters, stepped silhouettes, natural optical colors and dithering. The original fourth atlas was supplied as a style reference. Prompts are preserved in `design/expanded-formation-prompts.json`; assets are `public/art/formations-natural-7.png` through `formations-natural-9.png`. The existing shared animated-material pipeline remains in use. `scripts/build-expanded-catalog.py` registers metadata only and never repaints the generated images.
