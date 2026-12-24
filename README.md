# 《一個點嘅旅程》V5.11 — Uni+ Pure Geometry Interactive Journey

Current release: **V5.11 (Rev 3)** — 7-station pure coordinate geometry interactive lab with Calm Minimal UI, zero-flicker locked Lab cameras, colour-paired Four Centres multi-select, and a 14-track bilingual MiniMax `speech-2.8-hd` Audio-Master guided tour (`tour_zh` Cantonese female + `tour_en` English male). Built on **Uni+ Interactive STEM Learning Engine V2.1** while preserving the original baseline and backing up the full 10-station V4.6 release (git tag `v4.6-10station`, synced to `Mathsmap` PR #17).

## Key Features (V5.0–V5.11)

- **7-Station Pure Coordinate Geometry Mainline (`s0`–`s6`, ALL `1:1` Equal-Aspect `sx === sy`)**:
  1. `s0` 點（圓心）— `PA = r`, shift centre `A(h, k)`, in/on/outside check
  2. `s1` 多一點（連線）— distance `|AB|`, midpoint `M`, two-point line equation, vertical/horizontal lines
  3. `s2` 軌跡（Locus）— **6 core HKDSE loci** (`PA = PB` signature kinetic sweep, circle `PA = r`, pair of parallel lines, parallel midline, pair of ⊥ angle bisectors, and parabola `PA = d(P, L)` added in V5.5)
  4. `s3` 斜線（關係）— intersect, parallel, perpendicular `m₁m₂ = −1` (sign-flip trap), foot of perpendicular `d(P, L)`
  5. `s4` 圓方程 — **Standard Form first** `(x − h)² + (y − k)² = r²`, general form 3-state (`r² > 0 / = 0 / < 0`), `2x² + 2y²` leading-coeff trap (`k = 0/1/2/3`), slanted line (`Δ = 0`), vertical tangent `x = x₀`
  6. `s5` 直徑出圓／內圓 — Thales `∠APB = 90°` (hollow excluded `A, B`), tangent concyclic `GU` (2024 P1 Q17), chord perp. bisector through centre `G` (2017 P2 Q27), right `△` circumcircle (`R = a/2`) vs incircle (`r = (b + c − a)/2`, 3 tangent feet) via [`analyzeRightTriangleCircles`](./src/mathEngine.js)
  7. `s6` 四心 — `O / I / G / H` colour-paired dual multi-select (**zero-centre state supported**, independent `Pts` & per-centre `Lines` toggles, all **12 construction lines** with geometric markers when `All` is active), right `△`, obtuse `△` (`O & H` outside + Euler line `1:2`), equilateral (`O = I = G = H`), 7-step construction
- **Zero-Flicker Interaction & Left-Wing Darwin Bird (V5.6–V5.10)**:
  - Free point dragging across all 7 stations with **1-to-1 slider sync** and `-0` normalization.
  - Locked static Lab base cameras (`s0, s1, s2, s4 standard, s5 incircle, s6`) + frozen `dragPlot` transform snapshot during drag release (zero-jump release), same-side slope handle lock, throttled Dock updates, and near-collinear `s6` bounds cap.
  - **Zero-occlusion Darwin Bird mascot** staged on the **left wing**, avoiding rendered ticks, point labels, badges, and UI overlays across all 22 tour beats (facing frozen during active drag).
- **Calm Minimal UI (`index.html`, [`src/app.js`](./src/app.js))**:
  - Desktop top bar (`≤ 52px`): Brand + `EN` + 4 icons (`#btn-tour`, `#btn-handbook`, `#btn-quiz`, `#btn-theatre`).
  - Mobile top bar (`< 860px`): 2 clean rows with `≥ 44×44px` touch buttons, collapsed `#stage-zoom`, and Theatre Mode (`≥ 68%` clear canvas + `76px` bottom-right WhatsApp safe zone).
  - Strict **2-row Console Deck**: `#dock-row-1` (7 stations) + `#dock-row-2` (unified scenarios) + right-aligned **`#btn-options` `⚙` popover**, plus 3-state collapsible console (`full → sliders → hidden`, `KeyC`).
  - Unified 4-tab **`#handbook-modal`** (`deriv` 本站原理 | `cards` 12 真題卡 | `glossary` 詞彙與速查 + animated mini-locus canvases | `handbook` 教師手冊).
- **14-Track Bilingual Audio-Master Guided Tour (V5.11 Rev 3)**:
  - **7 stations × 2 tracks = 14 MP3s / 44 per-cue segments** (`audioMode: 'mp3'`, exact sample-accurate `cuesTiming` synced between `audio/manifest.json` and [`src/tourTimeline.js`](./src/tourTimeline.js)):
    - `tour_zh`: `Cantonese_ProfessionalHost（F)` @ `1.02x` (`audio/tour_zh/00-s0.mp3`–`06-s6.mp3`)
    - `tour_en`: `English_WiseScholar` @ `1.00x` (`audio/tour_en/00-s0.mp3`–`06-s6.mp3`)
  - Mastered at **48 kHz / 128 kbps / Mono CBR**, **−20.53 to −20.46 LUFS** (`8.745 MB` total), including Rev 2 dual-ASR fixes and Rev 3 Cantonese ear-check fixes (`相設`/`設點` homophone for `cit3`, removing `喇` after `直徑`, fluent `喺個圓上面點樣郁`, and `同重心 G。`).
  - Unified 22-beat story arc connecting one hero circle **`O(3, 4), R = 5`** and one **`6–8–10` right `△ A(0, 0), B(6, 0), C(0, 8)`** with delayed tweens, ghost overlays, spotlights, and chapter cards.
- **Pure-Function SSOT, Proof Sheets & Code Protection**:
  - Storage schema **v5** (`uniplus_mathsmap_v5_progress`) migrates `lang` safely from `v4`/`v2` without colliding retired 10-station mastery/quiz indices.
  - **20 MC + 4 Paper 1 long questions** (5 inline SVG figures, bilingual `markingPoints`, vertical proof sheets with stacked `.mfrac`, `.msqrt`, `1M/1A` pills), **12 verified DSE locus cards**, **6 `LOCUS_QUICK_REF` rows**, **16 pure-geometry glossary terms**.
  - Zero public Share / Embed UI or GitHub/repo/baseline links in shipped web files (`index.html`, `src/*.js`), enforced by `scripts/verify_content_regression.mjs`.

## Verification Commands

```bash
# Layer 1: Pure-function math (98/98 MAT-001..098), 7-scene fuzz (22,160 renders), 15-file content/security/tUi regression & voice manifest dry-run
node scripts/test_math_engine.mjs
node scripts/test_scenes_fuzz.mjs
node scripts/verify_content_regression.mjs
python3 scripts/build_mathsmap_voice.py --dry-run

# Layer 2: Cross-browser Playwright (Chromium + WebKit, 29 aspect checks, 22 occlusion beats, 7 real drags, Audio-Master MP3 preload, Theatre Mode)
python3 -u scripts/verify_point_journey_v2.py
```
