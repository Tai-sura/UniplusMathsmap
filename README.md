# 《一個點嘅旅程》V5.0 — Uni+ Pure Geometry Interactive Journey

Upgraded **V5.0** pure coordinate geometry interactive lab (7-station focus `1A + 2B` + Calm Minimal UI) built with **Uni+ Interactive STEM Learning Engine V2.1** while preserving the original baseline and backing up the full 10-station V4.6 release (git tag `v4.6-10station`, also synced to `Mathsmap` PR #17).

## What Changed in V5.0 (`1A + 2B` Pure Geometry Focus & Calm Minimal UI)

- **7-Station Pure Coordinate Geometry Mainline (`s0`–`s6`, ALL `1:1` Equal-Aspect `sx === sy`)**:
  1. `s0` 點（圓心）— `PA = r`, shift centre `A(h, k)`, in/on/outside check
  2. `s1` 多一點（連線）— distance `|AB|`, midpoint `M`, two-point line equation, vertical/horizontal lines
  3. `s2` 軌跡（Locus, **Choice 2B**: Parabola & Apollonius removed）— 4 core HKDSE loci (`PA=PB` signature kinetic sweep, pair of parallel lines, parallel midline, pair of ⊥ angle bisectors)
  4. `s3` 斜線（關係）— intersect, parallel, perpendicular `m₁m₂ = −1` (sign-flip trap), foot of perpendicular `d(P, L)`
  5. `s4` 圓方程 — general form 3-state (`r² > 0 / = 0 / < 0`), `2x² + 2y²` leading-coeff trap (`k = 0/1/2/3`), slanted line (`Δ = 0`), vertical tangent `x = x₀`
  6. `s5` 直徑出圓／內圓（**Choice 1A**）— Thales `∠APB = 90°` (hollow excluded `A, B`), tangent concyclic `GU` (2024 P1 Q17), chord perp. bisector through centre `G` (2017 P2 Q27), right `△` circumcircle (`R = a/2`) vs incircle (`r = (b + c − a)/2`, 3 tangent feet) via [`analyzeRightTriangleCircles`](./src/mathEngine.js)
  7. `s6` 四心 — `O / I / G / H`, right `△`, obtuse `△` (`O & H` outside + Euler line `1:2`), equilateral (`O = I = G = H`), 7-step construction
- **Calm Minimal UI (`index.html`, [`src/app.js`](./src/app.js))**:
  - Desktop top bar (`≤ 52px`): Brand + `EN` + 4 icons (`#btn-tour`, `#btn-handbook`, `#btn-quiz` badge `24`, `#btn-theatre`). Removed `#perspective-group` (`F`/`NF`) and desktop telemetry chip.
  - Mobile top bar (`< 860px`): 2 clean rows with 5 `≥ 44×44px` tool buttons (`導覽/手冊/小測/公式/劇院`), collapsed `#stage-zoom`, and Theatre Mode (`≥ 68%` clear canvas + `76px` bottom-right WhatsApp safe zone).
  - Strict **2-row Console Deck**: `#dock-row-1` (7 stations) + `#dock-row-2` (unified scenarios, zero duplicate mode row, zero inline toggle clutter) + right-aligned **`#btn-options` `⚙` popover** (Formula Panel, Darwin Mascot, Teacher Mode, scene-specific toggles, Reset Station).
  - 3-state collapsible console (`full → sliders → hidden`) via `#btn-console-mode` or `KeyC`.
  - Unified 4-tab **`#handbook-modal`** (`deriv` 本站原理 | `cards` 12 真題卡 | `glossary` 詞彙與速查 + 5 animated mini-locus canvases | `handbook` 教師手冊) replacing separate Notes & Glossary modals.
- **Pure-Function SSOT, Bilingual Proof Sheets & Code Protection**:
  - Storage schema **v5** (`uniplus_mathsmap_v5_progress`) migrates `lang` safely from `v4`/`v2` without colliding retired 10-station mastery/quiz indices.
  - **20 MC + 4 Paper 1 long questions** (5 inline SVG figures, bilingual `markingPoints`, vertical proof sheets with stacked `.mfrac`, `.msqrt`, `1M/1A` pills), **12 verified DSE locus cards**, **5 `LOCUS_QUICK_REF` rows**, **16 pure-geometry glossary terms**.
  - Continuous monotonic `audioMode: 'speech'` **14-cue story-driven guided tour** (7 stations × 2 cues, ~74.5s) linking one hero circle **`O(3, 4), R = 5`** and one **`6–8–10` right `△ A(0, 0), B(6, 0), C(0, 8)`** from start to finish (all extra traps & sub-cases stay in Free Lab scenarios). Dynamic `getContentBounds` framing on `s0`–`s2`.
  - Zero public Share / Embed UI or GitHub/repo/baseline links in shipped web files (`index.html`, `src/*.js`), enforced by `scripts/verify_content_regression.mjs`.

## Verification Commands

```bash
# Layer 1: Pure-function math (92/92 MAT-001..092), 7-scene fuzz renders & 15-file content/security/tUi regression
node scripts/test_math_engine.mjs
node scripts/test_scenes_fuzz.mjs
node scripts/verify_content_regression.mjs

# Layer 2: Cross-browser Playwright (Chromium + WebKit, calm minimal UI, options popover, 4-tab handbook, 20+4 quiz, Theatre Mode)
python3 -u scripts/verify_point_journey_v2.py
```
