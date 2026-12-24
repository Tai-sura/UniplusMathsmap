# Uni+《一個點嘅旅程》V5.11 Interactive Mathsmap Playbook

> **Document Purpose**: End-to-end engineering, curriculum, QA, and deployment playbook for **Uni+《一個點嘅旅程》(`UniplusMathsmap`) V5.11 (Rev 3)** — 7-station pure coordinate geometry focus and Calm Minimal UI, built on the Uni+ Interactive STEM Learning Engine V2.1 contract.
>
> **V5.0–V5.11 Release Summary (from backup tag `v4.6-10station`, synced to `Mathsmap` PR #17)**: Narrowed to **7 `1:1` equal-aspect pure-geometry stations** (`s0` 點（圓心）, `s1` 多一點（連線）, `s2` 軌跡 Locus — **6 core HKDSE loci incl. Circle & Parabola**, `s3` 斜線（關係）, `s4` 圓方程 — **Standard Form first**, `s5` 直徑出圓／內圓 incl. `analyzeRightTriangleCircles`, `s6` 四心 — colour-paired dual multi-select, zero-centre state, decoupled Pts/Lines & 12 construction lines), unified 2-row `#console-deck` + `⚙ #options-popover`, unified 4-tab `#handbook-modal` (`deriv`/`cards`/`glossary`/`handbook`), locked static Lab base cameras + `dragPlot` transform snapshot (zero drag flicker), left-wing zero-occlusion Darwin Bird mascot, storage schema **v5** (`uniplus_mathsmap_v5_progress`), **20 MC + 4 Paper 1 LQs** (5 inline SVG figures), **12 DSE cards**, **6 `LOCUS_QUICK_REF` rows**, **16 glossary terms**, **14 MiniMax `speech-2.8-hd` `audioMode: 'mp3'` bilingual tracks (44 per-cue segments, −20.53 to −20.46 LUFS, 8.745 MB)**, **98/98 math tests (`MAT-001`..`MAT-098`)**, and **22,160 fuzz renders**.
>
> **V5.11 Story Tour Update**: 22-beat conversational Audio-Master guided tour (**44 bilingual cues**, 7 stations × 2 tracks) connected by one hero circle `O(3, 4), R = 5` and one `6–8–10` right triangle `A(0, 0), B(6, 0), C(0, 8)`, including Rev 2 dual-ASR pronunciation fixes (9 flags across 6 tracks) and Rev 3 Cantonese ear-check fixes (`相設`/`設點` homophone for `cit3`, removing `喇` after `直徑`, fluent `喺個圓上面點樣郁`, and `同重心 G。`).
>
> **Baseline Preservation Rule**: Never modify or delete `一個點嘅旅程.html` (V1 baseline), `3D-EAR-AI-AGENT-REFERENCE.md`, `3d-eye-simulator-playbook.md`, or `PROJECTILE_MOTION_PLAYBOOK.md`.

---

## 1. Architecture & Module Responsibilities

| File | Role | Contract Highlights |
|---|---|---|
| `src/mathEngine.js` | Zero-DOM Mathematical SSOT | Pure IEEE-754 internal arithmetic with `PRECISION_POLICY`, general-form lines `Ax+By+C=0`, `cleanZero`, `roundHalf` (`-0` normalized), `reduceLinearCoeffs` (extended scales + `√3` angle-bisector surds), `perpendicularThroughPoint`, `footOfPerpendicular`, `evaluateLocus` (`bisector`, `circle`, `apollonius`, `angle`, `parallel`, `diameter`, `midline`, `parabola` + coincident guards), `analyzeGeneralCircle` & `formatGeneralCircle` (reduced `k=0` / `D=E=0` no-locus formatting), `analyzeRightTriangleCircles`, `solveExternalTangents`, `analyzeTriangleCentres`, `analyzeTriangleConstructions` (3 construction lines per centre + geometric markers), recursive `parseRichMathRuns` AST (`\frac`, `\sqrt`, `^{sup}`, `_{sub}`) + `toPlainMathText` flattening. |
| `src/plotEngine.js` | 2D Neon Blackboard Canvas Engine | `Plot` class enforcing equal aspect ratio `sx === sy` across all 7 geometric stations (`square: true`), live scale metadata (`isSquare`, `gridCellX`/`Y`, `tickStepX`/`Y`), deep obsidian glass `panelR` cards with gold hairline accent, neon glow primitives, `dot` finite guard, Rise/Run & right-angle glyphs. |
| `src/tutorEngine.js` | Zero-DOM Kinematics & Left-Wing Darwin Bird | Planar 2-Bone IK (`solveTwoBoneArm` with `outsideElbow`), 4-stage `gestureEnvelope`, smooth damped `computeHeadAngle`, `computeSmartDodge`, free-drag canvas pinning, left-wing zero-occlusion staging (avoiding ticks, labels, dots, badges, and UI overlays), auto-facing mirror IK (frozen during active drags), semantic `fly-in` / `hop` / `pop-in` / `land`, 4-quadrant bubble placement, mixed CJK+ASCII `wrapText`, and Preference ① auto-restore on station switch. |
| `src/tutorCues.js` | Zero-DOM SSOT Tutor Cue Resolver (`S0`–`S6`) | Derives focal coordinates (`worldTarget` -> `screenTarget`), DSE trap alerts, Eureka reactions, Teacher Mode questions, and phase-locked flicker-free `resolveTimelineNarration` strictly from `mathEngine.js` across all 7 pure-geometry stations. |
| `src/stateManager.js` | Allowlist Deep Link, Progress (v5) & Stack | Explicit `NUMERIC_ALLOWLIST`, `ENUM_ALLOWLIST` (normalizing `geom`/`algebra` aliases), `BOOL_ALLOWLIST`, `tutor` (`0`/`1`), `console` (`full`/`sliders`/`hidden`), `speed` & `preset` serialization (internal query-param parsing only), `SessionStateStack` (`quiz` / `handbook` / `teacher` / `tour`), and `localStorage` progress store (`uniplus_mathsmap_v5_progress`, `STORAGE_SCHEMA_VERSION = 5`, persisting `mastery`, `quizAnswers`, and `lang` with safe `lang`-only migration from v2/v4 so retired 10-station indices do not collide). |
| `src/mathmapBridge.js` | HKDSE Bilingual Bridge | Parity-checked `UI_TEXT` (`zh-HK` / `en`, `brandTitle` & `footerText` aligned to V5.11, `scaleMapLabel` 7-station aligned, zero Share/Embed or GitHub keys), **20-item `QUIZ_BANK`** (non-spoiler hints, `level` `F`/`NF`, `marks`, bilingual `markingPoints` & vertical `proofRows`, SVG figure refs), `DSE_LOCUS_CARDS` (12 verified cards with bilingual vertical `proofRows`), `LOCUS_QUICK_REF` (6 rows), and **16-term `GLOSSARY`** with `F`/`NF` filter & station jumps. |
| `src/stationNotes.js` | Derivation Notes, Long Qs & SVG Figures | Station-by-station bilingual derivations, traps & exam tips (`#handbook-modal`), **4 Paper 1 long questions** (`LONG_QUESTIONS` with bilingual `markingPoints` & structured vertical `proofParts`), 5 crisp inline SVG exam figures (incl. exact orthogonal inradius foot in `t5-2019-p1-q17`), and `TEACHER_HANDBOOK` (`s0`–`s6`). |
| `src/locusMiniCanvas.js` | Animated Mini-Locus Cards | Live looping mini-canvas previews for core HKDSE locus types inside `#handbook-modal`. |
| `src/tourTimeline.js` | Zero-DOM Continuous Tour Cue SSOT (V5.11) | 7 stations, **22 beats (`audioMode: 'mp3'`, 44 bilingual cue entries)** with exact `libmpg123`-measured `tStart`/`tEnd` and `durationSec` synced to `audio/manifest.json` (`<= 0.02s`), delayed chained tweens (`tweenDelay`), hero ghost memory overlays, motion arrows, spotlight rings, tutor choreography, and continuity chapter cards. |
| `src/tourAudioEngine.js` | Audio-Master Timeline Engine | Three decoupled clocks (`narrationTime`, `simTime`, `pulseTime`) scaled cleanly by playback rate, WebAudio `blob:` preloading (**14 MP3 tracks** across `tour_zh` / `tour_en`), persistent `HTMLAudioElement` reuse + `preloadTrack` next-station caching, `seekToFraction`, `getTourSyncSnapshot` (incl. `paused`/`ended`), `autoplayBlocked` recovery callbacks, plus optional Web Speech API fallback. |
| `src/scenes.js` | Bilingual Interactive Stations (`S0`–`S6`) | 7 pure-geometry stations with locked static Lab base cameras (`s0, s1, s2, s4 standard, s5 incircle, s6`), near-collinear `s6` bounds cap, free point dragging with 1-to-1 slider sync, same-side slope handle lock, `s2` 6 core loci (incl. Circle & Parabola), `s4` Standard Form first, `s5` right-`△` circum/incircle, and `s6` Four Centres colour-paired dual multi-select (zero-centre state + decoupled `Pts`/per-centre `Lines` + 12 construction lines). |
| `src/app.js` | Shell Controller & Verification API | Wires `TutorController`, frozen `dragPlot` transform snapshot during drag release, throttled Dock updates on drag, continuous uninterrupted Audio-Master Tour synced to `tourTimeline.js`, unified SVG icon chrome, `setConsoleMode` / `cycleConsoleMode` (`KeyC`, `full -> sliders -> hidden`), mobile `#btn-zoom-toggle`, `renderProofSheet` / `setRichMathText`, unified 4-tab `#handbook-modal`, modal focus trap (`inert` + `Tab` wrap + cross-browser `event.currentTarget` opener restore + close-button initial focus), language persistence + allowlisted `syncInternalUrl`, localized ARIA labels, debounced `ResizeObserver`, `visibilitychange` rAF pause, read-only production `window.__sim` (mutating methods & `window.__film` gated behind `?debug=1`). **No public Share / Embed UI or modal.** |
| `index.html` | Responsive Layout & Styles | Uni+ flagship Deep Obsidian + Warm Gold theme (`V5.11` title, brand & footer), single-row desktop icon bar (`≤ 52px`), 2-row mobile icon bar with `≥ 44×44px` touch buttons, collapsible `#stage-zoom` capsule, strict 2-row `#console-deck` + `⚙ #options-popover`, 3-state `data-console-mode="full|sliders|hidden"`, HKDSE vertical proof sheet styles, `#stage-scale` pill, universal `:focus-visible`, dark scrollbars, `tabular-nums`, Mobile Theatre Mode (`>= 68%` clear canvas + `76px` bottom-right WhatsApp safe zone), `prefers-reduced-motion` support. **No `#btn-share` or `#share-modal`.** |

---

## 2. Historical V1 Bug Fixes & V2.2–V5.11 Evolution

### 2.1 Eight V1 -> V2.0 Bug Fixes (Preserved)

1. **Bug 1 (Station 1 Dead Quiz Branch)**: Explicitly set `phase: 'q'` so selecting candidate lines A/B/C renders line `L₂` live with perpendicular right-angle indicator when `m₁m₂ = -1`.
2. **Bug 2 (Station 5 Locus Drag Lock & Missing Angle Bisector)**: Enabled true free dragging across the entire coordinate plane (`snapToLocus` defaults OFF) and rendered **both** perpendicular angle bisectors `y = x` and `y = -x`.
3. **Bug 3 (Station 2 Domain & `a = 0` Guard)**: Highlighted practical garden domain `0 < x < 12` alongside dashed algebraic extensions, and guarded `a = 0` so degenerate lines do not render a fake vertex.
4. **Bug 4 (Station 6 Circle Radius States & Leading Coeff)**: Separated `r² > 0` (real circle), `r² = 0` (point circle), and `r² < 0` (empty real locus); auto-divided `2x² + 2y²` by `leadCoeff = 2` before completing the square.
5. **Bug 5 (Station 7 Triangle Centres)**: Demonstrated that obtuse triangles push **both** Circumcentre `O` and Orthocentre `H` outside `△ABC`, while equilateral triangles unify `O = I = G = H` and guard against an undefined Euler line.
6. **Bug 6 (Station 3 Asymmetric Transform & `P -> P'`)**: Added non-symmetric curve families and live point mapping `P(x₀, y₀) -> P'(h + x₀/b, a·y₀ + k)` with `b = 0` collapse guard.
7. **Bug 7 (Prologue Vertical Line General Form)**: Moved line solver and plotter onto general form `Ax + By + C = 0` to support vertical lines `x = k` cleanly.
8. **Bug 8 (Mobile Theatre Mode & Container Resize)**: Added `ResizeObserver`-driven responsive canvas scaling, drawer controls, `>= 68%` Theatre canvas, and `76px` WhatsApp safe zone.

### 2.2 V2.2 Expansion Highlights

- **`S2` Station 1 Two-Point Form & Perpendicular Through `P₁`**: Added `s2-twopoint` preset, canvas-draggable `P₁` & `P₂`, fraction & decimal slope readout, general form `Ax + By + C = 0`, Rise/Run triangle, and `perpendicularThroughPoint(L, P₁)` toggle with right-angle square.
- **`S4` Station 3 Transformation Expansion**: Added `s4-cubic` and `s4-hv-compare` presets plus direct canvas dragging of reference point `P`.
- **`S5` Station 4 Exponential Semilog & Domain Guard**: Powered telemetry and plot via `M.analyzeLogDataset`, adding `s5-exp-semilog` dataset toggle and explicit warning pills when `(0, 3)` is excluded under `log(x)` due to `x > 0`.
- **`S6` Station 5 Parallel & Vertical Tangent Extensions**: Added `parallel` mode (`s6-parallel`) and `s7-vert-tangent` (`x = 5` tangent to `x² + y² = 25`), plus clickable `S9` constellation nodes.

### 2.3 V2.3 Upgrade Highlights

- **`footOfPerpendicular` SSOT & `S7` Tangent Square**: Exported `M.footOfPerpendicular(P, A, B)` in `src/mathEngine.js`; rendered exact `p.rightAngle(...)` marker at tangency points.
- **`S8` 4-Centre Step-by-Step Constructions (`O / I / G / H`)**: Extended `construct` mode (`S8_CONSTRUCT_STEPS`, 7 bilingual steps each) for `O`, `I`, `G`, and `H`, preserving `st.active` across mode tabs.
- **Exam-Grade Quiz Mode**: Added `All` / `Mistakes` / `Unanswered` filters, HKDSE `F`/`NF` + `marks` badge, `markingPoints` breakdown, live **Diagnostic Report**, and partial mistake retry (`#btn-quiz-retry-wrong`).
- **Cantonese Web Speech Fallback (`#btn-voice`) & Classroom Shortcuts**: Interactive voice toggle synced to `speed`, plus classroom keyboard shortcuts (`T/L/R/0–9`).

### 2.4 V2.4 Interactive Stick-Figure Tutor Highlights

- **Algorithmic Stick-Figure Kinematics (`src/tutorEngine.js`)**: Planar 2-bone IK (`solveTwoBoneArm`), 4-stage `gestureEnvelope`, damped gaze tracking (`computeHeadAngle`), blink/eyebrow/mouth separation, and `computeSmartDodge`.
- **Zero-DOM SSOT Tutor Cues (`src/tutorCues.js`)**: Real-time focal coordinates, bilingual 2-stage hints, DSE trap badges, Eureka bursts, and Teacher Mode classroom prompts strictly from `mathEngine.js`.
- **UI & Shortcut Controls**: Top-bar `#btn-tutor` toggle, `?tutor=0/1` internal URL param serialization, `KeyH` hint cycling, `Escape` bubble dismiss, and MIT-inspired kinematics credited in `ASSET-LICENSE-MANIFEST.json`.

### 2.5 V2.6–V3.0 Highlights & Code/IP Protection Rule

- **V2.6–V2.9**: Fixed 3-row console dock + infinite free-lab loop playback, V2.7 audit fixes (unique `P1`–`P5` / prefix-free Row 3, SSOT subtitles, canvas `aria-label`, `#sN` hash jumps), V2.8 full 6-type HKDSE Locus + cross-topic Circle/Centres + hint Quiz + `LOCUS_QUICK_REF`, and V2.9 agile draggable tutor.
- **V3.0 (Uni+ Flagship UI Unification — PR #10)**: Deep Obsidian + Warm Gold palette matching Projectile Motion, single-row top bar + slim utility strip, unified `#console-deck`, 2-row gold instrument slider cards, bottom-left `#stage-scale` (`1:1 等比例`), and mobile `390×844` zero-overflow bar wrap.
- **Code & IP Protection Rule (Mandatory — PR #11)**: NEVER include public Share / Embed buttons (`#btn-share`), modals (`#share-modal`), `<iframe>` copy boxes, internal worksheet filenames (`SM16`), third-party reference brand names (`MathVow`, `Facebook`), AI watermark strings (`豆包`), or public GitHub / repo / personal-owner / baseline-file links in shipped web files (`index.html`, `src/*.js`). Enforced permanently via `PUBLIC_BANNED_CI` in `scripts/verify_content_regression.mjs` and negative DOM/HTML assertions in `scripts/verify_point_journey_v2.py`.

### 2.6 V3.1–V4.6 Highlights

- **V3.1–V3.2**: Full SM16 fusion (10-station edition archived at tag `v4.6-10station`), `cleanZero` export & `S3` telemetry fix, `formatGeneralCircle` `k = 0` & negative leading coeff fixes, `reduceLinearCoeffs` + coincident-line `wholePlane` guards, strict `F`/`NF` filtering, Audio-Master beat sync, modal focus trap (`inert` + `Tab` wrap + opener restore), debounced `ResizeObserver`, `visibilitychange` rAF pause, and `window.__film` gated behind `?debug=1`.
- **V4.0–V4.6**: Darwin Bird mascot WebPs + Caveat WOFF2 self-hosted font, zoom/pan controls with equal-aspect invariant, kinetic Locus/Perp/Circle/Centres demos, raised superscripts/subscripts & stacked fraction proof sheets (`parseRichMathRuns`), free drag-scrubbable timeline bar, compact icon toolbar, and 3-state collapsible console (`full | sliders | hidden`).

### 2.7 V5.0–V5.11 Pure Geometry Focus & Bilingual Voice Release

- **V5.0 (PR #13, `bc6e92a`)**: Focused strictly on 7 `1:1` equal-aspect pure-geometry stations (`s0`–`s6`), Calm Minimal 2-row Console + `⚙ #options-popover`, unified 4-tab `#handbook-modal`, `v5` storage schema, 20 MC + 4 Paper 1 LQs (5 SVG figures), 12 DSE cards, 16 glossary terms, and `analyzeRightTriangleCircles`.
- **V5.1–V5.4 (PR #14–#17)**: Upgraded guided tour into a seamless 22-beat match-cut visual story linking hero circle `O(3, 4), r = 5` and `6–8–10` right `△ A(0, 0), B(6, 0), C(0, 8)` with delayed tweens, ghost memory overlays, spotlights, and chapter cards.
- **V5.5 (PR #18, `4eaf02e`)**: Fixed circle `formatGeneralCircle` argument order, displayed Standard Form first on `s4`, and restored Circle (`PA = r`) + Parabola (`PA = d(P, L)`) to `s2` (6 core loci & 6 `LOCUS_QUICK_REF` rows).
- **V5.6–V5.7 (PR #19–#20)**: Zero-occlusion Darwin Bird staged on the left wing (`MAT-095`), full point dragging across all 7 stations, and 1-to-1 slider sync on drag (`MAT-096`).
- **V5.8–V5.9 (PR #21–#22)**: Colour-paired Four Centres buttons, multi-select + zero-centre state, decoupled `Pts` & per-centre `Lines` toggles, and all 12 construction lines with geometric markers when `All` is active (`MAT-097`).
- **V5.10 (PR #23, `8a3f898`)**: Locked 6 Lab base cameras + frozen `dragPlot` transform snapshot (zero-jump release), same-side slope handle lock, throttled Dock updates on drag, `s6` near-collinear bounds cap, and `-0` normalization (`MAT-098`).
- **V5.11 Rev 1–Rev 3 (PR #24–#25, `a4db897` → `ad8c35c`)**: Replaced Web Speech tour with **14-track MiniMax `speech-2.8-hd` MP3 Audio-Master** (`tour_zh` female `1.02x` + `tour_en` male `1.00x`, 44 per-cue segments, `−20.53` to `−20.46 LUFS`, `8.745 MB`), retired legacy `tutor_zh` and `07-s7`–`09-s9` MP3s, resolved 9 dual-ASR pronunciation flags (Rev 2) and 4 Cantonese ear-check fixes (`相設`/`設點` for `cit3`, removing `喇` after `直徑`, fluent `喺個圓上面點樣郁`, and `同重心 G。`, Rev 3).

---

## 3. Deep Link Schema (Whitelisted URL Parameters — Internal Only)

All parameters are validated against allowlists in `src/stateManager.js` (no public Share/Embed generator UI):

- `lang`: `'zh'` | `'en'` (accepts `'zh-HK'`)
- `s`: station index `0..6` (also accepts `?scene=`, `?station=`, and live `#sN` hash jumps)
- `b` / `beat`: beat index within selected station (`?beat=` is 1-based)
- `still`: `'1'` (freezes animated tour beat for static QA inspection)
- `preset`: valid preset ID in target station (e.g. `s0-hero`, `s2-parabola`, `s2-bisector`, `s4-standard`, `s4-vert-tangent`, `s5-incircle`, `s6-obtuse`)
- `speed`: `'0.5'` | `'1'` | `'1.5'` | `'2'`
- `paused`: `'1'` | `'0'`
- `teacher` / `theatre` / `tutor`: `'1'` | `'0'` (`tutor=0` hides tutor on open)
- `console`: `'full'` | `'sliders'` | `'hidden'`
- `debug`: `'1'` (internal only — exposes `window.__film` test driver and mutating `__sim` helpers; hidden by default)
- Bounded numeric overrides (`NUMERIC_ALLOWLIST`, including `euler: [0, 1]`, `showAlgProof`), enums (`phase`, `family`, `mode`, `lineKind`, `active`, `locusMethod`), and booleans (`showPerp`, `snapToLocus`)

**Example Deep Links**:
- Four Centres Obtuse Triangle (`O` & `H` outside, `s6`, `paused`): `?lang=zh&s=6&preset=s6-obtuse&active=H&paused=1`
- Locus Parabola (`s2`, `en`, `still=1`): `?lang=en&s=2&preset=s2-parabola&still=1&paused=1`
- Circle Standard/General Form with Tutor Hidden (`s4`, `zh-HK`): `?lang=zh&s=4&preset=s4-standard&tutor=0&paused=1`

---

## 4. Responsive & Mobile Theatre QA Contract

Verified on Chromium and WebKit across desktop (`1440×900`, `1280×800`, `1180×740`), tablet (`768×1024`), phone portrait (`390×844`), embedded iframe (`390×743`), and phone landscape (`844×390`):
1. Zero horizontal overflow (`scrollWidth - innerWidth <= 1`), zero `#console-deck` overflow, and zero truncated buttons.
2. Mobile Theatre Mode clear stage height ratio `>= 0.68` of viewport height (`theatreClearRatio: 0.859`, tutor bubble suppressed cleanly in Theatre Mode).
3. Mobile `390×844` and short landscape `844×390` show `#transport-bar` above the fold with `>= 44×44px` portrait touch targets.
4. Bottom-right `76px` WhatsApp safe zone reserved (`window.innerWidth - right >= 76`).
5. Equal aspect `sx === sy` enforced on **all 7 stations (`s0`–`s6`)** (`aspectScenariosOk: 29`).

---

## 5. Three-Layer Verification Commands

1. **Layer 1 — Zero-DOM Math, Tour Timeline, Scene Fuzz, Content/Security/`tUi()` Regression & Voice Manifest Audit (`98` checks + `22,160` fuzz renders + `15` scanned files + `PUBLIC_BANNED_CI` leak scan + `14`-track dry-run)**:
   ```bash
   node scripts/test_math_engine.mjs && node scripts/test_scenes_fuzz.mjs && node scripts/verify_content_regression.mjs && python3 scripts/build_mathsmap_voice.py --dry-run
   ```
2. **Layer 2 — Cross-Browser Playwright Matrix (Chromium + WebKit, incl. production read-only API check, WebKit opener restore, 29 aspect scenarios, 22 occlusion beats, 7 real drags, Step 8e Audio-Master MP3 preload & voiceId check)**:
   ```bash
   python3 scripts/verify_point_journey_v2.py
   ```
3. **Layer 3 — Visual & Release Audit**:
   - Inspect desktop, narrow-embed (`1180×740`), mobile (`390×844` `zh`/`en`), landscape (`844×390`), and tour sync screenshots with zero P0/P1/P2 defects before merging into `main`.

---

## 6. Bilingual Audio Status (V5.11 Rev 3 Integrated)

- Full per-cue narration scripts and measured timestamps live in `docs/CANTONESE-TOUR-SCRIPTS-MVP.md` (7 stations × 2 tracks = **14 MP3 files / 44 per-cue segments**, `8.745 MB` total).
- Tracks: `audio/tour_zh/00-s0.mp3`–`06-s6.mp3` (`Cantonese_ProfessionalHost（F)` @ `1.02x`) and `audio/tour_en/00-s0.mp3`–`06-s6.mp3` (`English_WiseScholar` @ `1.00x`). Legacy V2.5 `tutor_zh/*` and `07-s7`–`09-s9` MP3s were retired in V5.11.
- Synthesized via MiniMax `speech-2.8-hd`, loudness-normalized to **−20.53 to −20.46 LUFS** (`48 kHz / 128 kbps / Mono CBR`), and integrated via `audio/manifest.json` with Audio-Master per-cue synchronization and clickable autoplay recovery.
