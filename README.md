# 《一個點嘅旅程》V4.4 — Uni+ Interactive Mathematics Journey

Upgraded V4.4 interactive mathematics lab built with **Uni+ Interactive STEM Learning Engine V2.1** while preserving the original baseline intact.

## What Was Upgraded (V2 → V4.4)

- **Pure-Function SSOT Maths Engine ([`src/mathEngine.js`](./src/mathEngine.js))**: Zero-DOM solver covering all 10 stations (`s0`–`s9`) with `PRECISION_POLICY`, general-form lines (`Ax+By+C=0`), `reduceLinearCoeffs` (extended scale factors + `√3` surd angle-bisector labels + reduced chord bisectors), vertical lines, `a=0` degenerate guard, non-symmetric function families + Point Mapping $P \to P'$, log base & positive-domain validation, free-drag 6-type HKDSE locus + Apollonius circle + dual perpendicular angle bisectors + coincident-line `wholePlane` guard, 3-state circles (`r²>0`, `r²=0`, `r²<0`) with reduced `k=0` / `D=E=0` no-locus formatting, triangle centres (`O`/`I`/`G`/`H` outside obtuse $\triangle$, equilateral Euler guard; `S8` labelled `NF` with KS3 core × DSE Sec B coordinates note), and **89/89 passing unit tests** (`MAT-001`..`MAT-089`) plus **17,600+ fuzz renders**.
- **Bilingual HKDSE Bridge ([`src/mathmapBridge.js`](./src/mathmapBridge.js), [`src/stationNotes.js`](./src/stationNotes.js))**: Parity-checked `zh-HK` ↔ `en` UI text (enforced by static `tUi()` key audit), **16-term** EMI/CMI glossary, **12 verified DSE locus cards** (with fixed `dse*` i18n keys), **6 animated mini-locus cards**, **24 two-step MC + 5 Paper 1 long questions** (with 6 inline SVG figures, hints, **bilingual `markingPoints` on all 24 MC + 5 long questions**, and live canvas jumps), `LOCUS_QUICK_REF` (6 rows), and `R1–R5` study routes.
- **State Stack, Scrubbable Timelines & Audio-Master ([`src/stateManager.js`](./src/stateManager.js), [`src/tourAudioEngine.js`](./src/tourAudioEngine.js), [`src/app.js`](./src/app.js))**: `SessionStateStack`, storage schema **v4** (`uniplus_mathsmap_v4_progress`) persisting mastery, quiz answers, and language preference (with v2/v3 compatibility), strict `F`/`NF` filter, free drag-scrubbable playback bars (`#loop-scrub`, `#film-progress`, `#timeline`) with flicker-free phase-locked dynamic narration (`isScrubbing` quantization), **30 verified MP3 tracks** (`tour_zh` / `tutor_zh` / `tour_en`, normalized to `−20.5 LUFS`) synced via forward-only Audio-Master weights excluding `dur: 999` wait sentinels + wait-beat pause/resume, modal focus trap (`inert` + `Tab` wrap + cross-browser opener restore + close-button initial focus), allowlisted URL sync (`s`/`lang`/`view`/`preset`/`phase`/`mode`), localized ARIA labels, debug-gated mutating `window.__sim`/`window.__film` (`?debug=1`), and Mobile Theatre Mode (≥ 68% clear canvas + `76px` bottom-right WhatsApp safe zone).
- **UI/UX Craft & Code Protection (`index.html`)**: Uni+ Deep Obsidian + Warm Gold flagship UI with `tabular-nums`, wrapped mobile `.util-actions` (`#btn-theatre` visible inside `390×844`), ≥ 44×44 touch targets across `≤ 1180px` / landscape / portrait, and **zero public Share / Embed UI or GitHub/baseline links** in shipped web files (`index.html`, `src/*.js`), enforced by `scripts/verify_content_regression.mjs`.

## Verification Commands

```bash
# Layer 1: Pure-function math tests (MAT-001..089), scene fuzz renders & content/security/tUi regression
node scripts/test_math_engine.mjs
node scripts/test_scenes_fuzz.mjs
node scripts/verify_content_regression.mjs

# Layer 2: Cross-browser Playwright (Chromium + WebKit across responsive viewports, focus restore & V4.4 checks)
python3 scripts/verify_point_journey_v2.py
```
