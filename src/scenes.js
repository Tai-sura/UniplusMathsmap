/**
 * Uni+ `一個點嘅旅程` V5.0 — 7-Station Pure Geometry Focus (`s0`..`s6`)
 * All 7 stations enforce 1:1 equal-aspect coordinates (`sx === sy`), zero duplicate
 * mode/preset rows (unified `scenarios`), <= 2–3 core sliders per view, and SSOT
 * math strictly from `src/mathEngine.js`.
 *
 * Order:
 *   0 (s0) 點（圓心）        — Point, Distance & Circle Centre (PA = r)
 *   1 (s1) 多一點（連線）    — Two Points, Distance, Midpoint & Line Equation
 *   2 (s2) 軌跡（Locus）     — 4 Core HKDSE Loci (PA=PB, Parallel, Midline, Angle Bisectors)
 *   3 (s3) 斜線（關係）      — Intersect, Parallel, Perpendicular & Foot of Perpendicular
 *   4 (s4) 圓方程            — General Form 3-State, k(x²+y²) Trap, Line & Vertical Tangency
 *   5 (s5) 直徑出圓／內圓    — Thales ∠APB=90°, Tangent Concyclic GU, Chord ⊥ Centre, Right △ Circum/Incircle
 *   6 (s6) 四心              — Triangle Four Centres (O, I, G, H), Obtuse O/H Outside, Equilateral & Steps
 */
import * as M from './mathEngine.js';
import { PAL, Plot, bg, fmtN, panelR, themePick } from './plotEngine.js';
import { S8_CONSTRUCT_STEPS } from './mathmapBridge.js';

function tourReveal(api, from = 0, to = 1) {
  if (!api || !api.tourMode || api.reducedMotion) return 1;
  const p = Number.isFinite(api.tourCueProgress) ? api.tourCueProgress : 1;
  if (to <= from) return p >= from ? 1 : 0;
  const u = Math.max(0, Math.min(1, (p - from) / (to - from)));
  return u * u * (3 - 2 * u);
}

function tourSpotColor(name, fallback = PAL.gold) {
  return (name && PAL[name]) || fallback;
}

function tourSpotBadge(api) {
  const sp = api && api.tourCue && api.tourCue.spotlight;
  if (!sp) return '';
  return api.lang === 'en' ? (sp.badgeEn || '') : (sp.badgeZh || '');
}

function heroGhostLabel(lang) {
  return lang === 'en' ? 'Hero ○ O(3,4), r=5' : '主角圓 O(3,4), r=5';
}

const S0_ORIGIN_CAM = { x0: -6, x1: 8, y0: -5.5, y1: 7.5 };
const HERO_CAM = { x0: -4, x1: 10, y0: -3, y1: 10 };
const ORIGIN_CAM = { x0: -6, x1: 7, y0: -5, y1: 6 };
const OBTUSE_CAM = { x0: -5, x1: 9.5, y0: -6, y1: 10.5 };

function lerpCam(a, b, t) {
  const u = Math.max(0, Math.min(1, Number(t) || 0));
  return {
    x0: a.x0 + (b.x0 - a.x0) * u,
    x1: a.x1 + (b.x1 - a.x1) * u,
    y0: a.y0 + (b.y0 - a.y0) * u,
    y1: a.y1 + (b.y1 - a.y1) * u,
  };
}

function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (k === 'cls') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && v && typeof v === 'object') {
        for (const sk in v) {
          if (sk.startsWith('--')) e.style.setProperty(sk, v[sk]);
          else e.style[sk] = v[sk];
        }
      } else if (k.startsWith('on') && typeof v === 'function') {
        e.addEventListener(k.slice(2), v);
      } else if (v !== false && v != null) {
        e.setAttribute(k, v === true ? '' : String(v));
      }
    }
  }
  const add = (kid) => {
    if (kid == null) return;
    if (Array.isArray(kid)) kid.forEach(add);
    else e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  };
  kids.forEach(add);
  return e;
}

function niceExpandBound(val, step, span, isMax, hardMin, hardMax) {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 0.5;
  const grid = Math.max(safeStep, 0.5);
  const pad = span <= 10 ? Math.max(1, safeStep * 2) : Math.max(2, safeStep * 4);
  if (isMax) {
    let next = Math.ceil((val + pad * 0.5) / grid) * grid;
    if (next < val) next = Math.ceil(val / safeStep) * safeStep;
    if (Number.isFinite(hardMax)) next = Math.min(hardMax, Math.max(next, Math.min(hardMax, val)));
    return Math.round(next * 1000) / 1000;
  }
  let next = Math.floor((val - pad * 0.5) / grid) * grid;
  if (next > val) next = Math.floor(val / safeStep) * safeStep;
  if (Number.isFinite(hardMin)) next = Math.max(hardMin, Math.min(next, Math.max(hardMin, val)));
  return Math.round(next * 1000) / 1000;
}

function sliderCtrl(o) {
  const fmt = o.fmt || ((v) => M.fmtNum(v, { dp: 2 }));
  const stepNum = Number(o.step);
  const hardMin = o.hardMin !== undefined ? Number(o.hardMin) : -1000;
  const hardMax = o.hardMax !== undefined ? Number(o.hardMax) : 1000;
  const lbl = el('span', { cls: 'slabel', text: o.label });
  const out = el('span', { cls: 'sval' });
  const head = el('div', { cls: 'slider-head' }, lbl, out);
  const initMin = Math.min(Number(o.min), Number.isFinite(Number(o.value)) ? Number(o.value) : Number(o.min));
  const initMax = Math.max(Number(o.max), Number.isFinite(Number(o.value)) ? Number(o.value) : Number(o.max));
  const input = el('input', {
    type: 'range',
    min: initMin,
    max: initMax,
    step: o.step,
    value: o.value,
    'aria-label': o.ariaLabel || o.label,
  });
  let userInteracting = false;
  let lastLiveVal = NaN;
  let lastLiveText = '';
  const syncPct = (v) => {
    const mn = Number(input.min);
    const mx = Number(input.max);
    const span = Math.max(1e-9, mx - mn);
    const pct = Math.max(0, Math.min(100, ((Number(v) - mn) / span) * 100));
    input.style.setProperty('--pct', `${pct}%`);
  };
  const endInteract = () => { userInteracting = false; };
  input.addEventListener('pointerdown', () => { userInteracting = true; });
  input.addEventListener('pointerup', endInteract);
  input.addEventListener('pointercancel', endInteract);
  input.addEventListener('change', endInteract);
  input.addEventListener('input', () => {
    const v = parseFloat(input.value);
    out.textContent = fmt(v);
    syncPct(v);
    lastLiveVal = v;
    lastLiveText = '';
    o.onInput(v);
    if (o.key && typeof input.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      input.dispatchEvent(new CustomEvent('mathsmap:slider', {
        bubbles: true,
        detail: { key: o.key, label: o.label, value: v },
      }));
    }
  });
  const initV = parseFloat(input.value);
  out.textContent = fmt(initV);
  syncPct(initV);
  const wrap = el('label', { cls: 'slider' }, head, input);
  if (o.key) wrap.dataset.sliderKey = o.key;

  const expandFor = (v) => {
    const safeStep = Number.isFinite(stepNum) && stepNum > 0 ? stepNum : 0.5;
    let mn = Number(input.min);
    let mx = Number(input.max);
    const span = Math.max(1, mx - mn);
    if (v < mn) {
      mn = niceExpandBound(v, stepNum, span, false, hardMin, hardMax);
      if (v < mn) mn = Math.floor(v / safeStep) * safeStep;
      input.min = String(mn);
    }
    if (v > mx) {
      mx = niceExpandBound(v, stepNum, span, true, hardMin, hardMax);
      if (v > mx) mx = Math.ceil(v / safeStep) * safeStep;
      input.max = String(mx);
    }
    return { mn, mx };
  };

  const ctrl = {
    wrap,
    input,
    out,
    set(v, opts = {}) {
      const num = Number(v);
      if (!Number.isFinite(num)) return;
      if (opts.expand) expandFor(num);
      input.value = String(num);
      out.textContent = fmt(num);
      syncPct(Number(input.value));
      lastLiveVal = num;
      lastLiveText = '';
    },
    setKineticLive(active, v, opts = {}) {
      const isLive = Boolean(active);
      const wasLive = wrap.classList.contains('kinetic-live');
      if (wasLive !== isLive) wrap.classList.toggle('kinetic-live', isLive);
      if (!isLive) { lastLiveVal = NaN; lastLiveText = ''; return; }
      if (userInteracting) return;
      const num = Number(v);
      if (!Number.isFinite(num)) return;
      if (wasLive && Math.abs(num - lastLiveVal) < 1e-4 && (opts.displayText || '') === lastLiveText) return;
      if (opts.expand) expandFor(num);
      input.value = String(num);
      out.textContent = opts.displayText !== undefined ? opts.displayText : fmt(num);
      syncPct(num);
      lastLiveVal = num;
      lastLiveText = opts.displayText || '';
    },
  };
  wrap._sliderCtrl = ctrl;
  return ctrl;
}

function choiceBtn(label, onClick, opt = {}) {
  return el('button', {
    cls: 'btn ' + (opt.cls || ''),
    text: label,
    style: opt.color ? { '--bc': opt.color } : null,
    onclick: onClick,
  });
}

function attachDrag(sceneObj, list, p) {
  sceneObj._p = p;
  sceneObj._handles = list.map((h) => ({
    id: h.id,
    x: p.X(h.x),
    y: p.Y(h.y),
    wx: h.x,
    wy: h.y,
    r: h.r || 26,
  }));
}

function clampVal(v, mn, mx) {
  return Math.max(mn, Math.min(mx, v));
}

function roundHalf(v) {
  const r = Math.round(v * 2) / 2;
  return r === 0 ? 0 : r;
}

function slopeHandleX(m, cVal, p, lockedSign = 0) {
  if (lockedSign === 1 || lockedSign === -1) {
    const base = 3 * lockedSign;
    const inY = (y) => y >= p.y0 + 0.9 && y <= p.y1 - 0.9;
    if (inY(m * base + cVal)) return base;
    if (Math.abs(m) > 0.1) {
      const targetY = clampVal(cVal + m * base, p.y0 + 1.1, p.y1 - 1.1);
      const sx = (targetY - cVal) / m;
      const mag = clampVal(Math.abs(sx), 0.75, 4.5);
      return lockedSign * Math.round(mag * 2) / 2;
    }
    return 1.5 * lockedSign;
  }
  const tryX = Math.abs(m) > 2 ? 1.5 : 3;
  const inY = (y) => y >= p.y0 + 1 && y <= p.y1 - 1;
  if (inY(m * tryX + cVal)) return tryX;
  if (inY(-m * tryX + cVal)) return -tryX;
  const yMid = clampVal(cVal + m * 2, p.y0 + 1.2, p.y1 - 1.2);
  if (Math.abs(m) > 0.1) {
    const sx = clampVal((yMid - cVal) / m, -4, 4);
    if (Math.abs(sx) >= 1) return Math.round(sx * 2) / 2;
  }
  return tryX;
}

function resolveSlopeHandleX(sc, handleId, m, cVal, p, api) {
  sc._dragSlopeSigns = sc._dragSlopeSigns || {};
  if (api && api.isUserDraggingMath && api.dragHandle === handleId) {
    return slopeHandleX(m, cVal, p, sc._dragSlopeSigns[handleId] || 1);
  }
  const hx = slopeHandleX(m, cVal, p, 0);
  sc._dragSlopeSigns[handleId] = hx >= 0 ? 1 : -1;
  return hx;
}

function isKineticActive(st, api) {
  return Boolean(st && st.kineticDemo !== false && !(api && api.reducedMotion) && !(api && api.teacherMode));
}

function formatStdCircle(h, k, r) {
  const ch = M.cleanZero(h);
  const ck = M.cleanZero(k);
  const hx = ch === 0 ? 'x^{2}' : `(x ${ch > 0 ? '−' : '+'} ${fmtN(Math.abs(ch))})^{2}`;
  const ky = ck === 0 ? 'y^{2}' : `(y ${ck > 0 ? '−' : '+'} ${fmtN(Math.abs(ck))})^{2}`;
  return `${hx} + ${ky} = ${fmtN(r * r)}`;
}

function formatStdCircleFromR2(h, k, r2) {
  const ch = M.cleanZero(h);
  const ck = M.cleanZero(k);
  const cr2 = M.cleanZero(r2);
  const hx = ch === 0 ? 'x^{2}' : `(x ${ch > 0 ? '−' : '+'} ${fmtN(Math.abs(ch))})^{2}`;
  const ky = ck === 0 ? 'y^{2}' : `(y ${ck > 0 ? '−' : '+'} ${fmtN(Math.abs(ck))})^{2}`;
  const rhs = cr2 < 0 ? `−${fmtN(Math.abs(cr2))}` : fmtN(cr2);
  return `${hx} + ${ky} = ${rhs}`;
}

/* ============================================================================
 * 0 (s0) | 點・距離 — Point, Distance Formula & Standard Circle Form Intro
 * ============================================================================ */
const S0_SCENARIOS = [
  {
    id: 'g0-circle',
    pedagogy: 'P1',
    label: { zh: '距離公式 PA = r', en: 'Distance PA = r' },
    vals: { phase: 'circle', circH: 0, circK: 0, circR: 3, px: 3, py: 0, kineticDemo: true },
  },
  {
    id: 'g0-shift',
    pedagogy: 'P2',
    label: { zh: '圓心平移 (h, k)', en: 'Shift Centre (h, k)' },
    vals: { phase: 'shift', circH: 2, circK: -1, circR: 4, px: 6, py: -1, kineticDemo: true },
  },
  {
    id: 'g0-check',
    pedagogy: 'P3',
    label: { zh: '點與圓位置判定', en: 'In / On / Outside' },
    vals: { phase: 'check', circH: 1, circK: 2, circR: 3, px: 4.5, py: 4, kineticDemo: false },
  },
];

const S0 = {
  id: 's0',
  level: 'GEOM',
  chapter: { zh: '第 1 站', en: 'Station 1' },
  short: { zh: '點・距離', en: 'Point & Dist.' },
  dockTitle: { zh: '點・距離', en: 'Point & Dist.' },
  title: { zh: '點與距離公式：從圓心 A(h, k) 到圓標準式', en: 'Point & Distance Formula: From A(h, k) to Standard Circle Form' },
  isGeometric: true,
  modes: [],
  scenarios: S0_SCENARIOS,
  presets: S0_SCENARIOS,
  init() {
    return {
      phase: 'circle',
      circH: 0, circK: 0, circR: 3,
      px: 3, py: 0,
      kineticDemo: true,
      activePreset: 'g0-circle',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '一切由一個點 [[A(h, k)]] 開始，保持距離 [[PA = r]] 掃一圈就係圓。', en: 'Start at one point [[A(h, k)]]; keeping distance [[PA = r]] sweeps a circle.' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    const h = st.circH ?? 0;
    const k = st.circK ?? 0;
    const r = Math.max(1, st.circR ?? 3);
    const xs = [h - r, h + r, st.px ?? h];
    const ys = [k - r, k + r, st.py ?? k];
    return { x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, y0: Math.min(...ys) - 1, y1: Math.max(...ys) + 1 };
  },
  getTelemetry(st, lang) {
    const h = st.circH ?? 0;
    const k = st.circK ?? 0;
    const r = st.circR ?? 3;
    const px = st.px ?? h + r;
    const py = st.py ?? k;
    const d = Math.hypot(px - h, py - k);
    const diff = d - r;
    const status = Math.abs(diff) < 0.08
      ? { t: lang === 'en' ? `PA = ${fmtN(d)} = r (On circle ✓)` : `PA = ${fmtN(d)} = r（圓上 ✓）`, color: PAL.green }
      : diff < 0
        ? { t: lang === 'en' ? `PA = ${fmtN(d)} < r (Inside)` : `PA = ${fmtN(d)} < r（圓內）`, color: PAL.blue }
        : { t: lang === 'en' ? `PA = ${fmtN(d)} > r (Outside)` : `PA = ${fmtN(d)} > r（圓外）`, color: PAL.pink };
    return [
      { t: `A(${fmtN(h)}, ${fmtN(k)}) · r = ${fmtN(r)}`, color: PAL.gold, bold: true },
      { t: formatStdCircle(h, k, r), color: PAL.cyan, mono: true },
      status,
    ];
  },
  getOptions(st, lang, api) {
    return [
      {
        id: 'opt-kinetic',
        label: lang === 'en' ? 'Kinetic sweep' : '動態掃描示範',
        checked: st.kineticDemo !== false,
        onToggle: () => {
          st.kineticDemo = !(st.kineticDemo !== false);
          if (st.kineticDemo && typeof api.replayLoop === 'function') api.replayLoop();
          api.refresh();
        },
      },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    const stopK = () => { st.kineticDemo = false; };
    const sH = sliderCtrl({ key: 'circH', label: 'h (A.x)', min: -5, max: 5, step: 0.5, value: st.circH, hardMin: -8, hardMax: 8, onInput: (v) => { st.circH = v; api.explore(); } });
    const sK = sliderCtrl({ key: 'circK', label: 'k (A.y)', min: -5, max: 5, step: 0.5, value: st.circK, hardMin: -8, hardMax: 8, onInput: (v) => { st.circK = v; api.explore(); } });
    const sR = sliderCtrl({ key: 'circR', label: 'r', min: 1, max: 6, step: 0.5, value: st.circR, hardMin: 1, hardMax: 8, onInput: (v) => { st.circR = v; if (st.phase === 'circle') { const ang = Math.atan2((st.py ?? 0) - st.circK, (st.px ?? 3) - st.circH); st.px = st.circH + v * Math.cos(ang); st.py = st.circK + v * Math.sin(ang); } api.explore(); } });
    const wraps = [sH.wrap, sK.wrap, sR.wrap];
    if (st.phase === 'shift' || st.phase === 'check') {
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -6, max: 6, step: 0.5, value: st.px ?? 0, hardMin: -10, hardMax: 10, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -6, max: 6, step: 0.5, value: st.py ?? 0, hardMin: -10, hardMax: 10, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
      wraps.push(sPx.wrap, sPy.wrap);
    }
    const row = el('div', { cls: 'row' }, ...wraps);
    row.addEventListener('pointerdown', () => { if (st.phase === 'check') stopK(); });
    return el('div', { cls: 'ctrl-stack' }, row);
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S0._st = st;
    const h = st.circH ?? 0;
    const k = st.circK ?? 0;
    const r = Math.max(1, st.circR ?? 3);
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;

    if (inTour) {
      const cam = cueIdx >= 3
        ? lerpCam(S0_ORIGIN_CAM, HERO_CAM, Math.max(0, Math.min(1, h / 3)))
        : S0_ORIGIN_CAM;
      const p = new Plot(c, W, H, cam.x0, cam.x1, cam.y0, cam.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
      p.grid(14, 13);
      p.axes({ label: true });

      let dragPx = st.px ?? h + r;
      let dragPy = st.py ?? k;

      if (cueIdx === 0) {
        // Beat 0: Empty plane -> A(0,0) pops in -> P(3,0) pops in -> segment AP grows (NO circle yet!)
        const pA = tourReveal(api, 0.02, 0.22);
        const pB = tourReveal(api, 0.24, 0.46);
        const pSeg = tourReveal(api, 0.48, 0.78);
        if (pSeg > 0.01) {
          p.progSeg(0, 0, 3, 0, pSeg, PAL.gold, { w: 2.9, glow: 11, tip: true });
        }
        if (pSeg >= 0.85) {
          p.label('PA = 3', 1.5, 0, { dy: -16, align: 'center', size: 11.5, color: PAL.gold, bold: true, pill: true });
        }
        p.popDot(0, 0, pA, PAL.gold, 6.8, { label: 'A(0, 0)', dx: -8, dy: 20, align: 'center', size: 12.5, bold: true, reducedMotion: api.reducedMotion });
        p.popDot(3, 0, pB, PAL.blue, 7.2, { label: 'P(3, 0)', dx: 12, dy: -14, size: 12.5, bold: true, reducedMotion: api.reducedMotion });
        dragPx = 3;
        dragPy = 0;
        S0._lastKineticPose = null;
      } else if (cueIdx === 1) {
        // Beat 1: Pure rotation sweep from (3,0) CCW 360° (NO pre-drawn spoiler circle!)
        const sweepP = tourReveal(api, 0.06, 0.80);
        const th = sweepP * Math.PI * 2;
        dragPx = 3 * Math.cos(th);
        dragPy = 3 * Math.sin(th);
        if (sweepP >= 0.99) {
          p.arc(0, 0, 3, PAL.cyan, { w: 2.8, glow: 12, fill: themePick('rgba(130,196,255,.07)', 'rgba(29,78,216,.07)') });
        } else if (sweepP > 0.01) {
          p.arc(0, 0, 3, PAL.gold, { w: 3.1, glow: 14, a0: 0, a1: th });
        }
        p.seg(0, 0, dragPx, dragPy, PAL.gold, { w: 2.6, glow: 10 });
        const rLen = Math.max(1e-6, Math.hypot(dragPx, dragPy));
        p.label('PA = 3', dragPx * 0.5, dragPy * 0.5, {
          dx: -(dragPy / rLen) * 18,
          dy: -(dragPx / rLen) * 18,
          align: 'center', size: 11.5, color: PAL.gold, bold: true, pill: true,
        });
        p.dot(0, 0, PAL.gold, 6.5, { label: 'A(0, 0)', dx: -8, dy: 20, align: 'center', size: 12.5, bold: true });
        p.kineticDot(dragPx, dragPy, { r: 7.5, label: 'P', dx: 12, dy: -12 });
        if (sweepP >= 0.99) {
          p.spotlight(0, 0, { color: PAL.cyan, intensity: 0.72, clock: api.clock, reducedMotion: api.reducedMotion });
        }
        S0._lastKineticPose = { valid: true, mode: 'circle', P: { x: dragPx, y: dragPy }, theta: th };
      } else if (cueIdx === 2) {
        // Beat 2: Keep centre fixed at (0,0), expand ONLY radius 3 -> 5 with Before-ghost & arrow
        dragPx = r;
        dragPy = 0;
        p.heroGhostCircle(0, 0, 3, { color: PAL.cyan, alpha: 0.30, dash: [5, 5], fill: themePick('rgba(130,196,255,.025)', 'rgba(29,78,216,.07)') });
        p.arc(0, 0, r, PAL.cyan, { w: 2.8, glow: 12, fill: themePick('rgba(130,196,255,.07)', 'rgba(29,78,216,.07)') });
        p.seg(0, 0, dragPx, 0, PAL.gold, { w: 2.7, glow: 10 });
        p.motionArrow(3, 0, 5, 0, tourReveal(api, 0.06, 0.55), PAL.gold, { label: 'r: 3 → 5', dx: 24, dy: 24, reducedMotion: api.reducedMotion });
        p.label(`PA = ${fmtN(r)}`, r * 0.5, 0, { dy: 20, align: 'center', size: 11.5, color: PAL.gold, bold: true, pill: true });
        p.dot(0, 0, PAL.gold, 6.5, { label: 'A(0, 0)', dx: -10, dy: 20, align: 'center', size: 12.5, bold: true });
        p.kineticDot(dragPx, 0, { r: 7.5, label: 'P', dx: 12, dy: -12 });
        if (r >= 4.9) {
          p.spotlight(dragPx, 0, {
            color: PAL.gold,
            intensity: tourReveal(api, 0.58, 0.74),
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Radius expands to 5' : '半徑放大 r = 5'),
            dx: 0,
            dy: -34,
          });
        }
        S0._lastKineticPose = null;
      } else {
        // Beat 3: Lock r=5, shift centre (0,0) -> O(3,4) with Before-ghost, displacement arrow & (0,0) ring
        dragPx = h + r * (-3 / 5);
        dragPy = k + r * (-4 / 5);
        p.heroGhostCircle(0, 0, 5, { color: PAL.cyan, alpha: 0.24, dash: [5, 5], fill: themePick('rgba(130,196,255,.02)', 'rgba(29,78,216,.07)') });
        p.motionArrow(0, 0, 3, 4, tourReveal(api, 0.02, 0.18), PAL.gold, { label: 'Δx=+3, Δy=+4', dx: 58, dy: 10, reducedMotion: api.reducedMotion });
        p.arc(h, k, r, PAL.cyan, { w: 2.8, glow: 12, fill: themePick('rgba(130,196,255,.08)', 'rgba(29,78,216,.07)') });
        if (Math.abs(h) > 1e-6 || Math.abs(k) > 1e-6) {
          p.seg(h, 0, h, k, themePick('rgba(255,213,138,.32)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
          p.seg(0, k, h, k, themePick('rgba(255,213,138,.32)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
        }
        p.seg(h, k, dragPx, dragPy, PAL.gold, { w: 2.6, glow: 10 });
        p.label(`PA = ${fmtN(r)}`, (h + dragPx) / 2, (k + dragPy) / 2, { dx: -36, dy: -12, align: 'center', size: 11.5, color: PAL.gold, bold: true, pill: true });
        p.dot(h, k, PAL.gold, 6.5, { label: `A(${fmtN(h)}, ${fmtN(k)})`, dx: -12, dy: -16, align: 'right', size: 12.5, bold: true });
        p.kineticDot(dragPx, dragPy, { r: 7.5, label: 'P', dx: 12, dy: -12 });
        if (Math.hypot(h - 3, k - 4) < 0.15) {
          p.spotlight(0, 0, {
            color: PAL.green,
            intensity: tourReveal(api, 0.62, 0.78),
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Passes (0,0)!' : '剛好過原點 (0,0)！'),
            dx: -26,
            dy: -36,
          });
        }
        S0._lastKineticPose = null;
      }

      const tele = S0.getTelemetry({ ...st, px: dragPx, py: dragPy }, api.lang);
      S0._lastPanelRect = panelR(c, W, 62, tele, { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S0, [
        { id: 'A', x: h, y: k, r: 24 },
        { id: 'P', x: dragPx, y: dragPy, r: 24 },
      ], p);
      return;
    }

    const kinOn = st.phase !== 'check' && isKineticActive(st, api);
    let drawPx = st.px ?? h + r;
    let drawPy = st.py ?? k;
    let sweepEnd = Math.PI * 2;
    if (kinOn) {
      const f = Number.isFinite(api.loopFrac) ? api.loopFrac : 0.2;
      const th = f * Math.PI * 2;
      drawPx = h + r * Math.cos(th);
      drawPy = k + r * Math.sin(th);
      sweepEnd = th;
      S0._lastKineticPose = { valid: true, mode: 'circle', P: { x: drawPx, y: drawPy }, theta: th };
    } else {
      S0._lastKineticPose = null;
    }

    const p = new Plot(c, W, H, -7, 7, -6, 6, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    p.grid(15, 14);
    p.axes({ label: true });

    // Circle outline (dashed base + bright swept arc when animating)
    const showSweepArc = kinOn && sweepEnd > 0.02;
    p.arc(h, k, r, showSweepArc ? themePick('rgba(255,213,138,.28)', 'rgba(180,83,9,.44)') : PAL.cyan, { w: showSweepArc ? 1.8 : 2.8, dash: showSweepArc ? [6, 5] : [], fill: showSweepArc ? themePick('rgba(130,196,255,.04)', 'rgba(29,78,216,.07)') : themePick('rgba(130,196,255,.08)', 'rgba(29,78,216,.07)') });
    if (showSweepArc) {
      p.arc(h, k, r, PAL.gold, { w: 3.1, glow: 14, a0: 0, a1: sweepEnd });
    }

    // Crosshair for centre (h, k) when shifted
    if (Math.abs(h) > 1e-6 || Math.abs(k) > 1e-6) {
      p.seg(h, 0, h, k, themePick('rgba(255,213,138,.32)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
      p.seg(0, k, h, k, themePick('rgba(255,213,138,.32)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
    }

    // Radius bar A -> P
    const d = Math.hypot(drawPx - h, drawPy - k);
    const onCirc = Math.abs(d - r) < 0.08;
    const barCol = onCirc ? PAL.gold : (d < r ? PAL.blue : PAL.pink);
    p.seg(h, k, drawPx, drawPy, barCol, { w: 2.6, glow: 10 });
    const mx = (h + drawPx) / 2;
    const my = (k + drawPy) / 2;
    const rLen = Math.max(1e-6, d);
    const nOffX = -((drawPy - k) / rLen) * 18;
    const nOffY = -((drawPx - h) / rLen) * 18;
    p.label(`PA = ${fmtN(d)}`, mx, my, { dx: nOffX, dy: nOffY, align: 'center', size: 11.5, color: barCol, bold: true, pill: true });

    // Handles A and P
    p.dot(h, k, PAL.gold, 6.5, { label: `A(${fmtN(h)}, ${fmtN(k)})`, dx: -8, dy: 18, align: 'center', size: 12.5, bold: true });
    p.kineticDot(drawPx, drawPy, { r: 7.5, label: 'P', dx: 12, dy: -12 });

    // Compact right telemetry card (desktop only via panelR)
    const tele = S0.getTelemetry(st, api.lang);
    S0._lastPanelRect = panelR(c, W, 62, tele, { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S0, [
      { id: 'A', x: h, y: k, r: 24 },
      { id: 'P', x: drawPx, y: drawPy, r: 24 },
    ], p);
  },
  drag(id, sx, sy, st) {
    const p = S0._p;
    if (!p) return;
    const wx = Math.round(p.invX(sx) * 2) / 2;
    const wy = Math.round(p.invY(sy) * 2) / 2;
    if (id === 'A') {
      const oldH = st.circH ?? 0;
      const oldK = st.circK ?? 0;
      st.circH = Math.max(-8, Math.min(8, wx));
      st.circK = Math.max(-8, Math.min(8, wy));
      if (st.phase === 'circle' && st.kineticDemo === false) {
        st.px = clampVal((st.px ?? 3) + (st.circH - oldH), -10, 10);
        st.py = clampVal((st.py ?? 0) + (st.circK - oldK), -10, 10);
      }
    } else if (id === 'P') {
      st.kineticDemo = false;
      st.px = Math.max(-10, Math.min(10, wx));
      st.py = Math.max(-10, Math.min(10, wy));
      if (st.phase === 'circle') {
        const nr = Math.hypot(st.px - st.circH, st.py - st.circK);
        st.circR = clampVal(roundHalf(nr), 1, 8);
      }
    }
  },
};

/* ============================================================================
 * 1 (s1) | 多一點（連線）— Two Points, Distance, Midpoint & Line Equation
 * ============================================================================ */
const S1_SCENARIOS = [
  {
    id: 'g1-segment',
    pedagogy: 'P1',
    label: { zh: '距離與中點 M', en: 'Distance & Midpoint' },
    vals: { phase: 'segment', x1: -2, y1: -1, x2: 4, y2: 3 },
  },
  {
    id: 'g1-line',
    pedagogy: 'P2',
    label: { zh: '兩點求直線方程', en: 'Two-Point Line Eq.' },
    vals: { phase: 'line', x1: -2, y1: 0, x2: 2, y2: 4 },
  },
  {
    id: 'g1-hv',
    pedagogy: 'P4',
    label: { zh: '垂直線 x=k／水平線', en: 'Vertical & Horizontal' },
    vals: { phase: 'hv', x0: 3, y0: 2 },
  },
];

const S1 = {
  id: 's1',
  level: 'GEOM',
  chapter: { zh: '第 2 站', en: 'Station 2' },
  short: { zh: '多一點・連線', en: 'Two Points' },
  dockTitle: { zh: '多一點・連線', en: 'Two Points' },
  title: { zh: '多一點（連線）：距離、中點、斜率與直線方程', en: 'Two Points: Distance, Midpoint, Slope & Line Equation' },
  isGeometric: true,
  modes: [],
  scenarios: S1_SCENARIOS,
  presets: S1_SCENARIOS,
  init() {
    return {
      phase: 'segment',
      x1: -2, y1: -1, x2: 4, y2: 3,
      x0: 3, y0: 2,
      activePreset: 'g1-segment',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '加多一點 B，就有 [[距離 |AB|]]、[[中點 M]] 同 [[斜率 m]]。', en: 'Add point B to unlock [[distance |AB|]], [[midpoint M]], and [[slope m]].' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    if (st.phase === 'hv') {
      const x0 = st.x0 ?? 3;
      const y0 = st.y0 ?? 2;
      return { x0: Math.min(-4, x0 - 2), x1: Math.max(5, x0 + 2), y0: Math.min(-4, y0 - 2), y1: Math.max(5, y0 + 2) };
    }
    return {
      x0: Math.min(-4, st.x1 - 2, st.x2 - 2),
      x1: Math.max(5, st.x1 + 2, st.x2 + 2),
      y0: Math.min(-4, st.y1 - 2, st.y2 - 2),
      y1: Math.max(5, st.y1 + 2, st.y2 + 2),
    };
  },
  getTelemetry(st, lang) {
    if (st.phase === 'hv') {
      const x0 = st.x0 ?? 3;
      const y0 = st.y0 ?? 2;
      return [
        { t: lang === 'en' ? `Vertical: x = ${fmtN(x0)} (slope undefined)` : `垂直線：x = ${fmtN(x0)}（斜率未定義）`, color: PAL.pink, bold: true },
        { t: lang === 'en' ? `Horizontal: y = ${fmtN(y0)} (m = 0)` : `水平線：y = ${fmtN(y0)}（m = 0）`, color: PAL.cyan, mono: true },
        { t: lang === 'en' ? `Meet at (${fmtN(x0)}, ${fmtN(y0)}) ⊥` : `交點 (${fmtN(x0)}, ${fmtN(y0)})，互相垂直`, color: PAL.green },
      ];
    }
    const dx = st.x2 - st.x1;
    const dy = st.y2 - st.y1;
    const dist = Math.hypot(dx, dy);
    const mx = (st.x1 + st.x2) / 2;
    const my = (st.y1 + st.y2) / 2;
    const L = M.lineGeneralFromPoints({ x: st.x1, y: st.y1 }, { x: st.x2, y: st.y2 });
    const frac = M.formatFractionSlope(dy, dx);
    const mStr = Math.abs(dx) < 1e-9
      ? (lang === 'en' ? 'slope undefined' : '斜率未定義')
      : `m = ${frac || fmtN(dy / dx)}`;
    if (st.phase === 'segment') {
      return [
        { t: `|AB| = ${fmtN(dist)} (Δx = ${fmtN(dx)}, Δy = ${fmtN(dy)})`, color: PAL.gold, bold: true },
        { t: lang === 'en' ? `Midpoint M = (${fmtN(mx)}, ${fmtN(my)})` : `中點 M = (${fmtN(mx)}, ${fmtN(my)})`, color: PAL.green, mono: true },
        { t: mStr, color: PAL.cyan },
      ];
    }
    return [
      { t: L.valid ? M.formatLinearGeneral(L.A, L.B, L.C) : (lang === 'en' ? 'Same point A = B' : '兩點重合 A = B'), color: PAL.gold, bold: true, mono: true },
      { t: mStr, color: PAL.cyan },
      { t: `M(${fmtN(mx)}, ${fmtN(my)}) · |AB| = ${fmtN(dist)}`, color: PAL.green },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    if (st.phase === 'hv') {
      const sX = sliderCtrl({ key: 'x0', label: 'x₀', min: -6, max: 6, step: 0.5, value: st.x0, hardMin: -10, hardMax: 10, onInput: (v) => { st.x0 = v; api.explore(); } });
      const sY = sliderCtrl({ key: 'y0', label: 'y₀', min: -5, max: 5, step: 0.5, value: st.y0, hardMin: -8, hardMax: 8, onInput: (v) => { st.y0 = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sX.wrap, sY.wrap));
    }
    const sAx = sliderCtrl({ key: 'x1', label: 'A.x', min: -5, max: Math.max(6, Math.ceil(st.x1)), step: 0.5, value: st.x1, hardMin: -6, hardMax: 10, onInput: (v) => { st.x1 = v; api.explore(); } });
    const sAy = sliderCtrl({ key: 'y1', label: 'A.y', min: -5, max: Math.max(6, Math.ceil(st.y1)), step: 0.5, value: st.y1, hardMin: -6, hardMax: 10, onInput: (v) => { st.y1 = v; api.explore(); } });
    const sBx = sliderCtrl({ key: 'x2', label: 'B.x', min: -5, max: Math.max(6, Math.ceil(st.x2)), step: 0.5, value: st.x2, hardMin: -6, hardMax: 10, onInput: (v) => { st.x2 = v; api.explore(); } });
    const sBy = sliderCtrl({ key: 'y2', label: 'B.y', min: -5, max: Math.max(6, Math.ceil(st.y2)), step: 0.5, value: st.y2, hardMin: -6, hardMax: 10, onInput: (v) => { st.y2 = v; api.explore(); } });
    return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sAx.wrap, sAy.wrap, sBx.wrap, sBy.wrap));
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S1._st = st;
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;
    const p = inTour
      ? new Plot(c, W, H, HERO_CAM.x0, HERO_CAM.x1, HERO_CAM.y0, HERO_CAM.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view })
      : new Plot(c, W, H, -6, 7, -5, 6, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    p.grid(14, 13);
    p.axes({ label: true });

    if (inTour) {
      if (cueIdx === 0) {
        const ghostFade = tourReveal(api, 0.04, 0.24);
        const carryA = 1 - tourReveal(api, 0.02, 0.24);
        if (ghostFade > 0.02) {
          p.heroGhostCircle(3, 4, 5, {
            alpha: 0.28 * ghostFade,
            markOrigin: true,
            label: ghostFade >= 0.8 ? heroGhostLabel(api.lang) : '',
            clock: api.clock,
          });
        }
        if (carryA > 0.02) {
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * carryA));
          p.arc(3, 4, 5, PAL.cyan, { w: 2.8, glow: 12, fill: themePick('rgba(130,196,255,.08)', 'rgba(29,78,216,.07)') });
          p.seg(3, 4, 0, 0, PAL.gold, { w: 2.6, glow: 10 });
          p.dot(3, 4, PAL.gold, 6.5, { label: 'A(3, 4)', dx: -12, dy: -16, align: 'right', size: 12.5, bold: true });
          p.kineticDot(0, 0, { r: 7.5, label: 'P', dx: 12, dy: -12 });
          c.restore();
        }
      } else {
        p.heroGhostCircle(3, 4, 5, {
          alpha: 0.28,
          markOrigin: true,
          label: heroGhostLabel(api.lang),
          clock: api.clock,
        });
      }
    }

    if (st.phase === 'hv') {
      const x0 = st.x0 ?? 3;
      const y0 = st.y0 ?? 2;
      p.generalLine(1, 0, -x0, PAL.pink, { w: 2.9, glow: 12 });
      p.generalLine(0, 1, -y0, PAL.cyan, { w: 2.9, glow: 12 });
      p.rightAngle(x0, y0, { x: 1, y: 0 }, { x: 0, y: 1 }, PAL.green, 0.45);
      p.label(`x = ${fmtN(x0)}`, x0, 4.2, { dx: 10, dy: 0, color: PAL.pink, bold: true, pill: true });
      p.label(`y = ${fmtN(y0)}`, -4.2, y0, { dx: 0, dy: -14, color: PAL.cyan, bold: true, pill: true });
      p.dot(x0, y0, PAL.gold, 6.5, { label: `(${fmtN(x0)}, ${fmtN(y0)})`, dx: 12, dy: 16, size: 12, bold: true });
      S1._lastPanelRect = panelR(c, W, 62, S1.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S1, [{ id: 'HV', x: x0, y: y0, r: 24 }], p);
      return;
    }

    const { x1, y1, x2, y2 } = st;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const L = M.lineGeneralFromPoints({ x: x1, y: y1 }, { x: x2, y: y2 });

    if (st.phase === 'line' && L.valid) {
      if (inTour && cueIdx === 2) {
        const ext = tourReveal(api, 0.10, 0.62);
        const len = Math.max(1e-6, Math.hypot(dx, dy));
        const ux = dx / len;
        const uy = dy / len;
        if (ext > 0.02) {
          p.progSeg(x1, y1, x1 - ux * 10, y1 - uy * 10, ext, PAL.cyan, { w: 2.6, glow: 11, tip: true });
          p.progSeg(x2, y2, x2 + ux * 10, y2 + uy * 10, ext, PAL.cyan, { w: 2.6, glow: 11, tip: true });
        }
        if (ext >= 0.96) {
          p.generalLine(L.A, L.B, L.C, PAL.cyan, { w: 2.6, glow: 11 });
        }
      } else if (!inTour) {
        p.generalLine(L.A, L.B, L.C, PAL.cyan, { w: 2.6, glow: 11 });
      }
    }
    // Rise / Run triangle
    const triP = inTour ? (cueIdx === 0 ? tourReveal(api, 0.56, 0.84) : 1) : 1;
    if (Math.abs(dx) > 0.1 && Math.abs(dy) > 0.1 && triP > 0.02) {
      p.progSeg(x1, y1, x2, y1, triP, themePick('rgba(255,213,138,.45)', 'rgba(180,83,9,.44)'), { w: 1.5, dash: [5, 4] });
      p.progSeg(x2, y1, x2, y2, triP, themePick('rgba(130,196,255,.55)', 'rgba(29,78,216,.62)'), { w: 1.5, dash: [5, 4] });
      if (triP >= 0.9) {
        p.rightAngle(x2, y1, { x: -Math.sign(dx), y: 0 }, { x: 0, y: Math.sign(dy) }, PAL.gold, 0.35);
        p.label(`Δx = ${fmtN(dx)}`, (x1 + x2) / 2, y1, { dy: dy >= 0 ? 18 : -16, align: 'center', size: 11.5, color: PAL.gold });
        p.label(`Δy = ${fmtN(dy)}`, x2, (y1 + y2) / 2, { dx: dx >= 0 ? 10 : -10, align: dx >= 0 ? 'left' : 'right', size: 11.5, color: PAL.blue });
      }
    }

    const segP = inTour && cueIdx === 0 ? tourReveal(api, 0.54, 0.84) : 1;
    p.progSeg(x1, y1, x2, y2, segP, PAL.gold, { w: 2.9, glow: 11, tip: inTour && cueIdx === 0 });
    const midP = inTour ? (cueIdx === 0 ? 0 : (cueIdx === 1 ? tourReveal(api, 0.12, 0.36) : 1)) : 1;
    if (st.phase === 'segment' && Math.hypot(dx, dy) > 0.5 && midP >= 0.35) {
      p.tick(x1, y1, mx, my, 1, PAL.green);
      p.tick(mx, my, x2, y2, 1, PAL.green);
    }
    if (midP > 0.05) {
      if (inTour && cueIdx === 1) {
        p.popDot(mx, my, midP, PAL.green, 5.8, { label: `M(${fmtN(mx)}, ${fmtN(my)})`, dx: -12, dy: -18, align: 'center', size: 11.5, bold: true, reducedMotion: api.reducedMotion });
      } else {
        p.dot(mx, my, PAL.green, 5.4, { label: `M(${fmtN(mx)}, ${fmtN(my)})`, dx: -12, dy: -18, align: 'center', size: 11.5, bold: true });
      }
    }
    if (inTour && cueIdx === 0) {
      p.popDot(x1, y1, tourReveal(api, 0.18, 0.36), PAL.gold, 6.8, { label: `A(${fmtN(x1)}, ${fmtN(y1)})`, dx: dx < 0 ? 10 : -10, dy: 18, align: dx < 0 ? 'left' : 'right', size: 12, bold: true, reducedMotion: api.reducedMotion });
      p.popDot(x2, y2, tourReveal(api, 0.36, 0.54), PAL.blue, 6.8, { label: `B(${fmtN(x2)}, ${fmtN(y2)})`, dx: 10, dy: -16, align: 'center', size: 12, bold: true, reducedMotion: api.reducedMotion });
    } else {
      p.dot(x1, y1, PAL.gold, 6.8, { label: `A(${fmtN(x1)}, ${fmtN(y1)})`, dx: dx < 0 ? 10 : -10, dy: 18, align: dx < 0 ? 'left' : 'right', size: 12, bold: true });
      p.dot(x2, y2, PAL.blue, 6.8, { label: `B(${fmtN(x2)}, ${fmtN(y2)})`, dx: 10, dy: -16, align: 'center', size: 12, bold: true });
    }

    if (inTour && cueIdx === 1) {
      p.spotlight(mx, my, {
        color: PAL.gold,
        intensity: tourReveal(api, 0.24, 0.44),
        clock: api.clock,
        reducedMotion: api.reducedMotion,
        badge: tourSpotBadge(api) || (api.lang === 'en' ? 'M(3,4) = Hero Centre O!' : 'M(3,4) = 主角圓心 O！'),
        dx: 38,
        dy: -40,
      });
    } else if (inTour && cueIdx === 2) {
      p.spotlight(mx, my, {
        color: PAL.cyan,
        intensity: tourReveal(api, 0.35, 0.55) * 0.85,
        clock: api.clock,
        reducedMotion: api.reducedMotion,
      });
    }

    S1._lastPanelRect = panelR(c, W, 62, S1.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S1, [
      { id: 'A', x: x1, y: y1, r: 24 },
      { id: 'B', x: x2, y: y2, r: 24 },
    ], p);
  },
  drag(id, sx, sy, st) {
    const p = S1._p;
    if (!p) return;
    const wx = Math.round(p.invX(sx) * 2) / 2;
    const wy = Math.round(p.invY(sy) * 2) / 2;
    if (id === 'HV') {
      st.x0 = Math.max(-10, Math.min(10, wx));
      st.y0 = Math.max(-8, Math.min(8, wy));
    } else if (id === 'A') {
      st.x1 = Math.max(-6, Math.min(10, wx));
      st.y1 = Math.max(-6, Math.min(10, wy));
    } else if (id === 'B') {
      st.x2 = Math.max(-6, Math.min(10, wx));
      st.y2 = Math.max(-6, Math.min(10, wy));
    }
  },
};

/* ============================================================================
 * 2 (s2) | 軌跡（Locus）— 6 Core HKDSE Loci (Circle, Bisector, Parallel, Midline, Angle, Parabola)
 * ============================================================================ */
const S2_SCENARIOS = [
  {
    id: 'g2-circle',
    pedagogy: 'P1',
    label: { zh: '圓 PA = r', en: 'Circle PA = r' },
    vals: { mode: 'circle', locusAx: 1, locusAy: 1, locusR: 3, px: 4, py: 1, trail: [], kineticDemo: true },
  },
  {
    id: 'g2-bisector',
    pedagogy: 'P2',
    label: { zh: 'PA = PB 垂平線', en: 'PA = PB Bisector' },
    vals: { mode: 'bisector', locusAx: -2, locusAy: 0, locusBx: 4, locusBy: 2, px: 1, py: 3, trail: [], kineticDemo: true },
  },
  {
    id: 'g2-parallel',
    pedagogy: 'P3',
    label: { zh: '定距兩平行線', en: '2 Parallel Lines' },
    vals: { mode: 'parallel', locusM: 0, locusRefK: 2, locusD: 2, px: 0, py: 4, trail: [], kineticDemo: true },
  },
  {
    id: 'g2-midline',
    pedagogy: 'P4',
    label: { zh: '兩平行線中線', en: 'Parallel Midline' },
    vals: { mode: 'midline', locusM: 1, locusC1: 4, locusC2: -2, px: 0, py: 1, trail: [], kineticDemo: true },
  },
  {
    id: 'g2-angle',
    pedagogy: 'P5',
    label: { zh: '雙角平分線', en: 'Angle Bisectors' },
    vals: { mode: 'angle', locusOx: 0, locusOy: 0, locusAngleDeg: 60, px: 3, py: 1.73, trail: [], kineticDemo: true },
  },
  {
    id: 'g2-parabola',
    pedagogy: 'P6',
    label: { zh: '拋物線 Parabola', en: 'Parabola' },
    vals: { mode: 'parabola', locusFocusX: 1, locusFocusY: 3, locusDirK: -1, px: 5, py: 3, trail: [], kineticDemo: true },
  },
];

function getLocusParams(st) {
  const mode = st.mode || 'bisector';
  if (mode === 'circle') return { A: { x: st.locusAx ?? 1, y: st.locusAy ?? 1 }, r: Math.max(0.5, st.locusR ?? 3) };
  if (mode === 'parabola') return { focus: { x: st.locusFocusX ?? 1, y: st.locusFocusY ?? 3 }, dirK: st.locusDirK ?? -1 };
  if (mode === 'bisector') return { A: { x: st.locusAx, y: st.locusAy }, B: { x: st.locusBx, y: st.locusBy } };
  if (mode === 'parallel') return { L: M.lineGeneralFromSlopeIntercept(st.locusM ?? 0, st.locusRefK ?? 2), d: st.locusD ?? 2 };
  if (mode === 'midline') return { L1: M.lineGeneralFromSlopeIntercept(st.locusM ?? 1, st.locusC1 ?? 4), L2: M.lineGeneralFromSlopeIntercept(st.locusM ?? 1, st.locusC2 ?? -2) };
  const ox = st.locusOx ?? 0;
  const oy = st.locusOy ?? 0;
  const a1 = 0;
  const a2 = ((st.locusAngleDeg ?? 60) * Math.PI) / 180;
  const mkL = (a) => {
    const A = -Math.sin(a);
    const B = Math.cos(a);
    return { A, B, C: -(A * ox + B * oy) };
  };
  return { L1: mkL(a1), L2: mkL(a2) };
}

const S2 = {
  id: 's2',
  level: 'GEOM',
  chapter: { zh: '第 3 站', en: 'Station 3' },
  short: { zh: '軌跡 Locus', en: 'Locus' },
  dockTitle: { zh: '軌跡 Locus', en: 'Locus' },
  title: { zh: '軌跡（Locus）：6 大 HKDSE 核心軌跡（含圓 PA = r 與拋物線）', en: 'Locus: 6 Core HKDSE Geometric Loci (incl. Circle & Parabola)' },
  isGeometric: true,
  modes: [],
  scenarios: S2_SCENARIOS,
  presets: S2_SCENARIOS,
  init() {
    return {
      mode: 'circle',
      locusAx: 1, locusAy: 1, locusBx: 4, locusBy: 2,
      locusR: 3,
      locusM: 0, locusRefK: 2, locusD: 2,
      locusC1: 4, locusC2: -2,
      locusOx: 0, locusOy: 0, locusAngleDeg: 60,
      locusFocusX: 1, locusFocusY: 3, locusDirK: -1,
      px: 4, py: 1,
      showFullLocus: true,
      snapToLocus: false,
      locusMethod: 'geo',
      kineticDemo: true,
      trail: [],
      activePreset: 'g2-circle',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '拖動動點 P 觀察 [[PA = PB]]：佢行出嚟嘅路就係垂直平分線！', en: 'Drag P while keeping [[PA = PB]]: its path traces the perpendicular bisector!' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    if (st.mode === 'circle') {
      const ax = st.locusAx ?? 1;
      const ay = st.locusAy ?? 1;
      const r = Math.max(0.5, st.locusR ?? 3);
      return {
        x0: Math.min(ax - r - 1.5, (st.px ?? ax) - 1),
        x1: Math.max(ax + r + 1.5, (st.px ?? ax) + 1),
        y0: Math.min(ay - r - 1.5, (st.py ?? ay) - 1),
        y1: Math.max(ay + r + 1.5, (st.py ?? ay) + 1),
      };
    }
    if (st.mode === 'parabola') {
      const fx = st.locusFocusX ?? 1;
      const fy = st.locusFocusY ?? 3;
      const dk = st.locusDirK ?? -1;
      const span = Math.max(4.5, Math.abs(fy - dk) * 1.4 + 2.5);
      const vy = (fy + dk) / 2;
      return {
        x0: Math.min(fx - span, (st.px ?? fx) - 1.5),
        x1: Math.max(fx + span, (st.px ?? fx) + 1.5),
        y0: Math.min(fy, dk, vy, st.py ?? vy) - 2,
        y1: Math.max(fy, dk, vy, st.py ?? vy) + 3.5,
      };
    }
    if (st.mode === 'bisector') {
      return {
        x0: Math.min(-4, st.locusAx - 2, st.locusBx - 2),
        x1: Math.max(6, st.locusAx + 2, st.locusBx + 2),
        y0: Math.min(-4, st.locusAy - 3, st.locusBy - 3),
        y1: Math.max(6, st.locusAy + 3, st.locusBy + 3),
      };
    }
    return { x0: -6, x1: 6, y0: -5, y1: 6 };
  },
  getTelemetry(st, lang) {
    const mode = st.mode || 'bisector';
    const res = M.evaluateLocus(mode, { x: st.px, y: st.py }, getLocusParams(st));
    const ok = Boolean(res.onLocus);
    const eqStr = (res.line && res.line.label) || res.eqLabel || res.label || (res.lines && res.lines.map((l) => l.label).join(' & ')) || '';
    if (mode === 'circle') {
      const ax = st.locusAx ?? 1;
      const ay = st.locusAy ?? 1;
      const r = Math.max(0.5, st.locusR ?? 3);
      const d = Number.isFinite(res.PA) ? res.PA : Math.hypot((st.px ?? ax + r) - ax, (st.py ?? ay) - ay);
      const diff = d - r;
      const eq = st.locusMethod === 'dist'
        ? `√((x − ${fmtN(ax)})^{2} + (y − ${fmtN(ay)})^{2}) = ${fmtN(r)}`
        : formatStdCircle(ax, ay, r);
      const status = ok
        ? (lang === 'en' ? 'On circle ✓' : '圓上 ✓')
        : diff < 0
          ? (lang === 'en' ? 'Inside' : '圓內')
          : (lang === 'en' ? 'Outside' : '圓外');
      const statusCol = ok ? PAL.green : (diff < 0 ? PAL.blue : PAL.pink);
      return [
        { t: `PA = ${fmtN(d)} · r = ${fmtN(r)} ${ok ? '✓' : ''}`, color: ok ? PAL.green : PAL.gold, bold: true },
        { t: eq, color: PAL.cyan, mono: true },
        { t: `A(${fmtN(ax)}, ${fmtN(ay)}) · ${status}`, color: statusCol },
      ];
    }
    if (mode === 'parabola') {
      if (!res.valid) {
        return [
          { t: lang === 'en' ? '⚠ Focus lies on directrix (p = 0)' : '⚠ 焦點落在準線上（p = 0）', color: PAL.pink, bold: true },
          { t: lang === 'en' ? 'Separate focus A.y from directrix y = k' : '請拉開焦點 A.y 與準線 y = k', color: PAL.dim },
        ];
      }
      const fx = res.focus.x;
      const fy = res.focus.y;
      const dk = res.dirK;
      const eq = st.locusMethod === 'dist'
        ? `√((x − ${fmtN(fx)})^{2} + (y − ${fmtN(fy)})^{2}) = |y − ${fmtN(dk)}|`
        : String(res.vertexEq || '').replace(/²/g, '^{2}');
      const opensTxt = res.opens === 'up'
        ? (lang === 'en' ? 'Opens up' : '開口向上')
        : (lang === 'en' ? 'Opens down' : '開口向下');
      return [
        { t: `PA = ${fmtN(res.PA)} · PN = ${fmtN(res.dL)} ${ok ? '✓' : ''}`, color: ok ? PAL.green : PAL.amber, bold: true },
        { t: eq, color: PAL.gold, mono: true },
        { t: `V(${fmtN(res.vertex.x)}, ${fmtN(res.vertex.y)}) · ${opensTxt} · y = ${fmtN(dk)}`, color: PAL.cyan },
      ];
    }
    if (mode === 'bisector') {
      const dA = Math.hypot(st.px - st.locusAx, st.py - st.locusAy);
      const dB = Math.hypot(st.px - st.locusBx, st.py - st.locusBy);
      const extra = st.locusMethod === 'dist'
        ? `√((x−${fmtN(st.locusAx)})^{2}+(y−${fmtN(st.locusAy)})^{2}) = …`
        : (lang === 'en' ? `Perp. bisector of AB` : 'AB 之垂直平分線');
      return [
        { t: `PA = ${fmtN(dA)} · PB = ${fmtN(dB)} ${ok ? '✓' : ''}`, color: ok ? PAL.green : PAL.amber, bold: true },
        { t: eqStr || extra, color: PAL.gold, mono: true },
        { t: extra, color: PAL.cyan },
      ];
    }
    if (mode === 'parallel') {
      return [
        { t: lang === 'en' ? `Distance d = ${fmtN(st.locusD)} (2 lines)` : `定距 d = ${fmtN(st.locusD)}（一對平行線）`, color: PAL.gold, bold: true },
        { t: eqStr, color: PAL.violet, mono: true },
        { t: ok ? (lang === 'en' ? 'P is on locus ✓' : 'P 位於軌跡上 ✓') : (lang === 'en' ? 'Drag P onto either line' : '拖動 P 去任意一條平行線'), color: ok ? PAL.green : PAL.dim },
      ];
    }
    if (mode === 'midline') {
      return [
        { t: lang === 'en' ? 'Equidistant midline (L₁ ∥ L₂)' : '兩平行線正中間（中線）', color: PAL.gold, bold: true },
        { t: eqStr, color: PAL.green, mono: true },
        { t: ok ? (lang === 'en' ? 'Equal distance d₁ = d₂ ✓' : '距離相等 d₁ = d₂ ✓') : (lang === 'en' ? 'Drag P to balance d₁ = d₂' : '拖動 P 令 d₁ = d₂'), color: ok ? PAL.green : PAL.dim },
      ];
    }
    return [
      { t: lang === 'en' ? 'Pair of ⊥ angle bisectors (2 lines!)' : '一對互相垂直的角平分線', color: PAL.gold, bold: true },
      { t: eqStr, color: PAL.pink, mono: true },
      { t: lang === 'en' ? `Included angle θ = ${fmtN(st.locusAngleDeg)}°` : `兩線夾角 θ = ${fmtN(st.locusAngleDeg)}°`, color: PAL.cyan },
    ];
  },
  getOptions(st, lang, api) {
    return [
      {
        id: 'opt-full-locus',
        label: lang === 'en' ? 'Show full locus' : '顯示完整軌跡',
        checked: st.showFullLocus !== false,
        onToggle: () => { st.showFullLocus = !(st.showFullLocus !== false); api.refresh(); },
      },
      {
        id: 'opt-snap',
        label: lang === 'en' ? 'Snap P to locus' : '吸附軌跡滑行',
        checked: Boolean(st.snapToLocus),
        onToggle: () => { st.snapToLocus = !st.snapToLocus; api.refresh(); },
      },
      {
        id: 'opt-method',
        label: lang === 'en' ? `Method: ${st.locusMethod === 'dist' ? 'Distance²' : 'Geometry'}` : `解法：${st.locusMethod === 'dist' ? '距離平方' : '幾何快法'}`,
        checked: st.locusMethod === 'dist',
        onToggle: () => { st.locusMethod = st.locusMethod === 'dist' ? 'geo' : 'dist'; api.refresh(); },
      },
      {
        id: 'opt-kinetic',
        label: lang === 'en' ? 'Kinetic sweep' : '動態掃描示範',
        checked: st.kineticDemo !== false,
        onToggle: () => {
          st.kineticDemo = !(st.kineticDemo !== false);
          if (st.kineticDemo && typeof api.replayLoop === 'function') api.replayLoop();
          api.refresh();
        },
      },
      {
        id: 'opt-clear-trail',
        label: lang === 'en' ? `Clear trail (${(st.trail || []).length})` : `清除點跡（${(st.trail || []).length}）`,
        action: true,
        onToggle: () => { st.trail = []; api.refresh(); },
      },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    const stopK = () => { st.kineticDemo = false; };
    if (st.mode === 'circle') {
      const sAx = sliderCtrl({ key: 'locusAx', label: 'A.x', min: -5, max: 6, step: 0.5, value: st.locusAx ?? 1, hardMin: -6, hardMax: 10, onInput: (v) => { st.locusAx = v; api.explore(); } });
      const sAy = sliderCtrl({ key: 'locusAy', label: 'A.y', min: -5, max: 6, step: 0.5, value: st.locusAy ?? 1, hardMin: -6, hardMax: 10, onInput: (v) => { st.locusAy = v; api.explore(); } });
      const sR = sliderCtrl({ key: 'locusR', label: 'r', min: 1, max: 6, step: 0.5, value: st.locusR ?? 3, hardMin: 1, hardMax: 6, onInput: (v) => { st.locusR = v; api.explore(); } });
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 6, step: 0.1, value: st.px ?? 4, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -5, max: 6, step: 0.1, value: st.py ?? 1, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sAx.wrap, sAy.wrap, sR.wrap, sPx.wrap, sPy.wrap));
    }
    if (st.mode === 'parabola') {
      const sFx = sliderCtrl({ key: 'locusFocusX', label: 'A.x', min: -4, max: 7, step: 0.5, value: st.locusFocusX ?? 1, hardMin: -4, hardMax: 9, onInput: (v) => { st.locusFocusX = v; api.explore(); } });
      const sFy = sliderCtrl({ key: 'locusFocusY', label: 'A.y', min: -4, max: 7, step: 0.5, value: st.locusFocusY ?? 3, hardMin: -4, hardMax: 8, onInput: (v) => { st.locusFocusY = v; api.explore(); } });
      const sDk = sliderCtrl({ key: 'locusDirK', label: 'L: y=k', min: -4, max: 5, step: 0.5, value: st.locusDirK ?? -1, hardMin: -4, hardMax: 6, onInput: (v) => { st.locusDirK = v; api.explore(); } });
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 6, step: 0.1, value: st.px ?? 1, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -5, max: 6, step: 0.1, value: st.py ?? 1, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sFx.wrap, sFy.wrap, sDk.wrap, sPx.wrap, sPy.wrap));
    }
    if (st.mode === 'bisector') {
      const sAx = sliderCtrl({ key: 'locusAx', label: 'A.x', min: -5, max: 6, step: 0.5, value: st.locusAx ?? -2, hardMin: -6, hardMax: 8, onInput: (v) => { st.locusAx = v; api.explore(); } });
      const sAy = sliderCtrl({ key: 'locusAy', label: 'A.y', min: -5, max: 6, step: 0.5, value: st.locusAy ?? 0, hardMin: -6, hardMax: 8, onInput: (v) => { st.locusAy = v; api.explore(); } });
      const sBx = sliderCtrl({ key: 'locusBx', label: 'B.x', min: -5, max: 6, step: 0.5, value: st.locusBx ?? 4, hardMin: -6, hardMax: 8, onInput: (v) => { st.locusBx = v; api.explore(); } });
      const sBy = sliderCtrl({ key: 'locusBy', label: 'B.y', min: -5, max: 6, step: 0.5, value: st.locusBy ?? 2, hardMin: -6, hardMax: 8, onInput: (v) => { st.locusBy = v; api.explore(); } });
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 6, step: 0.1, value: st.px, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -5, max: 6, step: 0.1, value: st.py, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sAx.wrap, sAy.wrap, sBx.wrap, sBy.wrap, sPx.wrap, sPy.wrap));
    }
    if (st.mode === 'parallel') {
      const sD = sliderCtrl({ key: 'locusD', label: 'd', min: 0.5, max: 4.5, step: 0.5, value: st.locusD, hardMin: 0.5, hardMax: 5, onInput: (v) => { st.locusD = v; api.explore(); } });
      const sM = sliderCtrl({ key: 'locusM', label: 'm', min: -2, max: 2, step: 0.5, value: st.locusM, hardMin: -3, hardMax: 3, onInput: (v) => { st.locusM = v; api.explore(); } });
      const sK = sliderCtrl({ key: 'locusRefK', label: 'c', min: -3, max: 4, step: 0.5, value: st.locusRefK, hardMin: -3, hardMax: 6, onInput: (v) => { st.locusRefK = v; api.explore(); } });
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 6, step: 0.1, value: st.px ?? 0, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -5, max: 6, step: 0.1, value: st.py ?? 4, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sD.wrap, sM.wrap, sK.wrap, sPx.wrap, sPy.wrap));
    }
    if (st.mode === 'midline') {
      const sM = sliderCtrl({ key: 'locusM', label: 'm', min: -2, max: 2, step: 0.5, value: st.locusM, hardMin: -3, hardMax: 3, onInput: (v) => { st.locusM = v; api.explore(); } });
      const sC1 = sliderCtrl({ key: 'locusC1', label: 'c₁', min: -4, max: 6, step: 0.5, value: st.locusC1, hardMin: -6, hardMax: 8, onInput: (v) => { st.locusC1 = v; api.explore(); } });
      const sC2 = sliderCtrl({ key: 'locusC2', label: 'c₂', min: -6, max: 4, step: 0.5, value: st.locusC2, hardMin: -6, hardMax: 8, onInput: (v) => { st.locusC2 = v; api.explore(); } });
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 6, step: 0.1, value: st.px ?? 0, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -5, max: 6, step: 0.1, value: st.py ?? 0, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sM.wrap, sC1.wrap, sC2.wrap, sPx.wrap, sPy.wrap));
    }
    const sOx = sliderCtrl({ key: 'locusOx', label: 'O.x', min: -4, max: 4, step: 0.5, value: st.locusOx ?? 0, hardMin: -4, hardMax: 4, onInput: (v) => { st.locusOx = v; api.explore(); } });
    const sOy = sliderCtrl({ key: 'locusOy', label: 'O.y', min: -4, max: 4, step: 0.5, value: st.locusOy ?? 0, hardMin: -4, hardMax: 4, onInput: (v) => { st.locusOy = v; api.explore(); } });
    const sAng = sliderCtrl({ key: 'locusAngleDeg', label: 'θ (°)', min: 20, max: 140, step: 5, value: st.locusAngleDeg, hardMin: 20, hardMax: 150, fmt: (v) => `${fmtN(v)}°`, onInput: (v) => { st.locusAngleDeg = v; api.explore(); } });
    const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 6, step: 0.1, value: st.px, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
    const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -5, max: 6, step: 0.1, value: st.py, hardMin: -10, hardMax: 12, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
    return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sOx.wrap, sOy.wrap, sAng.wrap, sPx.wrap, sPy.wrap));
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S2._st = st;
    const mode = st.mode || 'bisector';
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;
    const params = getLocusParams(st);
    const s2Cam = inTour
      ? (mode === 'bisector'
        ? HERO_CAM
        : (cueIdx === 2
          ? lerpCam(HERO_CAM, ORIGIN_CAM, tourReveal(api, 0.0, 0.20))
          : ORIGIN_CAM))
      : null;
    const x0 = s2Cam ? s2Cam.x0 : (mode === 'parabola' ? -7.5 : -6);
    const x1 = s2Cam ? s2Cam.x1 : (mode === 'parabola' ? 9.5 : 7);
    const y0 = s2Cam ? s2Cam.y0 : -5;
    const y1 = s2Cam ? s2Cam.y1 : (mode === 'parabola' ? 8 : 6);
    const kinOn = isKineticActive(st, api);
    let drawPx = st.px;
    let drawPy = st.py;
    let pose = null;
    const bisectorSweepU = inTour && mode === 'bisector' && cueIdx === 1 ? tourReveal(api, 0.06, 0.80) : 0;
    const bisectorStartPt = { x: 3 - 5.2 * 0.8, y: 4 - 5.2 * 0.6 };
    if (inTour && mode === 'bisector' && cueIdx === 0) {
      drawPx = 3;
      drawPy = 4;
      S2._lastKineticPose = null;
    } else if (inTour && mode === 'bisector' && cueIdx === 1) {
      const s = -5.2 + 10.4 * bisectorSweepU;
      drawPx = 3 + s * 0.8;
      drawPy = 4 + s * 0.6;
      S2._lastKineticPose = { valid: true, mode: 'bisector', P: { x: drawPx, y: drawPy } };
    } else if (kinOn) {
      const uFrac = inTour
        ? (api.reducedMotion ? 0.25 : Math.max(0, Math.min(1, Number(api.tourCueProgress) || 0.25)))
        : (Number.isFinite(api.loopFrac) ? api.loopFrac : 0.25);
      pose = M.sampleLocusKineticPose(mode, params, uFrac, { x0, x1, y0, y1 });
      if (pose && pose.valid && pose.P) {
        drawPx = pose.P.x;
        drawPy = pose.P.y;
        S2._lastKineticPose = pose;
      } else {
        S2._lastKineticPose = null;
      }
    } else {
      S2._lastKineticPose = null;
    }

    const res = M.evaluateLocus(mode, { x: drawPx, y: drawPy }, params);
    const linesArr = res.lines || (res.line ? [res.line] : []);
    const p = new Plot(c, W, H, x0, x1, y0, y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    if (inTour && mode === 'angle') {
      p.grid(13, 11);
    } else {
      p.grid(14, 13);
    }
    p.axes({ label: true });

    if (inTour && mode === 'bisector') {
      p.heroGhostCircle(3, 4, 5, {
        alpha: 0.24,
        markOrigin: true,
        label: heroGhostLabel(api.lang),
        labelAng: -Math.PI * 0.16,
        dx: 8,
        dy: 4,
      });
    }

    const handles = [];
    const showFull = st.showFullLocus !== false;

    if (mode === 'circle') {
      const ax = params.A.x;
      const ay = params.A.y;
      const r = params.r;
      if (Math.abs(ax) > 1e-6 || Math.abs(ay) > 1e-6) {
        p.seg(ax, 0, ax, ay, themePick('rgba(255,213,138,.3)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
        p.seg(0, ay, ax, ay, themePick('rgba(255,213,138,.3)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
      }
      if (showFull) {
        if (kinOn && pose && pose.valid && Number.isFinite(pose.sweepAngle)) {
          if (pose.sweepAngle >= Math.PI * 2 - 0.04) {
            p.arc(ax, ay, r, PAL.cyan, { w: 2.8, glow: 12, fill: themePick('rgba(130,196,255,.08)', 'rgba(29,78,216,.07)') });
          } else {
            p.arc(ax, ay, r, themePick('rgba(255,213,138,.28)', 'rgba(180,83,9,.44)'), { w: 1.8, dash: [6, 5], fill: themePick('rgba(130,196,255,.04)', 'rgba(29,78,216,.07)') });
            if (pose.sweepAngle > 0.02) {
              p.arc(ax, ay, r, PAL.gold, { w: 3.0, glow: 13, startAngle: pose.startAngle, sweepAngle: pose.sweepAngle });
            }
          }
        } else {
          p.arc(ax, ay, r, PAL.cyan, { w: 2.8, glow: 12, fill: themePick('rgba(130,196,255,.08)', 'rgba(29,78,216,.07)') });
        }
      }
      const d = Number.isFinite(res.PA) ? res.PA : Math.hypot(drawPx - ax, drawPy - ay);
      const armCol = res.onLocus ? PAL.green : (d < r ? PAL.blue : PAL.pink);
      p.seg(ax, ay, drawPx, drawPy, armCol, { w: 2.5, glow: res.onLocus ? 11 : 6 });
      const rLen = Math.max(1e-6, d);
      p.label(`PA = ${fmtN(d)}`, (ax + drawPx) / 2, (ay + drawPy) / 2, {
        dx: -((drawPy - ay) / rLen) * 18,
        dy: -((drawPx - ax) / rLen) * 18,
        align: 'center', size: 11.5, color: armCol, bold: true, pill: true,
      });
      p.dot(ax, ay, PAL.gold, 6.5, { label: `A(${fmtN(ax)}, ${fmtN(ay)})`, dx: -8, dy: 18, align: 'center', size: 11.5, bold: true });
      handles.push({ id: 'A', x: ax, y: ay });
      if (!inTour) {
        p.dot(ax + r, ay, PAL.cyan, 5.6, { label: 'R', dx: 12, dy: -10, size: 11, bold: true });
        handles.push({ id: 'R', x: ax + r, y: ay, r: 24 });
      }
    } else if (mode === 'parabola') {
      const fx = params.focus.x;
      const fy = params.focus.y;
      const dk = params.dirK;
      const lxHandle = Math.max(x0 + 1.5, fx - 4.2);
      p.seg(fx, y0, fx, y1, themePick('rgba(148,163,184,.32)', 'rgba(100,116,139,.48)'), { w: 1.3, dash: [5, 6] });
      p.generalLine(0, 1, -dk, PAL.cyan, { w: 2.2 });
      p.label(`L: y = ${fmtN(dk)}`, lxHandle, dk, { dx: 0, dy: res.opens === 'down' ? -15 : 16, align: 'center', size: 11.5, color: PAL.cyan, pill: true });
      if (showFull && res.valid) {
        if (kinOn && pose && pose.valid && Number.isFinite(pose.revealXMax)) {
          p.curve((x) => res.a * x * x + res.b * x + res.c, themePick('rgba(255,213,138,.28)', 'rgba(180,83,9,.44)'), { xMin: x0, xMax: x1, dash: [6, 5], w: 1.6 });
          if (pose.revealXMax > pose.xLeft + 1e-4) {
            p.curve((x) => res.a * x * x + res.b * x + res.c, PAL.gold, { xMin: pose.xLeft, xMax: pose.revealXMax, w: 3.0, glow: 12 });
          }
        } else {
          p.curve((x) => res.a * x * x + res.b * x + res.c, PAL.gold, { xMin: x0, xMax: x1, w: 2.8, glow: 11 });
        }
        const vSide = drawPx <= res.vertex.x ? 1 : -1;
        p.dot(res.vertex.x, res.vertex.y, PAL.cream, 4.4, {
          label: `V(${fmtN(res.vertex.x)}, ${fmtN(res.vertex.y)})`,
          dx: vSide * 10,
          dy: res.opens === 'up' ? 16 : -16,
          align: vSide > 0 ? 'left' : 'right',
          size: 11,
          pill: true,
        });
      }
      if (res.valid) {
        const footN = { x: drawPx, y: dk };
        const armColA = res.onLocus ? PAL.green : PAL.amber;
        const armColN = res.onLocus ? PAL.green : PAL.cyan;
        p.seg(drawPx, drawPy, fx, fy, armColA, { w: 2.3, glow: res.onLocus ? 10 : 5 });
        p.seg(drawPx, drawPy, footN.x, footN.y, armColN, { w: 2.2, glow: res.onLocus ? 10 : 5 });
        p.dot(footN.x, footN.y, armColN, 4.2);
        if (Math.abs(drawPy - dk) > 0.28) {
          p.rightAngle(footN.x, footN.y, { x: 1, y: 0 }, { x: 0, y: drawPy >= dk ? 1 : -1 }, armColN, 0.42);
        }
        if (res.onLocus) {
          p.tick(drawPx, drawPy, fx, fy, 1, PAL.gold);
          p.tick(drawPx, drawPy, footN.x, footN.y, 1, PAL.gold);
        }
        p.label(`PA=${fmtN(res.PA)}`, (drawPx + fx) / 2, (drawPy + fy) / 2, {
          dx: 0, dy: res.opens === 'up' ? -15 : 15, align: 'center', size: 11, color: armColA, pill: true,
        });
        p.label(`PN=${fmtN(res.dL)}`, drawPx, (drawPy + dk) / 2, {
          dx: drawPx < fx - 0.1 ? -32 : 32, dy: 0, align: 'center', size: 11, color: armColN, pill: true,
        });
      }
      p.dot(lxHandle, dk, PAL.cyan, 4.8);
      p.dot(fx, fy, PAL.gold, 6.5, { label: `A(${fmtN(fx)}, ${fmtN(fy)})`, dx: drawPx >= fx ? -10 : 10, dy: -14, align: drawPx >= fx ? 'right' : 'left', size: 11.5, bold: true });
      handles.push({ id: 'F', x: fx, y: fy }, { id: 'L', x: lxHandle, y: dk });
    } else if (mode === 'bisector') {
      const A = params.A;
      const B = params.B;
      if (inTour && cueIdx === 0) {
        const carryA = 1 - tourReveal(api, 0.04, 0.30);
        if (carryA > 0.02) {
          const prevLine = M.lineGeneralFromPoints(A, B);
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * carryA));
          if (prevLine && prevLine.valid) {
            p.generalLine(prevLine.A, prevLine.B, prevLine.C, PAL.cyan, { w: 2.6, glow: 11 });
          }
          p.seg(A.x, A.y, B.x, B.y, PAL.gold, { w: 2.9, glow: 11 });
          c.restore();
        }
      }
      p.seg(A.x, A.y, B.x, B.y, themePick('rgba(255,213,138,.45)', 'rgba(180,83,9,.44)'), { w: 1.8, dash: [5, 4] });
      const mx = (A.x + B.x) / 2;
      const my = (A.y + B.y) / 2;
      if (inTour) {
        if (cueIdx === 1 && linesArr[0]) {
          if (bisectorSweepU >= 0.98) {
            p.generalLine(linesArr[0].A, linesArr[0].B, linesArr[0].C, PAL.gold, { w: 2.8, glow: 12 });
          } else if (bisectorSweepU > 0.01) {
            p.seg(bisectorStartPt.x, bisectorStartPt.y, drawPx, drawPy, PAL.gold, { w: 2.9, glow: 12 });
          }
        }
      } else if (showFull && linesArr[0]) {
        p.generalLine(linesArr[0].A, linesArr[0].B, linesArr[0].C, PAL.gold, { w: 2.8, glow: 12 });
      }
      // Midpoint ticks & right-angle marker
      p.tick(A.x, A.y, mx, my, 1, PAL.green);
      p.tick(mx, my, B.x, B.y, 1, PAL.green);
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      if (Math.hypot(dx, dy) > 0.3 && showFull && (!inTour || (cueIdx === 1 && bisectorSweepU >= 0.45))) {
        p.rightAngle(mx, my, { x: dx, y: dy }, { x: -dy, y: dx }, PAL.green, 0.36);
      }
      // Signature PA = PB glowing arms
      const dA = Math.hypot(drawPx - A.x, drawPy - A.y);
      const dB = Math.hypot(drawPx - B.x, drawPy - B.y);
      const eq = Math.abs(dA - dB) < 0.1;
      const armCol = eq ? PAL.green : PAL.blue;
      const armP = inTour && cueIdx === 0 ? tourReveal(api, 0.44, 0.78) : 1;
      if (armP > 0.02) {
        p.progSeg(drawPx, drawPy, A.x, A.y, armP, armCol, { w: 2.5, glow: eq ? 12 : 6, tip: inTour && cueIdx === 0 });
        p.progSeg(drawPx, drawPy, B.x, B.y, armP, armCol, { w: 2.5, glow: eq ? 12 : 6, tip: inTour && cueIdx === 0 });
      }
      if (armP >= 0.85) {
        const midLenA = Math.max(1e-6, Math.hypot(drawPx - A.x, drawPy - A.y));
        const midLenB = Math.max(1e-6, Math.hypot(drawPx - B.x, drawPy - B.y));
        const pSign = (drawPx - A.x) * (B.y - A.y) - (drawPy - A.y) * (B.x - A.x) >= 0 ? -1 : 1;
        p.label(`PA=${fmtN(dA)}`, A.x * 0.38 + drawPx * 0.62, A.y * 0.38 + drawPy * 0.62, {
          dx: ((drawPy - A.y) / midLenA) * 20 * pSign,
          dy: ((drawPx - A.x) / midLenA) * 16 * pSign + (drawPy < my ? 10 : -6),
          align: 'center', size: 11, color: armCol, pill: true,
        });
        p.label(`PB=${fmtN(dB)}`, B.x * 0.38 + drawPx * 0.62, B.y * 0.38 + drawPy * 0.62, {
          dx: -((drawPy - B.y) / midLenB) * 20 * pSign,
          dy: -((drawPx - B.x) / midLenB) * 16 * pSign + (drawPy < my ? 10 : -6),
          align: 'center', size: 11, color: armCol, pill: true,
        });
      }
      p.dot(mx, my, PAL.green, 4.4);
      if (inTour && cueIdx === 0) {
        p.spotlight(mx, my, {
          color: PAL.green,
          intensity: tourReveal(api, 0.72, 0.88),
          clock: api.clock,
          reducedMotion: api.reducedMotion,
          badge: tourSpotBadge(api) || 'PA = PB = 5 ✓',
          dx: 34,
          dy: -28,
        });
      } else if (inTour && cueIdx === 1 && bisectorSweepU >= 0.45) {
        p.spotlight(mx, my, {
          color: PAL.green,
          intensity: tourReveal(api, 0.45, 0.60),
          clock: api.clock,
          reducedMotion: api.reducedMotion,
          badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Passes M(3,4)' : '必過中點 M(3,4)'),
          dx: -10,
          dy: 66,
        });
      }
      p.dot(A.x, A.y, PAL.gold, 6.5, { label: `A(${fmtN(A.x)},${fmtN(A.y)})`, dx: -6, dy: 18, align: 'center', size: 11.5, bold: true });
      p.dot(B.x, B.y, PAL.gold, 6.5, { label: `B(${fmtN(B.x)},${fmtN(B.y)})`, dx: 6, dy: 18, align: 'center', size: 11.5, bold: true });
      handles.push({ id: 'A', x: A.x, y: A.y }, { id: 'B', x: B.x, y: B.y });
    } else if (mode === 'parallel') {
      p.generalLine(params.L.A, params.L.B, params.L.C, themePick('rgba(246,231,204,.65)', 'rgba(38,28,18,.68)'), { w: 2.0 });
      if (showFull && res.lines) {
        res.lines.forEach((ln) => p.generalLine(ln.A, ln.B, ln.C, PAL.violet, { w: 2.7, glow: 11 }));
      }
      const nrm = Math.hypot(params.L.A, params.L.B) || 1;
      const dist = (params.L.A * drawPx + params.L.B * drawPy + params.L.C) / nrm;
      const fx = drawPx - (dist * params.L.A) / nrm;
      const fy = drawPy - (dist * params.L.B) / nrm;
      p.seg(drawPx, drawPy, fx, fy, PAL.amber, { w: 2.0, dash: [4, 3] });
      p.label(`d=${fmtN(Math.abs(dist))}`, (drawPx + fx) / 2, (drawPy + fy) / 2, { dx: 10, dy: 0, size: 11.5, color: PAL.amber, pill: true });
      if (!inTour) {
        const rx = 1;
        const ry = (st.locusM ?? 0) * rx + (st.locusRefK ?? 1);
        p.dot(rx, ry, PAL.white, 5.5);
        handles.push({ id: 'LREF', x: rx, y: ry, r: 24 });
      }
    } else if (mode === 'midline') {
      p.generalLine(params.L1.A, params.L1.B, params.L1.C, themePick('rgba(246,231,204,.65)', 'rgba(38,28,18,.68)'), { w: 2.0 });
      p.generalLine(params.L2.A, params.L2.B, params.L2.C, themePick('rgba(246,231,204,.65)', 'rgba(38,28,18,.68)'), { w: 2.0 });
      if (showFull && linesArr[0]) {
        p.generalLine(linesArr[0].A, linesArr[0].B, linesArr[0].C, PAL.green, { w: 2.9, glow: 12 });
      }
      [params.L1, params.L2].forEach((ln) => {
        const nrm = Math.hypot(ln.A, ln.B) || 1;
        const dist = (ln.A * drawPx + ln.B * drawPy + ln.C) / nrm;
        const fx = drawPx - (dist * ln.A) / nrm;
        const fy = drawPy - (dist * ln.B) / nrm;
        p.seg(drawPx, drawPy, fx, fy, PAL.amber, { w: 1.8, dash: [4, 3] });
      });
      if (!inTour) {
        p.dot(0, st.locusC1 ?? 2, PAL.white, 5.5);
        p.dot(0, st.locusC2 ?? -2, PAL.white, 5.5);
        handles.push({ id: 'L1', x: 0, y: st.locusC1 ?? 2, r: 24 }, { id: 'L2', x: 0, y: st.locusC2 ?? -2, r: 24 });
      }
    } else if (mode === 'angle') {
      if (inTour && cueIdx === 2) {
        const carryA = 1 - tourReveal(api, 0.0, 0.16);
        if (carryA > 0.02) {
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * carryA));
          p.heroGhostCircle(3, 4, 5, { alpha: 0.24, markOrigin: true });
          p.seg(6, 0, 0, 8, themePick('rgba(255,213,138,.45)', 'rgba(180,83,9,.44)'), { w: 1.8, dash: [5, 4] });
          p.generalLine(3, -4, 7, PAL.gold, { w: 2.6, glow: 10 });
          c.restore();
        }
        const refA = tourReveal(api, 0.08, 0.22);
        if (refA > 0.02) {
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * refA));
          p.generalLine(params.L1.A, params.L1.B, params.L1.C, themePick('rgba(246,231,204,.7)', 'rgba(38,28,18,.68)'), { w: 2.0 });
          p.generalLine(params.L2.A, params.L2.B, params.L2.C, themePick('rgba(246,231,204,.7)', 'rgba(38,28,18,.68)'), { w: 2.0 });
          c.restore();
        }
      } else {
        p.generalLine(params.L1.A, params.L1.B, params.L1.C, themePick('rgba(246,231,204,.7)', 'rgba(38,28,18,.68)'), { w: 2.0 });
        p.generalLine(params.L2.A, params.L2.B, params.L2.C, themePick('rgba(246,231,204,.7)', 'rgba(38,28,18,.68)'), { w: 2.0 });
      }
      const ox = st.locusOx ?? 0;
      const oy = st.locusOy ?? 0;
      if (inTour && cueIdx === 2 && res.lines) {
        const b1P = tourReveal(api, 0.22, 0.52);
        const b2P = tourReveal(api, 0.52, 0.80);
        const drawSymBisector = (ln, prog) => {
          if (prog <= 0.01) return;
          if (prog >= 0.96) {
            p.generalLine(ln.A, ln.B, ln.C, PAL.pink, { w: 2.7, glow: 11 });
            return;
          }
          const n = Math.hypot(ln.A, ln.B) || 1;
          const ux = -ln.B / n;
          const uy = ln.A / n;
          p.progSeg(ox, oy, ox + ux * 9, oy + uy * 9, prog, PAL.pink, { w: 2.7, glow: 11, tip: true });
          p.progSeg(ox, oy, ox - ux * 9, oy - uy * 9, prog, PAL.pink, { w: 2.7, glow: 11, tip: true });
        };
        if (res.lines[0]) drawSymBisector(res.lines[0], b1P);
        if (res.lines[1]) drawSymBisector(res.lines[1], b2P);
        if (res.lines.length === 2 && b2P >= 0.75) {
          p.rightAngle(ox, oy, { x: -res.lines[0].B, y: res.lines[0].A }, { x: -res.lines[1].B, y: res.lines[1].A }, PAL.green, 0.42);
        }
      } else if (showFull && res.lines) {
        res.lines.forEach((ln) => p.generalLine(ln.A, ln.B, ln.C, PAL.pink, { w: 2.7, glow: 11 }));
        if (res.lines.length === 2) {
          p.rightAngle(ox, oy, { x: -res.lines[0].B, y: res.lines[0].A }, { x: -res.lines[1].B, y: res.lines[1].A }, PAL.green, 0.42);
        }
      }
      if (!inTour || cueIdx !== 2 || (api.tourCueProgress ?? 0) >= 0.25) {
        [params.L1, params.L2].forEach((ln) => {
          const nrm = Math.hypot(ln.A, ln.B) || 1;
          const dist = (ln.A * drawPx + ln.B * drawPy + ln.C) / nrm;
          const fx = drawPx - (dist * ln.A) / nrm;
          const fy = drawPy - (dist * ln.B) / nrm;
          p.seg(drawPx, drawPy, fx, fy, PAL.amber, { w: 1.8, dash: [4, 3] });
        });
      }
      if (!inTour) {
        const rad = ((st.locusAngleDeg ?? 60) * Math.PI) / 180;
        const ax2 = ox + 3 * Math.cos(rad);
        const ay2 = oy + 3 * Math.sin(rad);
        p.dot(ox, oy, PAL.gold, 5.6);
        p.dot(ax2, ay2, PAL.cyan, 5.4);
        handles.push({ id: 'O', x: ox, y: oy, r: 24 }, { id: 'ANG', x: ax2, y: ay2, r: 24 });
      }
      if (inTour) {
        p.spotlight(ox, oy, {
          color: PAL.pink,
          intensity: tourReveal(api, 0.72, 0.88),
          clock: api.clock,
          reducedMotion: api.reducedMotion,
          badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Two ⊥ bisectors' : '一對互垂 90°'),
          dx: 0,
          dy: -32,
        });
      }
    }

    // Trail dots
    (st.trail || []).slice(-120).forEach((pt) => {
      p.dot(pt.x, pt.y, pt.ok ? PAL.green : themePick('rgba(255,156,134,.6)', 'rgba(194,65,12,.68)'), pt.ok ? 2.8 : 2.1, { glow: 0 });
    });

    p.kineticDot(drawPx, drawPy, { r: 7.5, label: 'P', dx: 12, dy: -12 });
    handles.push({ id: 'P', x: drawPx, y: drawPy, r: 24 });

    S2._lastPanelRect = panelR(c, W, 62, S2.getTelemetry({ ...st, px: drawPx, py: drawPy }, api.lang), { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S2, handles, p);
  },
  drag(id, sx, sy, st) {
    const p = S2._p;
    if (!p) return;
    let wx = Math.round(p.invX(sx) * 10) / 10;
    let wy = Math.round(p.invY(sy) * 10) / 10;
    if (id === 'A') {
      st.locusAx = Math.max(-6, Math.min(8, roundHalf(wx)));
      st.locusAy = Math.max(-6, Math.min(8, roundHalf(wy)));
      return;
    }
    if (id === 'R') {
      const nr = Math.hypot(wx - (st.locusAx ?? 1), wy - (st.locusAy ?? 1));
      st.locusR = clampVal(roundHalf(nr), 1, 6);
      return;
    }
    if (id === 'B') {
      st.locusBx = Math.max(-6, Math.min(8, roundHalf(wx)));
      st.locusBy = Math.max(-6, Math.min(8, roundHalf(wy)));
      return;
    }
    if (id === 'F') {
      st.locusFocusX = Math.max(-4, Math.min(9, roundHalf(wx)));
      st.locusFocusY = Math.max(-4, Math.min(8, roundHalf(wy)));
      return;
    }
    if (id === 'L') {
      st.locusDirK = Math.max(-4, Math.min(6, roundHalf(wy)));
      return;
    }
    if (id === 'LREF') {
      const m = st.locusM ?? 0;
      st.locusRefK = clampVal(roundHalf(wy - m * wx), -3, 6);
      return;
    }
    if (id === 'L1') {
      const m = st.locusM ?? 0;
      st.locusC1 = clampVal(roundHalf(wy - m * wx), -6, 8);
      return;
    }
    if (id === 'L2') {
      const m = st.locusM ?? 0;
      st.locusC2 = clampVal(roundHalf(wy - m * wx), -6, 8);
      return;
    }
    if (id === 'O') {
      st.locusOx = clampVal(roundHalf(wx), -4, 4);
      st.locusOy = clampVal(roundHalf(wy), -4, 4);
      return;
    }
    if (id === 'ANG') {
      const ox = st.locusOx ?? 0;
      const oy = st.locusOy ?? 0;
      let deg = (Math.atan2(wy - oy, wx - ox) * 180) / Math.PI;
      if (deg < 0) deg += 180;
      st.locusAngleDeg = clampVal(Math.round(deg / 5) * 5, 20, 150);
      return;
    }
    if (id === 'P') {
      st.kineticDemo = false;
      const mode = st.mode || 'bisector';
      const params = getLocusParams(st);
      if (st.snapToLocus) {
        const res = M.evaluateLocus(mode, { x: wx, y: wy }, params);
        if (mode === 'circle') {
          const ax = params.A.x;
          const ay = params.A.y;
          const r = params.r;
          const ang = Math.atan2(wy - ay, wx - ax);
          wx = Math.round((ax + r * Math.cos(ang)) * 100) / 100;
          wy = Math.round((ay + r * Math.sin(ang)) * 100) / 100;
        } else if (mode === 'parabola' && res.valid) {
          wx = Math.max(-10, Math.min(12, wx));
          const pySnap = res.a * wx * wx + res.b * wx + res.c;
          wy = Math.max(-10, Math.min(12, Math.round(pySnap * 100) / 100));
        } else {
          const snapLines = res.lines || (res.line ? [res.line] : []);
          if (snapLines.length) {
            let best = { d: Infinity, x: wx, y: wy };
            for (const ln of snapLines) {
              const nrm = Math.hypot(ln.A, ln.B) || 1;
              const sd = (ln.A * wx + ln.B * wy + ln.C) / nrm;
              if (Math.abs(sd) < best.d) {
                best = { d: Math.abs(sd), x: wx - (sd * ln.A) / nrm, y: wy - (sd * ln.B) / nrm };
              }
            }
            wx = Math.round(best.x * 100) / 100;
            wy = Math.round(best.y * 100) / 100;
          }
        }
      }
      st.px = Math.max(-10, Math.min(12, wx));
      st.py = Math.max(-10, Math.min(12, wy));
      const resCheck = M.evaluateLocus(mode, { x: st.px, y: st.py }, params);
      if (!Array.isArray(st.trail)) st.trail = [];
      st.trail.push({ x: st.px, y: st.py, ok: Boolean(resCheck.onLocus) });
      if (st.trail.length > 180) st.trail.shift();
    }
  },
};

/* ============================================================================
 * 3 (s3) | 斜線（關係）— Intersect, Parallel, Perpendicular & Foot of Perp.
 * ============================================================================ */
const S3_SCENARIOS = [
  {
    id: 'g3-intersect',
    pedagogy: 'P1',
    label: { zh: '相交與聯立解', en: 'Intersection' },
    vals: { phase: 'intersect', m1: 1, c1: 1, m2: -0.5, c2: 4, kineticDemo: false },
  },
  {
    id: 'g3-parallel',
    pedagogy: 'P2',
    label: { zh: '平行 m₁ = m₂', en: 'Parallel m₁ = m₂' },
    vals: { phase: 'parallel', m1: 1, c1: 2, m2: 1, c2: -2, kineticDemo: false },
  },
  {
    id: 'g3-perp',
    pedagogy: 'P3',
    label: { zh: '垂直 m₁m₂ = −1', en: 'Perp. m₁m₂ = −1' },
    vals: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: true },
  },
  {
    id: 'g3-foot',
    pedagogy: 'P4',
    label: { zh: '過點垂線與垂足', en: 'Perp. Through P' },
    vals: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false },
  },
];

const S3 = {
  id: 's3',
  level: 'GEOM',
  chapter: { zh: '第 4 站', en: 'Station 4' },
  short: { zh: '斜線關係', en: 'Slanted Lines' },
  dockTitle: { zh: '斜線關係', en: 'Slanted Lines' },
  title: { zh: '斜線（關係）：相交、平行、垂直 m₁m₂ = −1 與垂足', en: 'Slanted Lines: Intersect, Parallel, Perpendicular & Foot' },
  isGeometric: true,
  modes: [],
  scenarios: S3_SCENARIOS,
  presets: S3_SCENARIOS,
  init() {
    return {
      phase: 'perp',
      m1: 0.5, c1: 1,
      m2: -2, c2: 1,
      px: 1, py: 4,
      kineticDemo: true,
      activePreset: 'g3-perp',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '兩條斜線相交睇斜率：[[m₁ = m₂]] 平行，[[m₁ · m₂ = −1]] 互相垂直！', en: 'Compare slopes: [[m₁ = m₂]] parallel, [[m₁ · m₂ = −1]] perpendicular!' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    return { x0: -6, x1: 6, y0: -5, y1: Math.max(6, (st.py ?? 4) + 1) };
  },
  getTelemetry(st, lang) {
    const L1 = M.lineGeneralFromSlopeIntercept(st.m1, st.c1);
    if (st.phase === 'foot') {
      const nrm = Math.hypot(L1.A, L1.B) || 1;
      const sd = (L1.A * st.px + L1.B * st.py + L1.C) / nrm;
      const fx = st.px - (sd * L1.A) / nrm;
      const fy = st.py - (sd * L1.B) / nrm;
      const perp = M.perpendicularThroughPoint(L1, { x: st.px, y: st.py });
      return [
        { t: `${lang === 'en' ? 'Foot F' : '垂足 F'} = (${fmtN(fx)}, ${fmtN(fy)})`, color: PAL.green, bold: true },
        { t: `${lang === 'en' ? 'Shortest dist d' : '最短距離 d'} = ${fmtN(Math.abs(sd))}`, color: PAL.gold, mono: true },
        { t: perp && perp.valid ? M.formatLinearGeneral(perp.A, perp.B, perp.C) : '', color: PAL.cyan, mono: true },
      ];
    }
    const effM2 = st.phase === 'parallel' ? st.m1 : st.m2;
    const L2 = M.lineGeneralFromSlopeIntercept(effM2, st.c2);
    const cls = M.classifyGeneralLines(L1, L2);
    const prod = st.m1 * effM2;
    const isPerp = Math.abs(prod + 1) < 0.06;
    const isTrap = !isPerp && Math.abs(effM2 + st.m1) < 0.05 && Math.abs(Math.abs(st.m1) - 1) > 0.1;
    if (st.phase === 'perp') {
      return [
        { t: `m₁ × m₂ = ${fmtN(st.m1)} × ${fmtN(effM2)} = ${fmtN(prod)}`, color: isPerp ? PAL.green : (isTrap ? PAL.pink : PAL.amber), bold: true },
        { t: isPerp
          ? (lang === 'en' ? 'Perpendicular (90°) ✓' : '互相垂直（90°）✓')
          : isTrap
            ? (lang === 'en' ? 'Trap: need negative reciprocal!' : '陷阱：唔係只加負號，要取負倒數！')
            : (lang === 'en' ? 'Adjust m₂ so m₁·m₂ = −1' : '調整 m₂ 令 m₁·m₂ = −1'), color: isPerp ? PAL.green : PAL.pink },
        { t: cls.intersection ? `${lang === 'en' ? 'Meet' : '交點'} (${fmtN(cls.intersection.x)}, ${fmtN(cls.intersection.y)})` : '', color: PAL.cyan, mono: true },
      ];
    }
    const statusTxt = cls.classification === 'parallel'
      ? (lang === 'en' ? 'Parallel (0 solutions)' : '平行無解（0 個交點）')
      : cls.classification === 'coincident'
        ? (lang === 'en' ? 'Coincident (∞ solutions)' : '重合（無限多解）')
        : cls.intersection
          ? `${lang === 'en' ? '1 Solution:' : '唯一交點：'} (${fmtN(cls.intersection.x)}, ${fmtN(cls.intersection.y)})`
          : '';
    return [
      { t: statusTxt, color: cls.classification === 'unique' ? PAL.green : PAL.amber, bold: true },
      { t: `L₁: ${M.formatLinearGeneral(L1.A, L1.B, L1.C)}`, color: PAL.cyan, mono: true },
      { t: `L₂: ${M.formatLinearGeneral(L2.A, L2.B, L2.C)}`, color: PAL.violet, mono: true },
    ];
  },
  getOptions(st, lang, api) {
    return [
      {
        id: 'opt-kinetic',
        label: lang === 'en' ? 'Kinetic sweep' : '動態掃描示範',
        checked: st.kineticDemo !== false,
        onToggle: () => {
          st.kineticDemo = !(st.kineticDemo !== false);
          if (st.kineticDemo && typeof api.replayLoop === 'function') api.replayLoop();
          api.refresh();
        },
      },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    const stopK = () => { st.kineticDemo = false; };
    if (st.phase === 'foot') {
      const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -5, max: 5, step: 0.5, value: st.px, hardMin: -8, hardMax: 8, onInput: (v) => { st.px = v; api.explore(); } });
      const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -4, max: 6, step: 0.5, value: st.py, hardMin: -8, hardMax: 8, onInput: (v) => { st.py = v; api.explore(); } });
      const sM1 = sliderCtrl({ key: 'm1', label: 'm (L)', min: -2, max: 2, step: 0.25, value: st.m1, hardMin: -6, hardMax: 6, onInput: (v) => { st.m1 = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sPx.wrap, sPy.wrap, sM1.wrap));
    }
    if (st.phase === 'parallel') {
      const sM1 = sliderCtrl({ key: 'm1', label: 'm₁ = m₂', min: -2, max: 2, step: 0.25, value: st.m1, hardMin: -6, hardMax: 6, onInput: (v) => { st.m1 = v; st.m2 = v; api.explore(); } });
      const sC1 = sliderCtrl({ key: 'c1', label: 'c₁', min: -4, max: 5, step: 0.5, value: st.c1, hardMin: -8, hardMax: 8, onInput: (v) => { st.c1 = v; api.explore(); } });
      const sC2 = sliderCtrl({ key: 'c2', label: 'c₂', min: -5, max: 5, step: 0.5, value: st.c2, hardMin: -8, hardMax: 8, onInput: (v) => { st.c2 = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sM1.wrap, sC1.wrap, sC2.wrap));
    }
    const sM1 = sliderCtrl({ key: 'm1', label: 'm₁', min: -3, max: 3, step: 0.25, value: st.m1, hardMin: -6, hardMax: 6, onInput: (v) => { stopK(); st.m1 = v; api.explore(); } });
    const sM2 = sliderCtrl({ key: 'm2', label: 'm₂', min: -4, max: 4, step: 0.25, value: st.m2, hardMin: -8, hardMax: 8, onInput: (v) => { stopK(); st.m2 = v; api.explore(); } });
    const sC2 = sliderCtrl({ key: 'c2', label: 'c₂', min: -5, max: 5, step: 0.5, value: st.c2, hardMin: -8, hardMax: 8, onInput: (v) => { stopK(); st.c2 = v; api.explore(); } });
    if (st.phase === 'intersect') {
      const sC1 = sliderCtrl({ key: 'c1', label: 'c₁', min: -5, max: 5, step: 0.5, value: st.c1, hardMin: -8, hardMax: 8, onInput: (v) => { stopK(); st.c1 = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sM1.wrap, sC1.wrap, sM2.wrap, sC2.wrap));
    }
    return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sM1.wrap, sM2.wrap, sC2.wrap));
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S3._st = st;
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;
    const s3Cam = inTour
      ? (st.phase === 'foot'
        ? lerpCam(ORIGIN_CAM, HERO_CAM, tourReveal(api, 0.0, 0.24))
        : ORIGIN_CAM)
      : ORIGIN_CAM;
    const p = new Plot(c, W, H, s3Cam.x0, s3Cam.x1, s3Cam.y0, s3Cam.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    if (inTour && st.phase === 'foot') {
      p.grid(14, 13);
    } else {
      p.grid(13, 11);
    }
    p.axes({ label: true });

    let m2Draw = st.phase === 'parallel' ? st.m1 : st.m2;
    if (!inTour && st.phase === 'perp' && isKineticActive(st, api)) {
      const target = Math.abs(st.m1) > 0.05 ? -1 / st.m1 : -2;
      const frac = Number.isFinite(api.loopFrac) ? api.loopFrac : 0.5;
      m2Draw = target + Math.sin(frac * Math.PI * 2) * 0.55;
      S3._lastKineticPose = { valid: true, phase: 'perp', m2: m2Draw };
    } else {
      S3._lastKineticPose = null;
    }

    const L1 = M.lineGeneralFromSlopeIntercept(st.m1, st.c1);
    if (inTour && cueIdx === 0 && st.phase === 'perp') {
      const carryA = 1 - tourReveal(api, 0.04, 0.28);
      if (carryA > 0.02) {
        const a1 = Math.PI / 6;
        const a2 = (2 * Math.PI) / 3;
        c.save();
        const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
        c.globalAlpha = Math.max(0, Math.min(1, prevA * carryA));
        p.generalLine(-Math.sin(a1), Math.cos(a1), 0, PAL.pink, { w: 2.6, glow: 10 });
        p.generalLine(-Math.sin(a2), Math.cos(a2), 0, PAL.pink, { w: 2.6, glow: 10 });
        p.rightAngle(0, 0, { x: Math.cos(a1), y: Math.sin(a1) }, { x: Math.cos(a2), y: Math.sin(a2) }, PAL.green, 0.42);
        c.restore();
      }
      const l1A = tourReveal(api, 0.04, 0.22);
      if (l1A > 0.02) {
        c.save();
        const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
        c.globalAlpha = Math.max(0, Math.min(1, prevA * l1A));
        p.generalLine(L1.A, L1.B, L1.C, PAL.cyan, { w: 2.7, glow: 11 });
        c.restore();
      }
    } else if (inTour && st.phase === 'foot') {
      const carryA = 1 - tourReveal(api, 0.0, 0.18);
      if (carryA > 0.02) {
        const prev1 = M.lineGeneralFromSlopeIntercept(0.5, 0);
        const prev2 = M.lineGeneralFromSlopeIntercept(-2, 0);
        c.save();
        const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
        c.globalAlpha = Math.max(0, Math.min(1, prevA * carryA));
        p.generalLine(prev1.A, prev1.B, prev1.C, PAL.cyan, { w: 2.4, glow: 8 });
        p.generalLine(prev2.A, prev2.B, prev2.C, PAL.green, { w: 2.4, glow: 8 });
        p.rightAngle(0, 0, { x: 1, y: 0.5 }, { x: 1, y: -2 }, PAL.green, 0.42);
        c.restore();
      }
      const l1A = tourReveal(api, 0.04, 0.20);
      if (l1A > 0.02) {
        c.save();
        const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
        c.globalAlpha = Math.max(0, Math.min(1, prevA * l1A));
        p.generalLine(L1.A, L1.B, L1.C, PAL.cyan, { w: 2.7, glow: 11 });
        c.restore();
      }
    } else {
      p.generalLine(L1.A, L1.B, L1.C, PAL.cyan, { w: 2.7, glow: 11 });
    }

    if (st.phase === 'foot') {
      const nrm = Math.hypot(L1.A, L1.B) || 1;
      const sd = (L1.A * st.px + L1.B * st.py + L1.C) / nrm;
      const fx = st.px - (sd * L1.A) / nrm;
      const fy = st.py - (sd * L1.B) / nrm;
      const pPop = inTour ? tourReveal(api, 0.14, 0.30) : 1;
      const dropP = inTour ? tourReveal(api, 0.30, 0.68) : 1;
      if (dropP > 0.02) {
        p.progSeg(st.px, st.py, fx, fy, dropP, PAL.gold, { w: 2.6, glow: 10, tip: inTour });
      }
      if (dropP >= 0.9) {
        p.rightAngle(fx, fy, { x: -L1.B, y: L1.A }, { x: st.px - fx, y: st.py - fy }, PAL.green, 0.42);
        p.label(`d = ${fmtN(Math.abs(sd))}`, (st.px + fx) / 2, (st.py + fy) / 2, {
          dx: inTour ? 22 : 12,
          dy: inTour ? 8 : 0,
          size: 12,
          color: PAL.gold,
          pill: true,
        });
        p.dot(fx, fy, PAL.green, 6.2, { label: `F(${fmtN(fx)},${fmtN(fy)})`, dx: 10, dy: 16, size: 11.5, bold: true });
      }
      if (inTour) {
        p.spotlight(fx, fy, {
          color: PAL.gold,
          intensity: tourReveal(api, 0.68, 0.84),
          clock: api.clock,
          reducedMotion: api.reducedMotion,
          badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Foot F(0,0) · Shortest d = 5' : '垂足 F(0,0) · 最短 d = 5'),
          dx: -24,
          dy: -36,
        });
        const ptLbl = Math.abs(st.px - 3) < 0.05 && Math.abs(st.py - 4) < 0.05 ? 'O(3, 4)' : 'P';
        p.popDot(st.px, st.py, pPop, PAL.gold, 7.2, { label: ptLbl, dx: 12, dy: -12, bold: true, reducedMotion: api.reducedMotion });
      } else {
        p.kineticDot(st.px, st.py, { r: 7.5, label: 'P', dx: 12, dy: -12 });
      }
      const s3FootHandles = [{ id: 'P', x: st.px, y: st.py, r: 24 }];
      if (!inTour) {
        const hx1 = resolveSlopeHandleX(S3, 'M1', st.m1, st.c1, p, api);
        p.dot(hx1, st.m1 * hx1 + st.c1, PAL.cyan, 5.4);
        s3FootHandles.push({ id: 'M1', x: hx1, y: st.m1 * hx1 + st.c1, r: 24 });
      }
      S3._lastPanelRect = panelR(c, W, 62, S3.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S3, s3FootHandles, p);
      return;
    }

    const L2 = M.lineGeneralFromSlopeIntercept(m2Draw, st.c2);
    const cls = M.classifyGeneralLines(L1, L2);
    const isPerp = Math.abs(st.m1 * m2Draw + 1) < 0.06;

    if (inTour && st.phase === 'perp' && cueIdx === 0) {
      const l2P = tourReveal(api, 0.28, 0.65);
      if (l2P > 0.02) {
        const len = Math.hypot(1, m2Draw);
        const ux = 1 / len;
        const uy = m2Draw / len;
        if (l2P >= 0.96) {
          p.generalLine(L2.A, L2.B, L2.C, PAL.violet, { w: 2.7, glow: 11 });
        } else {
          p.progSeg(0, st.c2, ux * 10, st.c2 + uy * 10, l2P, PAL.violet, { w: 2.7, glow: 11, tip: true });
          p.progSeg(0, st.c2, -ux * 10, st.c2 - uy * 10, l2P, PAL.violet, { w: 2.7, glow: 11, tip: true });
        }
      }
      if (cls.intersection && l2P >= 0.6) {
        p.dot(cls.intersection.x, cls.intersection.y, PAL.pink, 6.5, { label: `(${fmtN(cls.intersection.x)}, ${fmtN(cls.intersection.y)})`, dx: 12, dy: 18, size: 12, bold: true });
        p.spotlight(cls.intersection.x, cls.intersection.y, {
          color: PAL.pink,
          intensity: tourReveal(api, 0.56, 0.74),
          clock: api.clock,
          reducedMotion: api.reducedMotion,
          badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Trap: m₁m₂ = −0.25 ≠ −1' : '陷阱：m₁m₂ = −0.25 ≠ −1'),
          dx: 56,
          dy: -36,
        });
      }
      S3._lastPanelRect = panelR(c, W, 62, S3.getTelemetry({ ...st, m2: m2Draw }, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S3, [], p);
      return;
    }

    if (inTour && st.phase === 'perp' && cueIdx === 1) {
      const trapL = M.lineGeneralFromSlopeIntercept(-st.m1, st.c2);
      p.generalLine(trapL.A, trapL.B, trapL.C, themePick('rgba(196,158,255,.32)', 'rgba(109,40,217,.45)'), { w: 1.6, dash: [5, 5] });
    }

    p.generalLine(L2.A, L2.B, L2.C, isPerp ? PAL.green : PAL.violet, { w: 2.7, glow: 11 });

    if (st.phase === 'parallel' && cls.classification === 'parallel') {
      const nrm = Math.hypot(L1.A, L1.B) || 1;
      const dist = Math.abs(st.c1 - st.c2) / nrm;
      const x0 = 0;
      const y1 = st.c1;
      const sd = (L2.A * x0 + L2.B * y1 + L2.C) / nrm;
      const fx = x0 - (sd * L2.A) / nrm;
      const fy = y1 - (sd * L2.B) / nrm;
      p.seg(x0, y1, fx, fy, PAL.amber, { w: 2.2, dash: [4, 3] });
      p.label(`d = ${fmtN(dist)}`, (x0 + fx) / 2, (y1 + fy) / 2, { dx: 12, dy: 0, color: PAL.amber, pill: true });
    }

    if (cls.intersection) {
      if (isPerp) p.rightAngle(cls.intersection.x, cls.intersection.y, { x: 1, y: st.m1 }, { x: 1, y: m2Draw }, PAL.green, 0.45);
      p.dot(cls.intersection.x, cls.intersection.y, PAL.gold, 6.5, { label: `(${fmtN(cls.intersection.x)}, ${fmtN(cls.intersection.y)})`, dx: 12, dy: -14, size: 12, bold: true });
      if (inTour && st.phase === 'perp' && isPerp) {
        p.spotlight(cls.intersection.x, cls.intersection.y, {
          color: PAL.green,
          intensity: 1,
          clock: api.clock,
          reducedMotion: api.reducedMotion,
          badge: tourSpotBadge(api) || '90° · m₁m₂ = −1',
          dx: 36,
          dy: -34,
        });
      }
    }

    const s3Handles = [];
    if (!inTour) {
      const hx1 = resolveSlopeHandleX(S3, 'M1', st.m1, st.c1, p, api);
      if (st.phase === 'intersect' || st.phase === 'parallel') {
        p.dot(0, st.c1, PAL.cyan, 5.4);
        s3Handles.push({ id: 'C1', x: 0, y: st.c1, r: 24 });
      }
      p.dot(hx1, st.m1 * hx1 + st.c1, PAL.cyan, 5.4);
      s3Handles.push({ id: 'M1', x: hx1, y: st.m1 * hx1 + st.c1, r: 24 });
      p.dot(0, st.c2, isPerp ? PAL.green : PAL.violet, 5.4);
      s3Handles.push({ id: 'C2', x: 0, y: st.c2, r: 24 });
      if (st.phase === 'intersect' || st.phase === 'perp') {
        const hx2 = resolveSlopeHandleX(S3, 'M2', m2Draw, st.c2, p, api);
        p.dot(hx2, m2Draw * hx2 + st.c2, isPerp ? PAL.green : PAL.violet, 5.4);
        s3Handles.push({ id: 'M2', x: hx2, y: m2Draw * hx2 + st.c2, r: 24 });
      }
    }
    S3._lastPanelRect = panelR(c, W, 62, S3.getTelemetry({ ...st, m2: m2Draw }, api.lang), { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S3, s3Handles, p);
  },
  drag(id, sx, sy, st) {
    const p = S3._p;
    if (!p) return;
    const wx = p.invX(sx);
    const wy = p.invY(sy);
    if (id === 'P') {
      st.px = Math.max(-8, Math.min(8, roundHalf(wx)));
      st.py = Math.max(-8, Math.min(8, roundHalf(wy)));
    } else if (id === 'C1') {
      st.c1 = clampVal(roundHalf(wy), -8, 8);
    } else if (id === 'C2') {
      st.kineticDemo = false;
      st.c2 = clampVal(roundHalf(wy), -8, 8);
    } else if (id === 'M1') {
      if (Math.abs(wx) >= 0.5) {
        if (Math.abs(wx) >= 0.75) {
          S3._dragSlopeSigns = S3._dragSlopeSigns || {};
          S3._dragSlopeSigns.M1 = wx >= 0 ? 1 : -1;
        }
        const nm = clampVal(Math.round(((wy - st.c1) / wx) * 4) / 4, -6, 6);
        st.m1 = nm;
        if (st.phase === 'parallel') st.m2 = nm;
      }
    } else if (id === 'M2') {
      st.kineticDemo = false;
      if (Math.abs(wx) >= 0.5) {
        if (Math.abs(wx) >= 0.75) {
          S3._dragSlopeSigns = S3._dragSlopeSigns || {};
          S3._dragSlopeSigns.M2 = wx >= 0 ? 1 : -1;
        }
        st.m2 = clampVal(Math.round(((wy - st.c2) / wx) * 4) / 4, -8, 8);
      }
    }
  },
};

/* ============================================================================
 * 4 (s4) | 圓方程 — Standard Form, General Form 3-State, k(x²+y²) Trap & Tangency
 * ============================================================================ */
const S4_SCENARIOS = [
  {
    id: 'g4-standard',
    pedagogy: 'P1',
    label: { zh: '標準式 (h, k, r)', en: 'Standard Form' },
    vals: { phase: 'standard', circH: 3, circK: 4, circR: 5, D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
  },
  {
    id: 'g4-general',
    pedagogy: 'P2',
    label: { zh: '一般式三態 (實／點／虛)', en: '3-State General Form' },
    vals: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
  },
  {
    id: 'g4-lead2',
    pedagogy: 'P3',
    label: { zh: '2x²+2y² 陷阱', en: '2x²+2y² Trap' },
    vals: { phase: 'general', D: -8, E: 12, F: -10, leadCoeff: 2, kineticDemo: false },
  },
  {
    id: 'g4-line',
    pedagogy: 'P4',
    label: { zh: '圓與斜線 Δ', en: 'Circle & Line Δ' },
    vals: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: true },
  },
  {
    id: 'g4-vert',
    pedagogy: 'P5',
    label: { zh: '垂直切線 x = x₀', en: 'Vertical Tangent x=x₀' },
    vals: { phase: 'line', lineKind: 'vertical', xVert: 5, kineticDemo: false },
  },
];

function syncStandardToGeneral(st) {
  const h = st.circH ?? 3;
  const k = st.circK ?? 4;
  const r = Math.max(0.5, st.circR ?? 5);
  st.leadCoeff = 1;
  st.D = M.cleanZero(-2 * h);
  st.E = M.cleanZero(-2 * k);
  st.F = M.cleanZero(h * h + k * k - r * r);
}

const S4 = {
  id: 's4',
  level: 'GEOM',
  chapter: { zh: '第 5 站', en: 'Station 5' },
  short: { zh: '圓方程', en: 'Circle Eq.' },
  dockTitle: { zh: '圓方程', en: 'Circle Eq.' },
  title: { zh: '圓方程：標準式、一般式三態、首項係數與切線 Δ = 0', en: 'Circle Equation: Standard Form, General Form & Tangency Δ = 0' },
  isGeometric: true,
  modes: [],
  scenarios: S4_SCENARIOS,
  presets: S4_SCENARIOS,
  init() {
    return {
      phase: 'standard',
      circH: 3, circK: 4, circR: 5,
      D: -6, E: -8, F: 0, leadCoeff: 1,
      lineKind: 'slope', lineM: 1, lineB: 3, xVert: 5,
      kineticDemo: false,
      activePreset: 'g4-standard',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '先掌握標準式 [[(x − h)² + (y − k)² = r²]]，配方前必睇首項係數 [[k]] 與 [[r²]] 三態！', en: 'Master standard form [[(x − h)² + (y − k)² = r²]] first, then normalize [[k]] and check [[r²]]!' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    if (st.phase === 'line') return { x0: -7, x1: 7, y0: -7, y1: 7 };
    if (st.phase === 'standard') {
      const h = st.circH ?? 3;
      const k = st.circK ?? 4;
      const r = Math.max(0.5, st.circR ?? 5);
      return { x0: h - r - 1.5, x1: h + r + 1.5, y0: k - r - 1.5, y1: k + r + 1.5 };
    }
    const cir = M.analyzeGeneralCircle(st.D, st.E, st.F, st.leadCoeff);
    if (cir.status === 'real_circle') {
      return { x0: cir.h - cir.r - 1.5, x1: cir.h + cir.r + 1.5, y0: cir.k - cir.r - 1.5, y1: cir.k + cir.r + 1.5 };
    }
    return { x0: -7, x1: 7, y0: -7, y1: 7 };
  },
  getTelemetry(st, lang) {
    if (st.phase === 'line') {
      const cx = Number.isFinite(st.lineCx) ? st.lineCx : 0;
      const cy = Number.isFinite(st.lineCy) ? st.lineCy : 0;
      const cr = Number.isFinite(st.lineCr) ? st.lineCr : 5;
      const L = st.lineKind === 'vertical' ? M.verticalLine(st.xVert ?? 5) : M.lineGeneralFromSlopeIntercept(st.lineM ?? 1, st.lineB ?? 3);
      const res = M.intersectCircleGeneralLine({ h: cx, k: cy, r: cr }, L);
      const relMap = {
        tangent: lang === 'en' ? 'Tangent (Δ = 0, d = r) ✓' : '相切（Δ = 0，d = r）✓',
        secant: lang === 'en' ? 'Secant (Δ > 0, 2 pts)' : '相交兩點（Δ > 0）',
        exterior: lang === 'en' ? 'No hit (Δ < 0, d > r)' : '不相交（Δ < 0，d > r）',
      };
      return [
        { t: relMap[res.relation] || '', color: res.relation === 'tangent' ? PAL.green : (res.relation === 'secant' ? PAL.cyan : PAL.pink), bold: true },
        { t: `d = ${fmtN(res.d)} vs r = ${fmtN(cr)}`, color: PAL.gold, mono: true },
        { t: st.lineKind === 'vertical' ? `x = ${fmtN(st.xVert ?? 5)}` : M.formatLinearGeneral(L.A, L.B, L.C), color: PAL.violet, mono: true },
      ];
    }
    if (st.phase === 'standard') {
      const h = st.circH ?? 3;
      const k = st.circK ?? 4;
      const r = Math.max(0.5, st.circR ?? 5);
      const D = M.cleanZero(-2 * h);
      const E = M.cleanZero(-2 * k);
      const F = M.cleanZero(h * h + k * k - r * r);
      return [
        { t: formatStdCircle(h, k, r), color: PAL.gold, bold: true, mono: true },
        { t: M.formatGeneralCircle(1, D, E, F), color: PAL.cyan, mono: true },
        { t: `${lang === 'en' ? 'Centre' : '圓心'} (${fmtN(h)}, ${fmtN(k)}) · r = ${fmtN(r)}`, color: PAL.green },
      ];
    }
    const cir = M.analyzeGeneralCircle(st.D, st.E, st.F, st.leadCoeff ?? 1);
    const genEq = M.formatGeneralCircle(st.leadCoeff ?? 1, st.D, st.E, st.F);
    if (cir.reason === 'zero_leading_coefficient' || !cir.valid) {
      return [
        { t: lang === 'en' ? 'k = 0: not a circle!' : 'k = 0：並非圓方程（直線）', color: PAL.pink, bold: true },
        { t: genEq, color: PAL.gold, mono: true },
      ];
    }
    const r2 = Number.isFinite(cir.rSquared) ? cir.rSquared : cir.q;
    const stTxt = cir.status === 'real_circle'
      ? `${lang === 'en' ? 'Real' : '實圓'} r = ${fmtN(cir.r)}`
      : cir.status === 'point_circle'
        ? (lang === 'en' ? 'Point circle (r² = 0)' : '點圓 (r² = 0)')
        : (lang === 'en' ? 'No real locus (r² < 0)' : '虛圓 (r² < 0)');
    return [
      { t: formatStdCircleFromR2(cir.h, cir.k, r2), color: PAL.gold, bold: true, mono: true },
      { t: genEq, color: PAL.cyan, mono: true },
      { t: `${lang === 'en' ? 'Centre' : '圓心'} (${fmtN(cir.h)}, ${fmtN(cir.k)}) · ${stTxt}`, color: cir.status === 'real_circle' ? PAL.green : (cir.status === 'point_circle' ? PAL.amber : PAL.pink) },
    ];
  },
  getOptions(st, lang, api) {
    if (st.phase !== 'line') return [];
    return [
      {
        id: 'opt-kinetic',
        label: lang === 'en' ? 'Kinetic sweep' : '動態掃描示範',
        checked: st.kineticDemo !== false,
        onToggle: () => {
          st.kineticDemo = !(st.kineticDemo !== false);
          if (st.kineticDemo && typeof api.replayLoop === 'function') api.replayLoop();
          api.refresh();
        },
      },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    const lang = api.lang;
    const stopK = () => { st.kineticDemo = false; };
    if (st.phase === 'line') {
      const snapBtn = choiceBtn(lang === 'en' ? '✨ Tangent (Δ=0)' : '✨ 一鍵相切 (Δ=0)', () => {
        stopK();
        if (st.lineKind === 'vertical') {
          const tan = M.solveCircleLineTangent(0, 0, 5, 'vertical', st.xVert, (st.xVert ?? 5) >= 0 ? 1 : -1);
          if (tan.valid) st.xVert = tan.xVert;
        } else {
          const tan = M.solveCircleLineTangent(0, 0, 5, 'slope', st.lineM ?? 1, (st.lineB ?? 3) >= 0 ? 1 : -1);
          if (tan.valid) st.lineB = tan.lineB;
        }
        api.explore(); api.refresh();
      }, { color: 'var(--amber)' });
      if (st.lineKind === 'vertical') {
        const sX = sliderCtrl({ key: 'xVert', label: 'x₀', min: -7.5, max: 7.5, step: 0.1, value: st.xVert ?? 5, hardMin: -12, hardMax: 12, onInput: (v) => { stopK(); st.xVert = v; api.explore(); } });
        return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sX.wrap, snapBtn));
      }
      const sM = sliderCtrl({ key: 'lineM', label: 'm', min: -2, max: 2, step: 0.25, value: st.lineM ?? 1, hardMin: -4, hardMax: 4, onInput: (v) => { stopK(); st.lineM = v; api.explore(); } });
      const sB = sliderCtrl({ key: 'lineB', label: 'b', min: -10, max: 10, step: 0.1, value: st.lineB ?? 3, hardMin: -20, hardMax: 20, onInput: (v) => { stopK(); st.lineB = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sM.wrap, sB.wrap, snapBtn));
    }
    if (st.phase === 'standard') {
      const sH = sliderCtrl({ key: 'circH', label: 'h', min: -5, max: 6, step: 0.5, value: st.circH ?? 3, hardMin: -8, hardMax: 8, onInput: (v) => { st.circH = v; syncStandardToGeneral(st); api.explore(); } });
      const sK = sliderCtrl({ key: 'circK', label: 'k', min: -5, max: 6, step: 0.5, value: st.circK ?? 4, hardMin: -8, hardMax: 8, onInput: (v) => { st.circK = v; syncStandardToGeneral(st); api.explore(); } });
      const sR = sliderCtrl({ key: 'circR', label: 'r', min: 1, max: 7, step: 0.5, value: st.circR ?? 5, hardMin: 1, hardMax: 8, onInput: (v) => { st.circR = v; syncStandardToGeneral(st); api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sH.wrap, sK.wrap, sR.wrap));
    }
    const sD = sliderCtrl({ key: 'D', label: 'D', min: -10, max: 6, step: 1, value: st.D, hardMin: -20, hardMax: 20, onInput: (v) => { st.D = v; api.explore(); } });
    const sE = sliderCtrl({ key: 'E', label: 'E', min: -10, max: 12, step: 1, value: st.E, hardMin: -20, hardMax: 20, onInput: (v) => { st.E = v; api.explore(); } });
    const sF = sliderCtrl({ key: 'F', label: 'F', min: -12, max: 30, step: 1, value: st.F, hardMin: -20, hardMax: 35, onInput: (v) => { st.F = v; api.explore(); } });
    const leadSeg = el('div', { cls: 'seg-group' }, [0, 1, 2, 3].map((k) =>
      el('button', {
        cls: 'seg' + ((st.leadCoeff ?? 1) === k ? ' on' : ''),
        text: `k=${k}`,
        onclick: () => { st.leadCoeff = k; api.explore(); api.refresh(); },
      })
    ));
    return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sD.wrap, sE.wrap, sF.wrap, leadSeg));
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S4._st = st;
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;
    if (st.phase === 'line') {
      const cx = Number.isFinite(st.lineCx) ? st.lineCx : 0;
      const cy = Number.isFinite(st.lineCy) ? st.lineCy : 0;
      const cr = Number.isFinite(st.lineCr) ? st.lineCr : 5;
      const cam = inTour ? HERO_CAM : { x0: -8, x1: 9, y0: -7, y1: 8 };
      const p = new Plot(c, W, H, cam.x0, cam.x1, cam.y0, cam.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
      if (inTour) p.grid(14, 13);
      else p.grid(16, 14);
      p.axes({ label: true });
      p.arc(cx, cy, cr, PAL.cyan, { w: 2.8, glow: 10, fill: themePick('rgba(130,196,255,.06)', 'rgba(29,78,216,.07)') });
      p.dot(cx, cy, PAL.gold, 5.5, { label: `O(${fmtN(cx)},${fmtN(cy)})`, dx: -10, dy: 16, align: 'center', size: 11.5 });

      let bDraw = st.lineB ?? 3;
      const tanB = inTour ? 0 : 5 * Math.SQRT2;
      if (inTour && cueIdx === 1 && st.lineKind !== 'vertical') {
        const gP = tourReveal(api, 0.08, 0.54);
        bDraw = (st.lineB ?? 0) - 3.0 * (1 - gP);
        S4._lastKineticPose = { valid: true, mode: 'line', lineB: bDraw };
      } else if (inTour && cueIdx === 2 && st.lineKind !== 'vertical') {
        bDraw = st.lineB ?? tanB;
        S4._lastKineticPose = null;
        const tanL = M.lineGeneralFromSlopeIntercept(st.lineM ?? -0.75, tanB);
        if (tanL && tanL.valid) {
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * 0.42));
          p.generalLine(tanL.A, tanL.B, tanL.C, PAL.green, { w: 1.9, dash: [5, 4] });
          c.restore();
        }
      } else if (st.lineKind !== 'vertical' && isKineticActive(st, api)) {
        const u = Number.isFinite(api.loopFrac) ? api.loopFrac : 0.3;
        const pose = M.sampleCircleKineticPose('line', { lineKind: 'slope', lineM: st.lineM ?? 1, lineB: st.lineB ?? 3, xVert: st.xVert ?? 5 }, u);
        if (pose?.valid && Number.isFinite(pose.lineB)) {
          bDraw = pose.lineB;
          S4._lastKineticPose = pose;
        }
      } else {
        S4._lastKineticPose = null;
      }

      const L = st.lineKind === 'vertical' ? M.verticalLine(st.xVert ?? 5) : M.lineGeneralFromSlopeIntercept(st.lineM ?? 1, bDraw);
      const res = M.intersectCircleGeneralLine({ h: cx, k: cy, r: cr }, L);
      const col = res.relation === 'tangent' ? PAL.green : (res.relation === 'secant' ? PAL.gold : PAL.pink);
      p.generalLine(L.A, L.B, L.C, col, { w: 2.6, glow: 10 });
      (res.points || []).forEach((pt, idx) => {
        p.dot(pt.x, pt.y, col, 6.2, { label: `(${fmtN(pt.x)},${fmtN(pt.y)})`, dx: idx === 0 ? 12 : -12, dy: -12, align: idx === 0 ? 'left' : 'right', size: 11 });
        if (res.relation === 'tangent') {
          p.seg(cx, cy, pt.x, pt.y, PAL.green, { w: 2.0, dash: [4, 3] });
          p.rightAngle(pt.x, pt.y, { x: cx - pt.x, y: cy - pt.y }, { x: -L.B, y: L.A }, PAL.green, 0.55);
          if (inTour && cueIdx === 1 && idx === 0) {
            p.spotlight(pt.x, pt.y, {
              color: PAL.green,
              intensity: 1,
              clock: api.clock,
              reducedMotion: api.reducedMotion,
              badge: tourSpotBadge(api) || (api.lang === 'en' ? 'd = r = 5 · 90° Tangent!' : 'd = r = 5 · 90° 相切！'),
              dx: -24,
              dy: -36,
            });
          }
        } else if (inTour && cueIdx === 2 && res.relation === 'secant' && res.points.length === 2 && idx === 0) {
          p.spotlight(pt.x, pt.y, {
            color: PAL.gold,
            intensity: 1,
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Δ > 0 · Secant → Diameter' : 'Δ > 0 · 割線變直徑'),
            dx: 16,
            dy: -30,
          });
        }
      });
      const s4LineHandles = [];
      if (!inTour) {
        if (st.lineKind === 'vertical') {
          const xv = st.xVert ?? 5;
          p.dot(xv, 0, col, 6.0);
          s4LineHandles.push({ id: 'XV', x: xv, y: 0, r: 24 });
        } else {
          const mVal = st.lineM ?? 1;
          const lx = resolveSlopeHandleX(S4, 'LM', mVal, bDraw, p, api);
          const ly = mVal * lx + bDraw;
          p.dot(0, bDraw, col, 5.6);
          p.dot(lx, ly, col, 5.6);
          s4LineHandles.push({ id: 'LB', x: 0, y: bDraw, r: 24 }, { id: 'LM', x: lx, y: ly, r: 24 });
        }
      }
      S4._lastPanelRect = panelR(c, W, 62, S4.getTelemetry({ ...st, lineB: bDraw }, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S4, s4LineHandles, p);
      return;
    }

    if (st.phase === 'standard' && !inTour) {
      const h = st.circH ?? 3;
      const k = st.circK ?? 4;
      const r = Math.max(0.5, st.circR ?? 5);
      const p = new Plot(c, W, H, -4, 10, -3, 10.5, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
      p.grid(16, 16);
      p.axes({ label: true });
      if (Math.abs(h) > 1e-6 || Math.abs(k) > 1e-6) {
        p.seg(h, 0, h, k, themePick('rgba(255,213,138,.3)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
        p.seg(0, k, h, k, themePick('rgba(255,213,138,.3)', 'rgba(180,83,9,.44)'), { w: 1.2, dash: [4, 4] });
      }
      p.arc(h, k, r, PAL.gold, { w: 2.9, glow: 12, fill: themePick('rgba(255,213,138,.08)', 'rgba(180,83,9,.09)') });
      p.seg(h, k, h + r, k, PAL.cyan, { w: 2.1, dash: [4, 3] });
      p.label(`r = ${fmtN(r)}`, h + r / 2, k, { dy: -12, align: 'center', size: 11.5, color: PAL.cyan, pill: true });
      p.dot(h, k, PAL.gold, 6.4, { label: `O(${fmtN(h)}, ${fmtN(k)})`, dx: 0, dy: 18, align: 'center', size: 11.5, bold: true });
      p.dot(h + r, k, PAL.cyan, 5.8, { label: `R`, dx: 12, dy: -10, size: 11, bold: true });
      S4._lastPanelRect = panelR(c, W, 62, S4.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S4, [
        { id: 'O', x: h, y: k, r: 24 },
        { id: 'R', x: h + r, y: k, r: 24 },
      ], p);
      return;
    }

    const cir = M.analyzeGeneralCircle(st.D, st.E, st.F, st.leadCoeff ?? 1);
    const p = inTour
      ? new Plot(c, W, H, HERO_CAM.x0, HERO_CAM.x1, HERO_CAM.y0, HERO_CAM.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view })
      : new Plot(c, W, H, -6, 10, -8, 10, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    if (inTour) p.grid(14, 13);
    else p.grid(16, 16);
    p.axes({ label: true });
    if (cir.status === 'real_circle') {
      if (inTour) {
        // Match-cut carry-over from s3 Beat 2: cyan line 3x+4y=0, 90° square at F(0,0), and d=5 radius O(3,4)->F(0,0)
        const carryA = 1 - tourReveal(api, 0.08, 0.36);
        const radCarryA = 1 - tourReveal(api, 0.72, 0.90);
        if (carryA > 0.02) {
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * carryA));
          p.generalLine(3, 4, 0, PAL.cyan, { w: 2.5, glow: 8 });
          p.rightAngle(0, 0, { x: -4, y: 3 }, { x: 3, y: 4 }, PAL.green, 0.42);
          p.dot(0, 0, PAL.green, 5.6, { label: 'F(0,0)', dx: 10, dy: 16, size: 11, bold: true });
          c.restore();
        }
        if (radCarryA > 0.02) {
          c.save();
          const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
          c.globalAlpha = Math.max(0, Math.min(1, prevA * radCarryA));
          p.seg(cir.h, cir.k, 0, 0, PAL.gold, { w: 2.6, glow: 10 });
          p.label('d = 5', cir.h * 0.5, cir.k * 0.5, { dx: 22, dy: 8, size: 11.5, color: PAL.gold, pill: true });
          c.restore();
        }
        p.heroGhostCircle(cir.h, cir.k, cir.r, { alpha: 0.25, markOrigin: Math.abs(cir.h - 3) < 0.1 && Math.abs(cir.k - 4) < 0.1 });
        const sweepP = tourReveal(api, 0.24, 0.76);
        const radP = tourReveal(api, 0.58, 0.84);
        const spotP = tourReveal(api, 0.74, 0.92);
        if (radP > 0.02) {
          p.progSeg(cir.h, cir.k, cir.h + cir.r, cir.k, radP, PAL.cyan, { w: 2.3, dash: [4, 3], tip: true });
        }
        if (radP >= 0.85) {
          p.label(`r = ${fmtN(cir.r)}`, cir.h + cir.r / 2, cir.k, { dy: -12, align: 'center', size: 11.5, color: PAL.cyan, pill: true });
        }
        if (sweepP >= 0.99) {
          p.arc(cir.h, cir.k, cir.r, PAL.gold, { w: 2.9, glow: 12, fill: themePick('rgba(255,213,138,.08)', 'rgba(180,83,9,.09)') });
        } else if (sweepP > 0.01) {
          p.arc(cir.h, cir.k, cir.r, PAL.gold, { w: 3.0, glow: 12, startAngle: Math.atan2(-cir.k, -cir.h), sweepAngle: Math.PI * 2 * sweepP });
        }
        p.dot(cir.h, cir.k, PAL.gold, 6.2, {
          label: `(${fmtN(cir.h)}, ${fmtN(cir.k)})`,
          dx: 0,
          dy: 18,
          align: 'center',
          size: 11.5,
          bold: true,
        });
        if (spotP > 0.02) {
          p.spotlight(cir.h, cir.k, {
            color: PAL.gold,
            intensity: spotP,
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Hero O(3,4), r=5' : '主角圓 O(3,4), r=5'),
            dx: 0,
            dy: -32,
          });
        }
      } else {
        p.arc(cir.h, cir.k, cir.r, PAL.gold, { w: 2.9, glow: 12, fill: themePick('rgba(255,213,138,.08)', 'rgba(180,83,9,.09)') });
        p.seg(cir.h, cir.k, cir.h + cir.r, cir.k, PAL.cyan, { w: 2.1, dash: [4, 3] });
        p.label(`r = ${fmtN(cir.r)}`, cir.h + cir.r / 2, cir.k, { dy: -12, align: 'center', size: 11.5, color: PAL.cyan, pill: true });
        p.dot(cir.h, cir.k, PAL.gold, 6.2, { label: `(${fmtN(cir.h)}, ${fmtN(cir.k)})`, dx: 0, dy: 18, align: 'center', size: 11.5, bold: true });
        p.dot(cir.h + cir.r, cir.k, PAL.cyan, 5.6, { label: 'R', dx: 12, dy: -10, size: 11, bold: true });
      }
    } else if (cir.status === 'point_circle') {
      p.dot(cir.h, cir.k, PAL.amber, 7.5, { label: `${api.lang === 'en' ? 'Point' : '點圓'} (${fmtN(cir.h)},${fmtN(cir.k)})`, dx: 12, dy: -12, color: PAL.amber, bold: true });
    } else if (cir.reason === 'zero_leading_coefficient' || !cir.valid) {
      p.generalLine(st.D, st.E, st.F, PAL.pink, { w: 2.6, glow: 8 });
    } else {
      p.dot(cir.h, cir.k, PAL.pink, 5.5, { label: `(${fmtN(cir.h)},${fmtN(cir.k)}) r² < 0`, dx: 12, dy: -12, color: PAL.pink, bold: true });
    }
    const s4GenHandles = [];
    if (!inTour && Math.abs(st.leadCoeff ?? 1) > 1e-6 && Number.isFinite(cir.h) && Number.isFinite(cir.k)) {
      s4GenHandles.push({ id: 'O', x: cir.h, y: cir.k, r: 24 });
      if (cir.status === 'real_circle') {
        s4GenHandles.push({ id: 'R', x: cir.h + cir.r, y: cir.k, r: 24 });
      }
    }
    S4._lastPanelRect = panelR(c, W, 62, S4.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S4, s4GenHandles, p);
  },
  drag(id, sx, sy, st) {
    const p = S4._p;
    if (!p || !st) return;
    if (st.phase === 'line') {
      const wx = p.invX(sx);
      const wy = p.invY(sy);
      st.kineticDemo = false;
      if (id === 'XV') {
        st.xVert = clampVal(Math.round(wx * 10) / 10, -12, 12);
      } else if (id === 'LB') {
        st.lineB = clampVal(Math.round(wy * 10) / 10, -20, 20);
      } else if (id === 'LM' && Math.abs(wx) >= 0.5) {
        if (Math.abs(wx) >= 0.75) {
          S4._dragSlopeSigns = S4._dragSlopeSigns || {};
          S4._dragSlopeSigns.LM = wx >= 0 ? 1 : -1;
        }
        st.lineM = clampVal(Math.round(((wy - (st.lineB ?? 0)) / wx) * 4) / 4, -4, 4);
      }
      return;
    }
    const wx = roundHalf(p.invX(sx));
    const wy = roundHalf(p.invY(sy));
    if (st.phase === 'standard') {
      if (id === 'O') {
        st.circH = Math.max(-8, Math.min(8, wx));
        st.circK = Math.max(-8, Math.min(8, wy));
        syncStandardToGeneral(st);
      } else if (id === 'R') {
        const nr = Math.hypot(wx - (st.circH ?? 3), wy - (st.circK ?? 4));
        st.circR = Math.max(1, Math.min(8, roundHalf(nr)));
        syncStandardToGeneral(st);
      }
      return;
    }
    const kLead = st.leadCoeff ?? 1;
    if (Math.abs(kLead) < 1e-6) return;
    const cir = M.analyzeGeneralCircle(st.D, st.E, st.F, kLead);
    if (id === 'O') {
      const nh = clampVal(wx, -8, 8);
      const nk = clampVal(wy, -8, 8);
      const r2 = Number.isFinite(cir.rSquared) ? cir.rSquared : (cir.r ? cir.r * cir.r : 0);
      st.D = clampVal(Math.round(-2 * kLead * nh), -20, 20);
      st.E = clampVal(Math.round(-2 * kLead * nk), -20, 20);
      st.F = clampVal(Math.round(kLead * (nh * nh + nk * nk - r2)), -20, 35);
      st.circH = nh;
      st.circK = nk;
    } else if (id === 'R' && Number.isFinite(cir.h) && Number.isFinite(cir.k)) {
      const nr = clampVal(roundHalf(Math.hypot(wx - cir.h, wy - cir.k)), 0.5, 8);
      st.F = clampVal(Math.round(kLead * (cir.h * cir.h + cir.k * cir.k - nr * nr)), -20, 35);
      st.circR = nr;
    }
  },
};

/* ============================================================================
 * 5 (s5) | 直徑出圓／內圓 — Choice 1A: Thales, Concyclic GU, Chord ⊥, Right △ Circles
 * ============================================================================ */
const S5_SCENARIOS = [
  {
    id: 'g5-thales',
    pedagogy: 'P1',
    label: { zh: '直徑 ∠APB = 90°', en: 'Diameter ∠APB = 90°' },
    vals: { phase: 'thales', locusAx: -3, locusAy: 0, locusBx: 3, locusBy: 0, px: 0, py: 3, kineticDemo: true },
  },
  {
    id: 'g5-concyclic',
    pedagogy: 'P6',
    label: { zh: '切線共圓 GU (2024)', en: 'Tangent Concyclic GU' },
    vals: { phase: 'concyclic', extUx: 10, extUy: 4, kineticDemo: true },
  },
  {
    id: 'g5-chord',
    pedagogy: 'P6',
    label: { zh: '弦垂平線過圓心', en: 'Chord ⊥ Centre' },
    vals: { phase: 'chord', chordAngA: 0.45, chordAngB: 2.35, kineticDemo: true },
  },
  {
    id: 'g5-incircle',
    pedagogy: 'P2',
    label: { zh: '直角 △ 外接 vs 內切圓', en: 'Right △ Circum/Incircle' },
    vals: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
  },
];

const S5 = {
  id: 's5',
  level: 'GEOM',
  chapter: { zh: '第 6 站', en: 'Station 6' },
  short: { zh: '直徑出圓', en: 'Diameter ⊙' },
  dockTitle: { zh: '直徑出圓', en: 'Diameter ⊙' },
  title: { zh: '直徑出圓／內圓：90° 定理、切線共圓與直角 △ 雙圓', en: 'Diameter Circle, Tangent Concyclic GU & Right △ Circum/Incircle' },
  isGeometric: true,
  modes: [],
  scenarios: S5_SCENARIOS,
  presets: S5_SCENARIOS,
  init() {
    return {
      phase: 'thales',
      locusAx: -3, locusAy: 0, locusBx: 3, locusBy: 0,
      px: 0, py: 3,
      extUx: 10, extUy: 4,
      chordAngA: 0.45, chordAngB: 2.35,
      rtB: 6, rtC: 8,
      kineticDemo: true,
      activePreset: 'g5-thales',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '見到 [[90°]] 就想到直徑出圓！包括 Thales 圓、切線共圓 GU 同直角 △ 外接／內切圓。', en: 'Spot [[90°]] and a diameter circle appears: Thales, concyclic GU, and right △ circum/incircle!' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    if (st.phase === 'incircle') {
      const rt = M.analyzeRightTriangleCircles(st.rtB ?? 6, st.rtC ?? 8);
      if (rt.valid) {
        const { O, R } = rt.circumcircle;
        return { x0: O.x - R - 1, x1: O.x + R + 1, y0: O.y - R - 1, y1: O.y + R + 1 };
      }
    }
    if (st.phase === 'concyclic') return { x0: -5, x1: Math.max(12, (st.extUx ?? 10) + 2), y0: -6, y1: Math.max(8, (st.extUy ?? 4) + 3) };
    if (st.phase === 'chord') return { x0: -3, x1: 10, y0: -4, y1: 10 };
    return { x0: -6, x1: 6, y0: -5, y1: 5 };
  },
  getTelemetry(st, lang) {
    if (st.phase === 'incircle') {
      const rt = M.analyzeRightTriangleCircles(st.rtB ?? 6, st.rtC ?? 8);
      if (!rt.valid) return [];
      return [
        { t: `${lang === 'en' ? 'Circumcircle O' : '外接圓 O'}(${fmtN(rt.circumcircle.O.x)}, ${fmtN(rt.circumcircle.O.y)}) · R = ${fmtN(rt.circumcircle.R)}`, color: PAL.gold, bold: true },
        { t: `${lang === 'en' ? 'Incircle I' : '內切圓 I'}(${fmtN(rt.incircle.I.x)}, ${fmtN(rt.incircle.I.y)}) · r = ${fmtN(rt.incircle.r)}`, color: PAL.green, mono: true },
        { t: `r = (b + c − a) / 2 · a = ${fmtN(rt.a)}`, color: PAL.cyan },
      ];
    }
    if (st.phase === 'concyclic') {
      const tan = M.solveExternalTangents({ h: 3, k: 2, r: 3 }, { x: st.extUx ?? 10, y: st.extUy ?? 4 });
      if (!tan.valid) return [{ t: lang === 'en' ? 'U must lie outside circle!' : 'U 必須在圓外！', color: PAL.pink, bold: true }];
      return [
        { t: `∠GPU = ∠GQU = 90° ⇒ G, P, U, Q ${lang === 'en' ? 'concyclic' : '共圓'}`, color: PAL.gold, bold: true },
        { t: `${lang === 'en' ? 'Diameter GU' : '直徑 GU'} = ${fmtN(tan.d)} · R = ${fmtN(tan.d / 2)}`, color: PAL.cyan, mono: true },
        { t: `${lang === 'en' ? 'Area' : '面積'} = ${fmtN(Math.PI * (tan.d / 2) ** 2)}`, color: PAL.green },
      ];
    }
    if (st.phase === 'chord') {
      const G = { x: 3, y: 4 };
      const r = 5;
      const aA = st.chordAngA ?? 0.45;
      const aB = st.chordAngB ?? 2.35;
      const A = { x: G.x + r * Math.cos(aA), y: G.y + r * Math.sin(aA) };
      const B = { x: G.x + r * Math.cos(aB), y: G.y + r * Math.sin(aB) };
      const mx = (A.x + B.x) / 2;
      const my = (A.y + B.y) / 2;
      return [
        { t: lang === 'en' ? 'Perp. bisector of chord passes through G' : '弦之垂直平分線必過圓心 G(3, 4)', color: PAL.gold, bold: true },
        { t: `M = (${fmtN(mx)}, ${fmtN(my)})`, color: PAL.green, mono: true },
        { t: `|AB| = ${fmtN(Math.hypot(B.x - A.x, B.y - A.y))}`, color: PAL.cyan },
      ];
    }
    const A = { x: st.locusAx ?? -3, y: st.locusAy ?? 0 };
    const B = { x: st.locusBx ?? 3, y: st.locusBy ?? 0 };
    const O = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    const R = Math.hypot(B.x - A.x, B.y - A.y) / 2;
    const dotP = (st.px - A.x) * (st.px - B.x) + (st.py - A.y) * (st.py - B.y);
    return [
      { t: lang === 'en' ? `∠APB = 90° (exclude endpoints A, B)` : `∠APB = 90°（不含端點 A, B）`, color: PAL.gold, bold: true },
      { t: `O(${fmtN(O.x)}, ${fmtN(O.y)}) · R = ${fmtN(R)}`, color: PAL.cyan, mono: true },
      { t: `PA·PB = ${fmtN(dotP)} ${Math.abs(dotP) < 0.25 ? '≈ 0 ✓' : ''}`, color: Math.abs(dotP) < 0.25 ? PAL.green : PAL.amber },
    ];
  },
  getOptions(st, lang, api) {
    if (st.phase === 'incircle') return [];
    return [
      {
        id: 'opt-kinetic',
        label: lang === 'en' ? 'Kinetic sweep' : '動態掃描示範',
        checked: st.kineticDemo !== false,
        onToggle: () => {
          st.kineticDemo = !(st.kineticDemo !== false);
          if (st.kineticDemo && typeof api.replayLoop === 'function') api.replayLoop();
          api.refresh();
        },
      },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    const stopK = () => { st.kineticDemo = false; };
    if (st.phase === 'incircle') {
      const sB = sliderCtrl({ key: 'rtB', label: 'b (底邊)', min: 2, max: 12, step: 0.5, value: st.rtB ?? 6, hardMin: 2, hardMax: 16, onInput: (v) => { st.rtB = v; api.explore(); } });
      const sC = sliderCtrl({ key: 'rtC', label: 'c (高邊)', min: 2, max: 12, step: 0.5, value: st.rtC ?? 8, hardMin: 2, hardMax: 16, onInput: (v) => { st.rtC = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sB.wrap, sC.wrap));
    }
    if (st.phase === 'concyclic') {
      const sUx = sliderCtrl({ key: 'extUx', label: 'U.x', min: 4, max: 14, step: 0.5, value: st.extUx ?? 10, hardMin: -10, hardMax: 18, onInput: (v) => { stopK(); st.extUx = v; api.explore(); } });
      const sUy = sliderCtrl({ key: 'extUy', label: 'U.y', min: -6, max: 10, step: 0.5, value: st.extUy ?? 4, hardMin: -14, hardMax: 12, onInput: (v) => { stopK(); st.extUy = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sUx.wrap, sUy.wrap));
    }
    if (st.phase === 'chord') {
      const sA = sliderCtrl({ key: 'chordAngA', label: 'θ_A', min: -3.1, max: 3.1, step: 0.1, value: st.chordAngA ?? 0.45, hardMin: -7, hardMax: 7, fmt: (v) => `${fmtN(v * 180 / Math.PI)}°`, onInput: (v) => { stopK(); st.chordAngA = v; api.explore(); } });
      const sB = sliderCtrl({ key: 'chordAngB', label: 'θ_B', min: -3.1, max: 3.1, step: 0.1, value: st.chordAngB ?? 2.35, hardMin: -7, hardMax: 7, fmt: (v) => `${fmtN(v * 180 / Math.PI)}°`, onInput: (v) => { stopK(); st.chordAngB = v; api.explore(); } });
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sA.wrap, sB.wrap));
    }
    const sAx = sliderCtrl({ key: 'locusAx', label: 'A.x', min: -5, max: 5, step: 0.5, value: st.locusAx ?? -3, hardMin: -6, hardMax: 6, onInput: (v) => { st.locusAx = v; api.explore(); } });
    const sAy = sliderCtrl({ key: 'locusAy', label: 'A.y', min: -5, max: 5, step: 0.5, value: st.locusAy ?? 0, hardMin: -6, hardMax: 6, onInput: (v) => { st.locusAy = v; api.explore(); } });
    const sBx = sliderCtrl({ key: 'locusBx', label: 'B.x', min: -5, max: 5, step: 0.5, value: st.locusBx ?? 3, hardMin: -6, hardMax: 6, onInput: (v) => { st.locusBx = v; api.explore(); } });
    const sBy = sliderCtrl({ key: 'locusBy', label: 'B.y', min: -5, max: 5, step: 0.5, value: st.locusBy ?? 0, hardMin: -6, hardMax: 6, onInput: (v) => { st.locusBy = v; api.explore(); } });
    const sPx = sliderCtrl({ key: 'px', label: 'P.x', min: -4, max: 4, step: 0.1, value: st.px, hardMin: -10, hardMax: 10, onInput: (v) => { stopK(); st.px = v; api.explore(); } });
    const sPy = sliderCtrl({ key: 'py', label: 'P.y', min: -4, max: 4, step: 0.1, value: st.py, hardMin: -10, hardMax: 10, onInput: (v) => { stopK(); st.py = v; api.explore(); } });
    return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, sAx.wrap, sAy.wrap, sBx.wrap, sBy.wrap, sPx.wrap, sPy.wrap));
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S5._st = st;
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;
    const kinOn = isKineticActive(st, api);

    if (st.phase === 'incircle') {
      const rt = M.analyzeRightTriangleCircles(st.rtB ?? 6, st.rtC ?? 8);
      const b = rt.valid ? rt.b : 6;
      const cc = rt.valid ? rt.c : 8;
      const p = inTour
        ? new Plot(c, W, H, HERO_CAM.x0, HERO_CAM.x1, HERO_CAM.y0, HERO_CAM.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view })
        : new Plot(c, W, H, -3, 9.5, -2.5, 10.5, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
      p.grid(14, inTour ? 13 : 14);
      p.axes({ label: true });
      if (rt.valid) {
        const { A, B, C, circumcircle: { O, R }, incircle: { I, r, T_AB, T_AC, T_BC } } = rt;
        if (inTour && cueIdx === 1) {
          // Beat 1: Match-cut from Beat 0 — △ABC & gold Hero Circumcircle ALREADY on screen at t=0!
          p.arc(O.x, O.y, R, PAL.gold, { w: 2.8, glow: 12, fill: themePick('rgba(255,213,138,.06)', 'rgba(180,83,9,.09)') });
          p.seg(A.x, A.y, B.x, B.y, PAL.cyan, { w: 2.5 });
          p.seg(A.x, A.y, C.x, C.y, PAL.cyan, { w: 2.5 });
          p.seg(B.x, B.y, C.x, C.y, PAL.gold, { w: 2.9, glow: 8 });
          p.rightAngle(A.x, A.y, { x: 1, y: 0 }, { x: 0, y: 1 }, PAL.green, 0.48);
          const hollowA = 1 - tourReveal(api, 0.0, 0.22);
          if (hollowA > 0.02) {
            c.save();
            const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
            c.globalAlpha = Math.max(0, Math.min(1, prevA * hollowA));
            p.kineticDot(B.x, B.y, { hollow: true, r: 7.5, label: '' });
            p.kineticDot(C.x, C.y, { hollow: true, r: 7.5, label: '' });
            c.restore();
          }
          const radP = tourReveal(api, 0.18, 0.48);
          if (radP > 0.02) {
            p.progSeg(O.x, O.y, B.x, B.y, radP, PAL.gold, { w: 2.3, dash: [4, 3], tip: true });
          }
          if (radP >= 0.85) {
            p.label(`R = ${fmtN(R)}`, (O.x + B.x) * 0.5, (O.y + B.y) * 0.5, { dx: 22, dy: -4, size: 11.5, color: PAL.gold, bold: true, pill: true });
          }
          p.popDot(O.x, O.y, tourReveal(api, 0.12, 0.32), PAL.gold, 6.2, {
            label: `O(${fmtN(O.x)},${fmtN(O.y)})`,
            dx: 12,
            dy: -12,
            size: 11.5,
            bold: true,
            reducedMotion: api.reducedMotion,
          });
          const spO = tourReveal(api, 0.38, 0.62);
          if (spO > 0.02) {
            p.spotlight(O.x, O.y, {
              color: PAL.gold,
              intensity: spO,
              clock: api.clock,
              reducedMotion: api.reducedMotion,
              badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Hero Circumcircle R=5' : '主角外接圓 O(3,4), R=5'),
              dx: 14,
              dy: -34,
            });
          }
        } else if (inTour && cueIdx >= 2) {
          // Beat 2: steady triangle & circumcircle -> pop I(2,2) -> 3 inradii -> inflate incircle
          p.arc(O.x, O.y, R, PAL.gold, { w: 2.6, glow: 10, dash: [6, 5], fill: themePick('rgba(255,213,138,.05)', 'rgba(180,83,9,.09)') });
          p.seg(A.x, A.y, B.x, B.y, PAL.cyan, { w: 2.5 });
          p.seg(A.x, A.y, C.x, C.y, PAL.cyan, { w: 2.5 });
          p.seg(B.x, B.y, C.x, C.y, PAL.gold, { w: 2.9, glow: 8 });
          p.rightAngle(A.x, A.y, { x: 1, y: 0 }, { x: 0, y: 1 }, PAL.cyan, 0.5);
          p.dot(O.x, O.y, PAL.gold, 5.8, { label: `O(${fmtN(O.x)},${fmtN(O.y)})`, dx: 12, dy: -12, size: 11.5, bold: true });
          const iPop = tourReveal(api, 0.06, 0.22);
          const rRad = tourReveal(api, 0.22, 0.54);
          if (rRad > 0.02) {
            [
              [T_AB, { x: 1, y: 0 }],
              [T_AC, { x: 0, y: 1 }],
              [T_BC, { x: C.x - B.x, y: C.y - B.y }],
            ].forEach(([ft, dir]) => {
              p.progSeg(I.x, I.y, ft.x, ft.y, rRad, PAL.green, { w: 1.9, dash: [3, 3], tip: true });
              if (rRad >= 0.85) {
                p.rightAngle(ft.x, ft.y, { x: I.x - ft.x, y: I.y - ft.y }, dir, PAL.green, 0.34);
                p.dot(ft.x, ft.y, PAL.green, 3.8);
              }
            });
          }
          const rIn = tourReveal(api, 0.54, 0.84);
          if (rIn > 0.02) {
            p.arc(I.x, I.y, Math.max(0.05, r * rIn), PAL.green, { w: 2.8, glow: 12, fill: themePick('rgba(126,232,166,.09)', 'rgba(4,120,87,.10)') });
          }
          if (iPop > 0.02) {
            p.popDot(I.x, I.y, iPop, PAL.green, 6.2, {
              label: `I(${fmtN(I.x)},${fmtN(I.y)})`,
              dx: 10,
              dy: 14,
              size: 11.5,
              bold: true,
              reducedMotion: api.reducedMotion,
            });
          }
          if (rIn >= 0.40) {
            p.spotlight(I.x, I.y, {
              color: PAL.green,
              intensity: tourReveal(api, 0.56, 0.76),
              clock: api.clock,
              reducedMotion: api.reducedMotion,
              badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Incircle I(2,2), r=2' : '內切圓 I(2,2), r=2'),
              dx: -16,
              dy: -34,
            });
          }
        } else {
          // Circumcircle (gold, hypotenuse BC as diameter)
          p.arc(O.x, O.y, R, PAL.gold, { w: 2.6, glow: 10, dash: [6, 5], fill: themePick('rgba(255,213,138,.05)', 'rgba(180,83,9,.09)') });
          // Incircle (emerald green, tangent to all 3 sides)
          p.arc(I.x, I.y, r, PAL.green, { w: 2.8, glow: 12, fill: themePick('rgba(126,232,166,.09)', 'rgba(4,120,87,.10)') });
          // Triangle sides
          p.seg(A.x, A.y, B.x, B.y, PAL.cyan, { w: 2.5 });
          p.seg(A.x, A.y, C.x, C.y, PAL.cyan, { w: 2.5 });
          p.seg(B.x, B.y, C.x, C.y, PAL.gold, { w: 2.9, glow: 8 });
          p.rightAngle(A.x, A.y, { x: 1, y: 0 }, { x: 0, y: 1 }, PAL.cyan, 0.5);
          // 3 inradius tangent feet + right angles
          [
            [T_AB, { x: 1, y: 0 }],
            [T_AC, { x: 0, y: 1 }],
            [T_BC, { x: C.x - B.x, y: C.y - B.y }],
          ].forEach(([ft, dir]) => {
            p.seg(I.x, I.y, ft.x, ft.y, PAL.green, { w: 1.7, dash: [3, 3] });
            p.rightAngle(ft.x, ft.y, { x: I.x - ft.x, y: I.y - ft.y }, dir, PAL.green, 0.34);
            p.dot(ft.x, ft.y, PAL.green, 3.8);
          });
          p.dot(O.x, O.y, PAL.gold, 6, { label: `O(${fmtN(O.x)},${fmtN(O.y)})`, dx: 12, dy: -12, size: 11.5, bold: true });
          p.dot(I.x, I.y, PAL.green, 6, { label: `I(${fmtN(I.x)},${fmtN(I.y)})`, dx: 10, dy: 14, size: 11.5, bold: true });
        }
        p.dot(A.x, A.y, PAL.blue, 6.8, { label: 'A(0,0)', dx: -10, dy: 16, align: 'right', size: 11.5, bold: true });
        p.dot(B.x, B.y, PAL.blue, 6.8, { label: `B(${fmtN(b)},0)`, dx: 0, dy: 18, align: 'center', size: 11.5, bold: true });
        p.dot(C.x, C.y, PAL.blue, 6.8, { label: `C(0,${fmtN(cc)})`, dx: -12, dy: -8, align: 'right', size: 11.5, bold: true });
        attachDrag(S5, [{ id: 'B', x: B.x, y: B.y }, { id: 'C', x: C.x, y: C.y }], p);
      }
      S5._lastKineticPose = null;
      S5._lastPanelRect = panelR(c, W, 62, S5.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
      return;
    }

    if (st.phase === 'concyclic') {
      const G = { x: 3, y: 2 };
      const r = 3;
      let ux = st.extUx ?? 10;
      let uy = st.extUy ?? 4;
      if (kinOn) {
        const f = Number.isFinite(api.loopFrac) ? api.loopFrac : 0.25;
        const ang = 0.25 + Math.sin(f * Math.PI * 2) * 0.45;
        ux = G.x + 7.2 * Math.cos(ang);
        uy = G.y + 7.2 * Math.sin(ang);
        S5._lastKineticPose = { valid: true, mode: 'concyclic', U: { x: ux, y: uy } };
      } else {
        S5._lastKineticPose = null;
      }
      const p = new Plot(c, W, H, -3, 13, -5, 10, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
      p.grid(16, 15);
      p.axes({ label: true });
      p.arc(G.x, G.y, r, PAL.cyan, { w: 2.7, glow: 10, fill: themePick('rgba(130,196,255,.07)', 'rgba(29,78,216,.07)') });
      const tan = M.solveExternalTangents({ h: G.x, k: G.y, r }, { x: ux, y: uy });
      if (tan.valid && tan.V && tan.W) {
        const [P1, P2] = [tan.V, tan.W];
        const mid = { x: (G.x + ux) / 2, y: (G.y + uy) / 2 };
        // Dashed gold concyclic circle with diameter GU
        p.arc(mid.x, mid.y, tan.d / 2, PAL.gold, { w: 2.4, dash: [6, 5], glow: 10, fill: themePick('rgba(255,213,138,.05)', 'rgba(180,83,9,.09)') });
        p.seg(G.x, G.y, ux, uy, PAL.gold, { w: 2.3 });
        [P1, P2].forEach((T, i) => {
          p.seg(G.x, G.y, T.x, T.y, PAL.green, { w: 2.0 });
          p.seg(ux, uy, T.x, T.y, PAL.pink, { w: 2.4, glow: 8 });
          p.rightAngle(T.x, T.y, { x: G.x - T.x, y: G.y - T.y }, { x: ux - T.x, y: uy - T.y }, PAL.green, 0.45);
          p.dot(T.x, T.y, PAL.green, 5.8, { label: i === 0 ? 'P' : 'Q', dx: 8, dy: i === 0 ? -12 : 16, size: 12, bold: true });
        });
        p.dot(mid.x, mid.y, PAL.gold, 4.2);
      }
      p.dot(G.x, G.y, PAL.cyan, 6, { label: 'G(3,2)', dx: -10, dy: 16, align: 'center', size: 11.5, bold: true });
      p.kineticDot(ux, uy, { r: 7.5, label: 'U', dx: 12, dy: -12 });
      S5._lastPanelRect = panelR(c, W, 62, S5.getTelemetry({ ...st, extUx: ux, extUy: uy }, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S5, [{ id: 'U', x: ux, y: uy, r: 24 }], p);
      return;
    }

    if (st.phase === 'chord') {
      const G = { x: 3, y: 4 };
      const r = 5;
      let aA = st.chordAngA ?? 0.45;
      let aB = st.chordAngB ?? 2.35;
      if (kinOn) {
        const f = Number.isFinite(api.loopFrac) ? api.loopFrac : 0.25;
        aA = 0.25 + f * Math.PI * 0.8;
        aB = aA + 1.85;
        S5._lastKineticPose = { valid: true, mode: 'chord', aA, aB };
      } else {
        S5._lastKineticPose = null;
      }
      const p = new Plot(c, W, H, -4, 11, -3, 11, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
      p.grid(15, 14);
      p.axes({ label: true });
      p.arc(G.x, G.y, r, PAL.cyan, { w: 2.8, glow: 10, fill: themePick('rgba(130,196,255,.06)', 'rgba(29,78,216,.07)') });
      const A = { x: G.x + r * Math.cos(aA), y: G.y + r * Math.sin(aA) };
      const B = { x: G.x + r * Math.cos(aB), y: G.y + r * Math.sin(aB) };
      const mx = (A.x + B.x) / 2;
      const my = (A.y + B.y) / 2;
      const chordL = M.lineGeneralFromPoints(A, B);
      const perpL = chordL.valid ? M.perpendicularThroughPoint(chordL, { x: mx, y: my }) : null;
      p.seg(A.x, A.y, B.x, B.y, PAL.blue, { w: 2.8, glow: 8 });
      if (perpL && perpL.valid) {
        p.generalLine(perpL.A, perpL.B, perpL.C, PAL.gold, { w: 2.5, glow: 11 });
        p.rightAngle(mx, my, { x: B.x - A.x, y: B.y - A.y }, { x: G.x - mx, y: G.y - my }, PAL.green, 0.45);
      }
      p.tick(A.x, A.y, mx, my, 1, PAL.green);
      p.tick(mx, my, B.x, B.y, 1, PAL.green);
      p.dot(mx, my, PAL.green, 5, { label: 'M', dx: -10, dy: -12, size: 11.5 });
      p.dot(G.x, G.y, PAL.gold, 6.2, { label: 'G(3,4)', dx: 12, dy: 16, size: 11.5, bold: true });
      p.dot(A.x, A.y, PAL.blue, 6.6, { label: 'A', dx: 10, dy: -8, size: 12, bold: true });
      p.dot(B.x, B.y, PAL.blue, 6.6, { label: 'B', dx: -12, dy: -8, size: 12, bold: true });
      S5._lastPanelRect = panelR(c, W, 62, S5.getTelemetry({ ...st, chordAngA: aA, chordAngB: aB }, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S5, [{ id: 'CA', x: A.x, y: A.y }, { id: 'CB', x: B.x, y: B.y }], p);
      return;
    }

    // Default: Thales diameter circle (∠APB = 90°, excluding A & B)
    const A = { x: st.locusAx ?? -3, y: st.locusAy ?? 0 };
    const B = { x: st.locusBx ?? 3, y: st.locusBy ?? 0 };
    const O = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
    const R = Math.hypot(B.x - A.x, B.y - A.y) / 2;
    let drawPx = st.px ?? O.x;
    let drawPy = st.py ?? O.y + R;
    if (kinOn) {
      const f = inTour
        ? (api.reducedMotion ? 0.25 : Math.max(0, Math.min(1, Number(api.tourCueProgress) || 0.25)))
        : (Number.isFinite(api.loopFrac) ? api.loopFrac : 0.25);
      const th = inTour ? (0.35 + f * Math.PI * 1.45) : (0.35 + f * (Math.PI * 2 - 0.7));
      const safeTh = Math.abs(Math.sin(th)) < 0.18 ? (th + 0.35) : th;
      drawPx = O.x + R * Math.cos(safeTh);
      drawPy = O.y + R * Math.sin(safeTh);
      S5._lastKineticPose = { valid: true, mode: 'thales', P: { x: drawPx, y: drawPy } };
    } else {
      S5._lastKineticPose = null;
    }
    const p = inTour
      ? new Plot(c, W, H, HERO_CAM.x0, HERO_CAM.x1, HERO_CAM.y0, HERO_CAM.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view })
      : new Plot(c, W, H, -6, 6, -5, 5, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    if (inTour) p.grid(14, 13);
    else p.grid(12, 10);
    p.axes({ label: true });
    if (inTour) {
      // Match-cut from s4 Beat 2: rotate diameter (7,1)-(-1,7) -> B(6,0)-C(0,8), sweep P CCW to dock at A(0,0)
      const rotP = tourReveal(api, 0.0, 0.22);
      const tailA = 1 - tourReveal(api, 0.0, 0.20);
      const pPop = tourReveal(api, 0.20, 0.34);
      const legP = tourReveal(api, 0.24, 0.36);
      const sweepP = tourReveal(api, 0.34, 0.88);
      const ang0 = Math.atan2(-3, 4);
      const ang1 = Math.atan2(A.y - O.y, A.x - O.x);
      const curAng = ang0 + (ang1 - ang0) * rotP;
      const d1 = { x: O.x + R * Math.cos(curAng), y: O.y + R * Math.sin(curAng) };
      const d2 = { x: O.x - R * Math.cos(curAng), y: O.y - R * Math.sin(curAng) };
      const thStart = -0.35;
      const thEnd = Math.atan2(-O.y, -O.x) + Math.PI * 2;
      const th = thStart + (thEnd - thStart) * sweepP;
      const nearEnd = Math.abs(Math.sin(th - curAng)) < 0.14;
      drawPx = O.x + R * Math.cos(th);
      drawPy = O.y + R * Math.sin(th);
      S5._lastKineticPose = { valid: true, mode: 'thales', P: { x: drawPx, y: drawPy } };

      // Smoothly cross-fade s4's cyan Hero Circle to gold Hero Circumcircle
      if (tailA > 0.02) {
        c.save();
        const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
        c.globalAlpha = Math.max(0, Math.min(1, prevA * tailA));
        const prevLine = M.lineGeneralFromSlopeIntercept(-0.75, 6.25);
        if (prevLine && prevLine.valid) {
          p.generalLine(prevLine.A, prevLine.B, prevLine.C, PAL.gold, { w: 2.5, glow: 8 });
        }
        p.arc(O.x, O.y, R, PAL.cyan, { w: 2.8, glow: 10, fill: themePick('rgba(130,196,255,.06)', 'rgba(29,78,216,.07)') });
        c.restore();
      }
      c.save();
      const prevA0 = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
      c.globalAlpha = Math.max(0, Math.min(1, prevA0 * Math.max(0.15, rotP)));
      p.arc(O.x, O.y, R, PAL.gold, { w: 2.8, glow: 12, fill: themePick('rgba(255,213,138,.07)', 'rgba(180,83,9,.09)') });
      c.restore();

      p.seg(d1.x, d1.y, d2.x, d2.y, PAL.gold, { w: 2.4, dash: rotP >= 0.9 ? [6, 5] : [], glow: rotP < 0.9 ? 8 : 0 });
      if (legP > 0.01 && !nearEnd) {
        p.progSeg(drawPx, drawPy, A.x, A.y, legP, PAL.green, { w: 2.5, glow: 8 });
        p.progSeg(drawPx, drawPy, B.x, B.y, legP, PAL.green, { w: 2.5, glow: 8 });
        if (legP >= 0.85) {
          p.rightAngle(drawPx, drawPy, { x: A.x - drawPx, y: A.y - drawPy }, { x: B.x - drawPx, y: B.y - drawPy }, PAL.green, 0.44);
        }
      }
      p.dot(O.x, O.y, PAL.gold, 4.8, { label: `O(${fmtN(O.x)},${fmtN(O.y)})`, dx: 12, dy: -12, align: 'left', size: 11, bold: true });
      const lblA = api.lang === 'en' ? 'B (excl.)' : 'B (除外)';
      const lblB = api.lang === 'en' ? 'C (excl.)' : 'C (除外)';
      if (rotP >= 0.80) {
        p.kineticDot(A.x, A.y, { hollow: true, r: 7.5, label: lblA, dx: 12, dy: 18, align: 'left' });
        p.kineticDot(B.x, B.y, { hollow: true, r: 7.5, label: lblB, dx: -12, dy: -8, align: 'right' });
      } else {
        p.dot(d1.x, d1.y, PAL.gold, 6.0);
        p.dot(d2.x, d2.y, PAL.gold, 6.0);
      }
      if (pPop > 0.02) {
        if (legP >= 0.85 && !nearEnd) {
          const docked = sweepP >= 0.92;
          p.spotlight(drawPx, drawPy, {
            color: PAL.green,
            intensity: docked ? 1 : 0.65,
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: docked ? (tourSpotBadge(api) || (api.lang === 'en' ? '∠BAC = 90° · 6–8–10!' : '∠BAC = 90° · 6–8–10！')) : '',
            dx: -18,
            dy: -36,
          });
        }
        p.popDot(drawPx, drawPy, pPop, nearEnd ? PAL.pink : PAL.green, 7.2, {
          label: sweepP >= 0.92 ? 'A(0, 0)' : 'P',
          dx: sweepP >= 0.92 ? -10 : 12,
          dy: sweepP >= 0.92 ? 18 : -12,
          align: sweepP >= 0.92 ? 'right' : 'left',
          bold: true,
          reducedMotion: api.reducedMotion,
        });
      }
      S5._lastPanelRect = panelR(c, W, 62, S5.getTelemetry({ ...st, px: drawPx, py: drawPy }, api.lang), { hidden: !api.showInfo, maxW: 270 });
      attachDrag(S5, [{ id: 'P', x: drawPx, y: drawPy, r: 24 }], p);
      return;
    }
    p.arc(O.x, O.y, R, PAL.gold, { w: 2.8, glow: 12, fill: themePick('rgba(255,213,138,.07)', 'rgba(180,83,9,.09)') });
    p.seg(A.x, A.y, B.x, B.y, themePick('rgba(246,231,204,.55)', 'rgba(38,28,18,.68)'), { w: 1.9, dash: [5, 4] });
    const dotP = (drawPx - A.x) * (drawPx - B.x) + (drawPy - A.y) * (drawPy - B.y);
    const isRight = Math.abs(dotP) < 0.35;
    p.seg(drawPx, drawPy, A.x, A.y, isRight ? PAL.green : PAL.blue, { w: 2.5, glow: 8 });
    p.seg(drawPx, drawPy, B.x, B.y, isRight ? PAL.green : PAL.blue, { w: 2.5, glow: 8 });
    if (isRight) p.rightAngle(drawPx, drawPy, { x: A.x - drawPx, y: A.y - drawPy }, { x: B.x - drawPx, y: B.y - drawPy }, PAL.green, 0.44);
    p.dot(O.x, O.y, PAL.gold, 4.4, { label: 'O', dx: 0, dy: 16, align: 'center', size: 11 });
    // Hollow pink circles marking excluded endpoints A, B
    p.kineticDot(A.x, A.y, { hollow: true, r: 7.5, label: api.lang === 'en' ? 'A (excl.)' : 'A (除外)', dx: -14, dy: 18, align: 'right' });
    p.kineticDot(B.x, B.y, { hollow: true, r: 7.5, label: api.lang === 'en' ? 'B (excl.)' : 'B (除外)', dx: 14, dy: 18, align: 'left' });
    p.kineticDot(drawPx, drawPy, { r: 7.5, label: 'P', dx: 12, dy: -12 });
    S5._lastPanelRect = panelR(c, W, 62, S5.getTelemetry({ ...st, px: drawPx, py: drawPy }, api.lang), { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S5, [
      { id: 'P', x: drawPx, y: drawPy, r: 24 },
      { id: 'TA', x: A.x, y: A.y, r: 24 },
      { id: 'TB', x: B.x, y: B.y, r: 24 },
    ], p);
  },
  drag(id, sx, sy, st) {
    const p = S5._p;
    if (!p) return;
    const wx = p.invX(sx);
    const wy = p.invY(sy);
    if (id === 'P') {
      st.kineticDemo = false;
      st.px = Math.max(-10, Math.min(10, Math.round(wx * 10) / 10));
      st.py = Math.max(-10, Math.min(10, Math.round(wy * 10) / 10));
    } else if (id === 'TA') {
      const nx = clampVal(roundHalf(wx), -6, 6);
      const ny = clampVal(roundHalf(wy), -6, 6);
      if (Math.hypot(nx - (st.locusBx ?? 3), ny - (st.locusBy ?? 0)) >= 2) {
        st.locusAx = nx;
        st.locusAy = ny;
      }
    } else if (id === 'TB') {
      const nx = clampVal(roundHalf(wx), -6, 6);
      const ny = clampVal(roundHalf(wy), -6, 6);
      if (Math.hypot(nx - (st.locusAx ?? -3), ny - (st.locusAy ?? 0)) >= 2) {
        st.locusBx = nx;
        st.locusBy = ny;
      }
    } else if (id === 'B') {
      st.rtB = Math.max(2, Math.min(16, Math.round(wx * 2) / 2));
    } else if (id === 'C') {
      st.rtC = Math.max(2, Math.min(16, Math.round(wy * 2) / 2));
    } else if (id === 'U') {
      st.kineticDemo = false;
      st.extUx = Math.max(-10, Math.min(18, Math.round(wx * 2) / 2));
      st.extUy = Math.max(-14, Math.min(12, Math.round(wy * 2) / 2));
    } else if (id === 'CA') {
      st.kineticDemo = false;
      st.chordAngA = Math.round(Math.atan2(wy - 4, wx - 3) * 10) / 10;
    } else if (id === 'CB') {
      st.kineticDemo = false;
      st.chordAngB = Math.round(Math.atan2(wy - 4, wx - 3) * 10) / 10;
    }
  },
};

/* ============================================================================
 * 6 (s6) | 四心 — Triangle Four Centres (O, I, G, H), Euler Line & Construction
 * ============================================================================ */
const S6_SCENARIOS = [
  {
    id: 'g6-right',
    pedagogy: 'P1',
    label: { zh: '直角 △ (6-8-10)', en: 'Right △ (6-8-10)' },
    vals: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, showO: true, showI: true, showG: true, showH: true, lineO: false, lineI: false, lineG: false, lineH: false, euler: 1, kineticDemo: false },
  },
  {
    id: 'g6-obtuse',
    pedagogy: 'P3',
    label: { zh: '鈍角 △ (O,H 出界)', en: 'Obtuse △ (O,H Out)' },
    vals: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, showO: true, showI: true, showG: true, showH: true, lineO: false, lineI: false, lineG: false, lineH: false, euler: 1, kineticDemo: false },
  },
  {
    id: 'g6-equil',
    pedagogy: 'P4',
    label: { zh: '等邊 △ (四心重合)', en: 'Equilateral (Same)' },
    vals: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 3, cy: 3 * Math.sqrt(3), showAll: true, showO: true, showI: true, showG: true, showH: true, lineO: false, lineI: false, lineG: false, lineH: false, euler: 1, kineticDemo: false },
  },
  {
    id: 'g6-construct',
    pedagogy: 'P2',
    label: { zh: '作圖步步睇', en: 'Step Construction' },
    vals: { phase: 'construct', ax: 0, ay: 0, bx: 6, by: 0, cx: 2, cy: 6.5, showAll: false, showO: true, showI: false, showG: false, showH: false, lineO: true, lineI: false, lineG: false, lineH: false, constrStep: 4, stepLocked: false, active: 'O', kineticDemo: false },
  },
];

const CENTRE_KEYS = ['O', 'I', 'G', 'H'];

const CENTRE_META = {
  O: { get color() { return PAL.gold; }, zh: '外心 O', en: 'Circumcentre O', shortZh: '外心', shortEn: 'Circ' },
  I: { get color() { return PAL.green; }, zh: '內心 I', en: 'Incentre I', shortZh: '內心', shortEn: 'In' },
  G: { get color() { return PAL.cyan; }, zh: '重心 G', en: 'Centroid G', shortZh: '重心', shortEn: 'Cent' },
  H: { get color() { return PAL.pink; }, zh: '垂心 H', en: 'Orthocentre H', shortZh: '垂心', shortEn: 'Orth' },
};

function getVisibleCentres(st) {
  if (!st) return [];
  const hasExplicit = CENTRE_KEYS.some((k) => typeof st[`show${k}`] === 'boolean');
  if (hasExplicit) return CENTRE_KEYS.filter((k) => Boolean(st[`show${k}`]));
  return st.showAll ? [...CENTRE_KEYS] : (CENTRE_KEYS.includes(st.active) ? [st.active] : []);
}

function setVisibleCentres(st, keys, focusKey) {
  const validSet = new Set((keys || []).filter((k) => CENTRE_KEYS.includes(k)));
  const next = CENTRE_KEYS.filter((k) => validSet.has(k));
  for (const k of CENTRE_KEYS) st[`show${k}`] = validSet.has(k);
  st.showAll = next.length === 4;
  st.active = next.includes(focusKey)
    ? focusKey
    : (next.includes(st.active) ? st.active : (next[0] || st.active || 'O'));
  return next;
}

function getVisibleLines(st) {
  if (!st) return [];
  const hasExplicit = CENTRE_KEYS.some((k) => typeof st[`line${k}`] === 'boolean');
  if (hasExplicit) return CENTRE_KEYS.filter((k) => Boolean(st[`line${k}`]));
  return st.phase === 'construct' ? getVisibleCentres(st) : [];
}

function setVisibleLines(st, keys) {
  const validSet = new Set((keys || []).filter((k) => CENTRE_KEYS.includes(k)));
  const next = CENTRE_KEYS.filter((k) => validSet.has(k));
  for (const k of CENTRE_KEYS) st[`line${k}`] = validSet.has(k);
  return next;
}

function drawCentreConstruction(p, c, A, B, C, t, geom, k, step, opts = {}) {
  if (!geom || !geom.valid || step < 2) return;
  const alpha = opts.alpha == null ? 1 : Math.max(0, Math.min(1, opts.alpha));
  const showSubLabels = Boolean(opts.showSubLabels);
  const inConstruct = Boolean(opts.inConstruct);
  const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
  c.save();
  c.globalAlpha = prevA * alpha;

  if (k === 'O') {
    const col = PAL.gold;
    const lineCol = alpha < 0.99 ? themePick('rgba(255,213,138,.48)', 'rgba(180,83,9,.44)') : themePick('rgba(255,213,138,.62)', 'rgba(180,83,9,.80)');
    geom.perpBisectors.forEach((pb, i) => {
      if (step < 2 + i) return;
      const mid = pb.M;
      p.seg(pb.segStart.x, pb.segStart.y, pb.segEnd.x, pb.segEnd.y, lineCol, { w: 1.6, dash: [5, 3] });
      p.tick(pb.P.x, pb.P.y, mid.x, mid.y, pb.ticks, col, { len: 8, w: 1.8 });
      p.tick(mid.x, mid.y, pb.Q.x, pb.Q.y, pb.ticks, col, { len: 8, w: 1.8 });
      p.rightAngle(mid.x, mid.y, pb.uSide, pb.uPerp, col, 0.34);
      p.dot(mid.x, mid.y, col, 3.6, showSubLabels ? { label: pb.label, dx: 7, dy: -9, align: 'left', size: 10.5, bold: true } : {});
    });
    if (step >= 6) {
      [A, B, C].forEach((V) => {
        p.seg(t.O.x, t.O.y, V.x, V.y, themePick('rgba(255,213,138,.64)', 'rgba(180,83,9,.80)'), { w: 1.5, dash: [3, 3] });
        if (showSubLabels) p.tick(t.O.x, t.O.y, V.x, V.y, 1, col, { len: 7, w: 1.6 });
      });
    }
    if (step >= 7) {
      p.arc(t.O.x, t.O.y, t.R, col, { w: 2.1, dash: [6, 5], glow: 8 });
    }
  } else if (k === 'I') {
    const col = PAL.green;
    const lineCol = alpha < 0.99 ? themePick('rgba(140,226,176,.48)', 'rgba(4,120,87,.65)') : themePick('rgba(140,226,176,.62)', 'rgba(4,120,87,.65)');
    geom.angleBisectors.forEach((ab, i) => {
      if (step < 2 + i) return;
      p.seg(ab.vertex.x, ab.vertex.y, ab.foot.x, ab.foot.y, lineCol, { w: 1.6, dash: [5, 3] });
      p.angleArc(ab.vertex.x, ab.vertex.y, ab.angU, ab.angI, ab.arcR, col, { w: 1.5, inset: 0.035, rings: ab.rings, ringGap: 3.2, tick: ab.tick });
      p.angleArc(ab.vertex.x, ab.vertex.y, ab.angI, ab.angW, ab.arcR, col, { w: 1.5, inset: 0.035, rings: ab.rings, ringGap: 3.2, tick: ab.tick });
    });
    if (step >= 6) {
      geom.incircleFeet.forEach((ft) => {
        if (!ft.foot || !ft.foot.valid) return;
        p.seg(t.I.x, t.I.y, ft.foot.x, ft.foot.y, themePick('rgba(140,226,176,.74)', 'rgba(4,120,87,.65)'), { w: 1.5, dash: [3, 3] });
        p.rightAngle(ft.foot.x, ft.foot.y, ft.uRad, ft.uSide, col, 0.30);
        p.dot(ft.foot.x, ft.foot.y, col, 3.4);
        if (showSubLabels) p.tick(t.I.x, t.I.y, ft.foot.x, ft.foot.y, 1, col, { len: 6.5, w: 1.5 });
      });
    }
    if (step >= 7) {
      p.arc(t.I.x, t.I.y, t.r, col, { w: 2.1, dash: [5, 4], glow: 8 });
    }
  } else if (k === 'G') {
    const col = PAL.cyan;
    const lineCol = alpha < 0.99 ? themePick('rgba(155,238,255,.48)', 'rgba(3,105,161,.68)') : themePick('rgba(155,238,255,.64)', 'rgba(3,105,161,.68)');
    geom.medians.forEach((md, i) => {
      if (step < 2 + i) return;
      p.seg(md.vertex.x, md.vertex.y, md.oppMid.x, md.oppMid.y, lineCol, { w: 1.65, dash: [5, 3] });
      p.tick(md.oppP.x, md.oppP.y, md.oppMid.x, md.oppMid.y, md.ticks, col, { len: 8, w: 1.8 });
      p.tick(md.oppMid.x, md.oppMid.y, md.oppQ.x, md.oppQ.y, md.ticks, col, { len: 8, w: 1.8 });
      p.dot(md.oppMid.x, md.oppMid.y, col, 3.6, showSubLabels ? { label: md.label, dx: 7, dy: -9, align: 'left', size: 10.5, bold: true } : {});
    });
    if (step >= 6) {
      const m0 = geom.medians[0].oppMid;
      p.seg(A.x, A.y, t.G.x, t.G.y, col, { w: 2.8, glow: 6 });
      p.seg(t.G.x, t.G.y, m0.x, m0.y, themePick('rgba(155,238,255,.78)', 'rgba(3,105,161,.68)'), { w: 1.8, dash: [3, 3] });
      if (showSubLabels) {
        p.label('2:1', (A.x + t.G.x) / 2, (A.y + t.G.y) / 2, { dx: -10, dy: -11, size: 10.5, color: col, align: 'center', pill: true });
      }
    }
  } else if (k === 'H') {
    const col = PAL.pink;
    const lineCol = alpha < 0.99 ? themePick('rgba(255,156,134,.48)', 'rgba(194,65,12,.68)') : themePick('rgba(255,156,134,.66)', 'rgba(194,65,12,.68)');
    geom.altitudes.forEach((al, i) => {
      if (step < 2 + i || !al.foot || !al.foot.valid) return;
      if (!al.foot.onSegment) {
        p.seg(al.nearVertex.x, al.nearVertex.y, al.foot.x, al.foot.y, themePick('rgba(255,156,134,.42)', 'rgba(194,65,12,.68)'), { w: 1.4, dash: [3, 4] });
      }
      p.seg(al.vertex.x, al.vertex.y, al.foot.x, al.foot.y, lineCol, { w: 1.65, dash: [5, 3] });
      if (step >= 5 && al.extHNeeded) {
        const dFoot = Math.hypot(t.H.x - al.foot.x, t.H.y - al.foot.y);
        const dVert = Math.hypot(t.H.x - al.vertex.x, t.H.y - al.vertex.y);
        const fromPt = dFoot <= dVert ? al.foot : al.vertex;
        p.seg(fromPt.x, fromPt.y, t.H.x, t.H.y, themePick('rgba(255,156,134,.5)', 'rgba(194,65,12,.68)'), { w: 1.4, dash: [3, 3] });
      }
      p.rightAngle(al.foot.x, al.foot.y, al.uAlt, al.uSide, col, 0.34);
      p.dot(al.foot.x, al.foot.y, col, 3.6, showSubLabels ? { label: al.label, dx: 7, dy: -9, align: 'left', size: 10.5, bold: true } : {});
    });
    if (step >= 6 && inConstruct && p.isInside(t.H.x, t.H.y, 12)) {
      p.arc(t.H.x, t.H.y, 11 / Math.max(1e-6, p.sx), col, { w: 1.5, dash: [3, 3], alpha: 0.72, glow: 0 });
    }
  }

  c.restore();
}

const S6 = {
  id: 's6',
  level: 'GEOM',
  chapter: { zh: '第 7 站', en: 'Station 7' },
  short: { zh: '四心', en: '4 Centres' },
  dockTitle: { zh: '四心', en: '4 Centres' },
  title: { zh: '四心終極整合：外心 O・內心 I・重心 G・垂心 H', en: 'Four Centres: Circumcentre O, Incentre I, Centroid G & Orthocentre H' },
  isGeometric: true,
  modes: [],
  scenarios: S6_SCENARIOS,
  presets: S6_SCENARIOS,
  init() {
    return {
      phase: 'free',
      ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8,
      active: 'O',
      showAll: true,
      showO: true,
      showI: true,
      showG: true,
      showH: true,
      lineO: false,
      lineI: false,
      lineG: false,
      lineH: false,
      euler: 1,
      constrStep: 4,
      stepLocked: false,
      kineticDemo: false,
      activePreset: 'g6-right',
      mood: 'idle',
    };
  },
  beats: [
    { say: { zh: '前面嘅中點、垂平線、角平分線同垂線，全部喺呢度合成 [[O・I・G・H 四心]]！', en: 'Midpoints, bisectors, and altitudes converge into [[O, I, G & H]]!' }, dur: 4, mood: 'idle' },
  ],
  ints: {},
  getContentBounds(st) {
    const A = { x: st.ax, y: st.ay };
    const B = { x: st.bx, y: st.by };
    const C = { x: st.cx, y: st.cy };
    const t = M.analyzeTriangleCentres(A, B, C);
    const xs = [st.ax, st.bx, st.cx];
    const ys = [st.ay, st.by, st.cy];
    if (t.valid) {
      const triSpan = Math.max(8, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      const maxReach = Math.max(24, triSpan * 2.2);
      const pushBounded = (pt) => {
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y) && Math.hypot(pt.x - t.G.x, pt.y - t.G.y) <= maxReach) {
          xs.push(pt.x);
          ys.push(pt.y);
        }
      };
      const visPts = getVisibleCentres(st);
      const visLines = getVisibleLines(st);
      if (visPts.includes('O') || visLines.includes('O')) {
        pushBounded(t.O);
      }
      if (visPts.includes('H') || visLines.includes('H')) {
        pushBounded(t.H);
        [M.footOfPerpendicular(A, B, C), M.footOfPerpendicular(B, A, C), M.footOfPerpendicular(C, A, B)].forEach((f) => {
          if (f && f.valid) pushBounded(f);
        });
      }
    }
    return { x0: Math.min(...xs) - 2, x1: Math.max(...xs) + 2, y0: Math.min(...ys) - 2, y1: Math.max(...ys) + 2 };
  },
  getTelemetry(st, lang) {
    const t = M.analyzeTriangleCentres({ x: st.ax, y: st.ay }, { x: st.bx, y: st.by }, { x: st.cx, y: st.cy });
    if (!t.valid) return [{ t: lang === 'en' ? 'Collinear vertices' : '三點共線', color: PAL.pink, bold: true }];
    const typeLbl = t.triangleType === 'obtuse'
      ? (lang === 'en' ? 'Obtuse △ · O & H outside!' : '鈍角 △ · O 與 H 出界！')
      : t.triangleType === 'right'
        ? (lang === 'en' ? 'Right △ · O on hyp., H at 90°' : '直角 △ · O 在斜邊中點')
        : (lang === 'en' ? 'Acute △ · All 4 inside' : '銳角 △ · 四心在形內');
    const visiblePts = getVisibleCentres(st);
    const visibleLines = getVisibleLines(st);
    if (visiblePts.length === 0 && visibleLines.length === 0) {
      return [
        { t: lang === 'en' ? 'All 4 centres hidden (pick Pts/Lines)' : '已隱藏四心（可選 點／線 顯示）', color: PAL.dim, bold: true },
        { t: typeLbl, color: t.triangleType === 'obtuse' ? PAL.pink : PAL.green },
        { t: lang === 'en' ? `Area △ABC = ${fmtN(t.area)}` : `△ABC 面積 = ${fmtN(t.area)}`, color: PAL.gold },
      ];
    }
    if (visiblePts.length === 0 && visibleLines.length > 0) {
      return [
        { t: lang === 'en' ? `Lines only: ${visibleLines.join('·')}` : `僅顯示對應線：${visibleLines.join('・')}`, color: CENTRE_META[visibleLines[0]].color, bold: true },
        { t: typeLbl, color: t.triangleType === 'obtuse' ? PAL.pink : PAL.green },
        { t: lang === 'en' ? 'Toggle Pts to reveal centres' : '點選「點」揭曉四心位置', color: PAL.gold },
      ];
    }
    const cKey = visiblePts.includes(st.active) ? st.active : visiblePts[0];
    const pt = t[cKey];
    const meta = CENTRE_META[cKey];
    const line1 = visiblePts.length === 2
      ? `${visiblePts[0]}(${fmtN(t[visiblePts[0]].x)}, ${fmtN(t[visiblePts[0]].y)}) · ${visiblePts[1]}(${fmtN(t[visiblePts[1]].x)}, ${fmtN(t[visiblePts[1]].y)})`
      : `${lang === 'en' ? meta.en : meta.zh} = (${fmtN(pt.x)}, ${fmtN(pt.y)})`;
    const CONSTRUCT_RULES = {
      O: { zh: 'O：三邊垂直平分線（⊥＋平分）', en: 'O: 3 perp. bisectors (⊥ & bisect)' },
      I: { zh: 'I：三角平分線（三半徑 r ⊥ 各邊）', en: 'I: 3 angle bisectors (3 r ⊥ sides)' },
      G: { zh: 'G：三中線（平分對邊・2:1）', en: 'G: 3 medians (bisect · 2:1)' },
      H: { zh: 'H：三條高（⊥ 對邊或延長線）', en: 'H: 3 altitudes (⊥ opposite sides)' },
    };
    const eulerShown = !t.isEquilateral && t.eulerLineValid && visiblePts.filter((k) => k !== 'I').length >= 2;
    let line3;
    let line3Color = PAL.gold;
    if (visibleLines.length === 0) {
      line3 = eulerShown
        ? (lang === 'en' ? 'Euler O–G–H · Points only' : '歐拉線 O–G–H · 僅顯示位置')
        : (lang === 'en' ? 'Points only (lines hidden)' : '僅顯示四心位置（無對應線）');
    } else if (st.phase === 'construct' && visibleLines.length === 1) {
      const lk = visibleLines[0];
      line3 = lang === 'en' ? CONSTRUCT_RULES[lk].en : CONSTRUCT_RULES[lk].zh;
      line3Color = CENTRE_META[lk].color;
    } else if (visiblePts.length <= 3) {
      line3 = lang === 'en'
        ? `Shown: ${visiblePts.join('·')}${eulerShown ? ' (Euler 1:2)' : ''}`
        : `顯示：${visiblePts.join('・')}${eulerShown ? '（歐拉線 1:2）' : ''}`;
    } else {
      line3 = (!t.isEquilateral && t.eulerLineValid)
        ? (lang === 'en' ? 'Euler line: O–G–H (1:2)' : '歐拉線：O–G–H（1:2）')
        : (lang === 'en' ? 'Equilateral: O = I = G = H' : '等邊：四心重合（歐拉線不唯一）');
    }
    return [
      { t: line1, color: meta.color, bold: true },
      { t: typeLbl, color: t.triangleType === 'obtuse' ? PAL.pink : PAL.green },
      { t: line3, color: line3Color },
    ];
  },
  getOptions(st, lang, api) {
    return [
      {
        id: 'opt-euler',
        label: lang === 'en' ? 'Euler line (O–G–H)' : '顯示歐拉線 (O–G–H)',
        checked: Boolean(st.euler),
        onToggle: () => { st.euler = st.euler ? 0 : 1; api.refresh(); },
      },
      {
        id: 'opt-all-centres',
        label: lang === 'en' ? 'Show all 4 centres' : '同時顯示四心',
        checked: getVisibleCentres(st).length === 4,
        onToggle: () => {
          const vis = getVisibleCentres(st);
          if (vis.length === 4) {
            setVisibleCentres(st, [], st.active);
            setVisibleLines(st, []);
          } else {
            const hadLines = getVisibleLines(st).length > 0;
            setVisibleCentres(st, CENTRE_KEYS, st.active);
            if (hadLines) setVisibleLines(st, CENTRE_KEYS);
          }
          api.refresh();
        },
      },
      {
        id: 'opt-all-lines',
        label: lang === 'en' ? 'Show all 4 construction lines' : '顯示全部四心對應線',
        checked: getVisibleLines(st).length === 4,
        onToggle: () => {
          setVisibleLines(st, getVisibleLines(st).length === 4 ? [] : CENTRE_KEYS);
          api.refresh();
        },
      },
    ];
  },
  buildLabControls(api) {
    const st = api.st;
    const lang = api.lang;
    const visiblePts = getVisibleCentres(st);
    const visibleLines = getVisibleLines(st);
    const activeKey = visiblePts.includes(st.active)
      ? st.active
      : (visibleLines.includes(st.active) ? st.active : (visiblePts[0] || visibleLines[0] || null));
    const inConstruct = st.phase === 'construct';

    const ptBtns = CENTRE_KEYS.map((k) => {
      const m = CENTRE_META[k];
      const isOn = visiblePts.includes(k);
      const isPrimary = isOn && activeKey === k && visiblePts.length > 1;
      return el('button', {
        type: 'button',
        cls: `seg centre-btn centre-${k}` + (isOn ? ' on' : '') + (isPrimary ? ' primary' : ''),
        'data-centre': k,
        'aria-pressed': isOn ? 'true' : 'false',
        'aria-label': lang === 'en' ? m.en : m.zh,
        onclick: () => {
          const curPts = getVisibleCentres(st);
          const curLines = getVisibleLines(st);
          if (curPts.includes(k)) {
            const nextPts = curPts.filter((x) => x !== k);
            setVisibleCentres(st, nextPts, st.active === k ? (nextPts[0] || st.active) : st.active);
            st[`line${k}`] = false;
          } else {
            setVisibleCentres(st, [...curPts, k], k);
            if (curLines.length > 0) st[`line${k}`] = true;
          }
          api.explore();
          api.refresh();
        },
      },
      el('span', { cls: 'c-dot', 'aria-hidden': 'true' }),
      el('span', { cls: 'c-code', text: k }),
      inConstruct ? el('span', { cls: 'c-name', text: lang === 'en' ? m.shortEn : m.shortZh }) : null,
      );
    });
    const allPtsOn = visiblePts.length === 4;
    const allPtsBtn = el('button', {
      type: 'button',
      cls: 'seg centre-btn centre-all' + (allPtsOn ? ' on' : ''),
      'data-centre': 'ALL',
      'aria-pressed': allPtsOn ? 'true' : 'false',
      'aria-label': lang === 'en' ? 'Toggle all four centres' : '切換顯示全部四心',
      text: lang === 'en' ? 'All' : '全',
      onclick: () => {
        const curPts = getVisibleCentres(st);
        const curLines = getVisibleLines(st);
        if (curPts.length === 4) {
          setVisibleCentres(st, [], st.active);
          setVisibleLines(st, []);
        } else {
          setVisibleCentres(st, CENTRE_KEYS, st.active);
          if (curLines.length > 0) setVisibleLines(st, CENTRE_KEYS);
        }
        api.explore();
        api.refresh();
      },
    });
    const ptsGroup = el('div', {
      cls: 'seg-group centre-seg-group',
      role: 'group',
      'aria-label': lang === 'en' ? 'Triangle centre points' : '顯示四心位置',
    }, [el('span', { cls: 'centre-grp-lbl', text: lang === 'en' ? 'Pts' : '點' }), ...ptBtns, allPtsBtn]);

    const lineBtns = CENTRE_KEYS.map((k) => {
      const m = CENTRE_META[k];
      const isOn = visibleLines.includes(k);
      return el('button', {
        type: 'button',
        cls: `seg centre-btn centre-${k}` + (isOn ? ' on' : ''),
        'data-centre-line': k,
        'aria-pressed': isOn ? 'true' : 'false',
        'aria-label': lang === 'en' ? `${m.en} lines` : `${m.zh} 對應線`,
        onclick: () => {
          const curLines = getVisibleLines(st);
          const curPts = getVisibleCentres(st);
          if (curLines.includes(k)) {
            setVisibleLines(st, curLines.filter((x) => x !== k));
          } else {
            setVisibleLines(st, [...curLines, k]);
            if (curPts.length === 0 || curPts.includes(k)) st.active = k;
          }
          api.explore();
          api.refresh();
        },
      },
      el('span', { cls: 'c-line', 'aria-hidden': 'true' }),
      el('span', { cls: 'c-code', text: k }),
      );
    });
    const allLinesOn = visibleLines.length === 4;
    const allLinesBtn = el('button', {
      type: 'button',
      cls: 'seg centre-btn centre-all' + (allLinesOn ? ' on' : ''),
      'data-centre-line': 'ALL',
      'aria-pressed': allLinesOn ? 'true' : 'false',
      'aria-label': lang === 'en' ? 'Toggle all construction lines' : '切換顯示全部對應線',
      text: lang === 'en' ? 'All' : '全',
      onclick: () => {
        const curLines = getVisibleLines(st);
        setVisibleLines(st, curLines.length === 4 ? [] : CENTRE_KEYS);
        api.explore();
        api.refresh();
      },
    });
    const linesGroup = el('div', {
      cls: 'seg-group centre-seg-group',
      role: 'group',
      'aria-label': lang === 'en' ? 'Construction lines' : '對應作圖線顯示',
    }, [el('span', { cls: 'centre-grp-lbl', text: lang === 'en' ? 'Lines' : '線' }), ...lineBtns, allLinesBtn]);

    const cSeg = el('div', { cls: 'centre-dual-wrap' }, ptsGroup, linesGroup);

    if (inConstruct) {
      const getSteps = (k) => (S8_CONSTRUCT_STEPS[k] && (S8_CONSTRUCT_STEPS[k][lang] || S8_CONSTRUCT_STEPS[k].zh)) || [];
      const curStep = Math.max(1, Math.min(7, Math.round(st.constrStep || 1)));
      const caption = el('div', { cls: 'mini construct-caption' });
      const syncCaption = (stepVal) => {
        const curPts = getVisibleCentres(st);
        const curLines = getVisibleLines(st);
        const activeList = curLines.length ? curLines : curPts;
        if (activeList.length === 0) {
          caption.textContent = lang === 'en'
            ? 'No centre selected — toggle Pts or Lines above'
            : '未選擇四心 — 請點選上方「點」或「線」按鈕顯示';
          caption.style.borderLeftColor = themePick('rgba(255,210,150,.35)', 'rgba(146,108,58,.44)');
          S6._stepsArr = [];
          return;
        }
        const ak = activeList.includes(st.active) ? st.active : activeList[0];
        const arr = getSteps(ak);
        const idx = Math.max(1, Math.min(arr.length || 7, Math.round(stepVal || 1)));
        const prefix = activeList.length > 1
          ? `[${activeList.join('・')}] `
          : (curLines.length === 0 ? (lang === 'en' ? '(Points only) ' : '(僅顯示位置) ') : '');
        caption.textContent = prefix + (arr[idx - 1] || '');
        caption.style.borderLeftColor = CENTRE_META[ak].color;
        S6._stepsArr = arr;
      };
      const sStep = sliderCtrl({
        key: 'constrStep',
        label: lang === 'en' ? 'Step' : '作圖步驟',
        min: 1, max: 7, step: 1, value: curStep,
        fmt: (v) => `${Math.round(v)}/7`,
        onInput: (v) => {
          const next = Math.round(v);
          st.constrStep = next;
          st.stepLocked = true;
          syncCaption(next);
          api.explore();
        },
      });
      S6._stepSlider = sStep;
      S6._stepLbl = caption;
      S6._syncStepCaption = syncCaption;
      syncCaption(curStep);
      return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, cSeg, sStep.wrap), caption);
    }
    S6._stepSlider = null;
    S6._stepLbl = null;
    S6._stepsArr = null;
    S6._syncStepCaption = null;
    const sAx = sliderCtrl({ key: 'ax', label: 'A.x', min: -4, max: 8, step: 0.5, value: st.ax ?? 0, hardMin: -8, hardMax: 12, onInput: (v) => { st.ax = v; api.explore(); } });
    const sAy = sliderCtrl({ key: 'ay', label: 'A.y', min: -4, max: 8, step: 0.5, value: st.ay ?? 0, hardMin: -6, hardMax: 12, onInput: (v) => { st.ay = v; api.explore(); } });
    const sBx = sliderCtrl({ key: 'bx', label: 'B.x', min: -4, max: 12, step: 0.5, value: st.bx, hardMin: -8, hardMax: 16, onInput: (v) => { st.bx = v; api.explore(); } });
    const sBy = sliderCtrl({ key: 'by', label: 'B.y', min: -6, max: 6, step: 0.5, value: st.by ?? 0, hardMin: -6, hardMax: 12, onInput: (v) => { st.by = v; api.explore(); } });
    const sCx = sliderCtrl({ key: 'cx', label: 'C.x', min: -4, max: 10, step: 0.5, value: st.cx, hardMin: -8, hardMax: 16, onInput: (v) => { st.cx = v; api.explore(); } });
    const sCy = sliderCtrl({ key: 'cy', label: 'C.y', min: 1, max: 10, step: 0.5, value: st.cy, hardMin: -8, hardMax: 16, onInput: (v) => { st.cy = v; api.explore(); } });
    return el('div', { cls: 'ctrl-stack' }, el('div', { cls: 'row' }, cSeg, sAx.wrap, sAy.wrap, sBx.wrap, sBy.wrap, sCx.wrap, sCy.wrap));
  },
  draw(c, W, H, st, api) {
    bg(c, W, H);
    S6._st = st;
    const inTour = Boolean(api && api.tourMode);
    const cueIdx = api && Number.isFinite(api.tourCueIdx) ? api.tourCueIdx : 0;
    const A = { x: st.ax, y: st.ay };
    const B = { x: st.bx, y: st.by };
    const C = { x: st.cx, y: st.cy };
    const geom = M.analyzeTriangleConstructions(A, B, C);
    const t = geom.valid ? geom.t : M.analyzeTriangleCentres(A, B, C);
    const s6Cam = inTour
      ? (cueIdx >= 2
        ? lerpCam(HERO_CAM, OBTUSE_CAM, tourReveal(api, 0.0, 0.16))
        : HERO_CAM)
      : null;
    const p = s6Cam
      ? new Plot(c, W, H, s6Cam.x0, s6Cam.x1, s6Cam.y0, s6Cam.y1, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view })
      : new Plot(c, W, H, -5, 10, -6.5, 10.5, { square: true, reserveRight: api.showInfo ? 260 : 0, view: api.view });
    if (inTour) {
      if (cueIdx >= 2) p.grid(15, 16);
      else p.grid(14, 13);
    } else {
      p.grid(16, 16);
    }
    p.axes({ label: true });

    // Ghost trail from C0(0,8) to moving C during obtuse breakout morph (Cue 2)
    if (inTour && cueIdx === 2 && Math.hypot(C.x, C.y - 8) > 0.15) {
      p.seg(0, 8, C.x, C.y, themePick('rgba(255,156,134,.45)', 'rgba(194,65,12,.68)'), { w: 1.8, dash: [5, 4] });
      p.dot(0, 8, themePick('rgba(130,196,255,.5)', 'rgba(29,78,216,.62)'), 4.5, { label: 'C₀(0,8)', dx: 8, dy: -10, align: 'left', size: 10.5, bold: false });
    }

    // Triangle outline
    p.seg(A.x, A.y, B.x, B.y, PAL.cyan, { w: 2.5 });
    p.seg(B.x, B.y, C.x, C.y, PAL.cyan, { w: 2.5 });
    p.seg(C.x, C.y, A.x, A.y, PAL.cyan, { w: 2.5 });
    const drawVertices = () => {
      p.dot(A.x, A.y, PAL.blue, 6.8, { label: `A(${fmtN(A.x)},${fmtN(A.y)})`, dx: -10, dy: 16, align: 'right', size: 11.5, bold: true });
      p.dot(B.x, B.y, PAL.blue, 6.8, { label: `B(${fmtN(B.x)},${fmtN(B.y)})`, dx: 8, dy: 16, align: 'left', size: 11.5, bold: true });
      p.dot(C.x, C.y, PAL.blue, 6.8, { label: `C(${fmtN(C.x)},${fmtN(C.y)})`, dx: 8, dy: -10, align: 'left', size: 11.5, bold: true });
    };

    if (t.valid) {
      const rawP = Number.isFinite(api && api.tourCueProgress) ? api.tourCueProgress : 1;
      if (inTour && cueIdx === 0) {
        // Beat 0: Match-cut from s5 Beat 2 — O, I, circumcircle & incircle ALREADY present at t=0!
        const carryFade = 1 - tourReveal(api, 0.02, 0.24);
        p.arc(t.O.x, t.O.y, t.R, PAL.gold, { w: 2.2, dash: [6, 5], alpha: 0.28 + 0.55 * carryFade, glow: 0 });
        p.arc(t.I.x, t.I.y, t.r, PAL.green, { w: 2.2, dash: carryFade > 0.3 ? [] : [5, 4], alpha: 0.28 + 0.72 * carryFade, glow: carryFade > 0.3 ? 10 : 0 });
        if (carryFade > 0.02) {
          const rt = M.analyzeRightTriangleCircles(B.x, C.y);
          if (rt && rt.valid) {
            c.save();
            const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
            c.globalAlpha = Math.max(0, Math.min(1, prevA * carryFade));
            [
              [rt.incircle.T_AB, { x: 1, y: 0 }],
              [rt.incircle.T_AC, { x: 0, y: 1 }],
              [rt.incircle.T_BC, { x: C.x - B.x, y: C.y - B.y }],
            ].forEach(([ft, dir]) => {
              p.seg(t.I.x, t.I.y, ft.x, ft.y, PAL.green, { w: 1.9, dash: [3, 3] });
              p.rightAngle(ft.x, ft.y, { x: t.I.x - ft.x, y: t.I.y - ft.y }, dir, PAL.green, 0.34);
              p.dot(ft.x, ft.y, PAL.green, 3.8);
            });
            c.restore();
          }
        }

        const steps = [
          {
            k: 'O', alwaysDot: true, l0: 0.06, l1: 0.18, d0: 0.0, d1: 0.0, s0: 0.06, s1: 0.22,
            segs: geom.perpBisectors.map((pb) => [pb.M, pb.segEnd]),
            marks: () => geom.perpBisectors.forEach((pb) => {
              const mid = pb.M;
              p.rightAngle(mid.x, mid.y, pb.uSide, pb.uPerp, PAL.gold, 0.30);
              p.tick(pb.P.x, pb.P.y, mid.x, mid.y, pb.ticks, PAL.gold, { len: 7, w: 1.5 });
              p.tick(mid.x, mid.y, pb.Q.x, pb.Q.y, pb.ticks, PAL.gold, { len: 7, w: 1.5 });
            }),
            col: PAL.gold, dx: 16, dy: -16,
          },
          {
            k: 'I', alwaysDot: true, l0: 0.22, l1: 0.34, d0: 0.0, d1: 0.0, s0: 0.22, s1: 0.38,
            segs: geom.angleBisectors.map((ab) => [ab.vertex, ab.foot]),
            marks: () => geom.angleBisectors.forEach((ab) => {
              p.angleArc(ab.vertex.x, ab.vertex.y, ab.angU, ab.angI, ab.arcR, PAL.green, { w: 1.3, inset: 0.035, rings: ab.rings, ringGap: 3.0, tick: ab.tick });
              p.angleArc(ab.vertex.x, ab.vertex.y, ab.angI, ab.angW, ab.arcR, PAL.green, { w: 1.3, inset: 0.035, rings: ab.rings, ringGap: 3.0, tick: ab.tick });
            }),
            col: PAL.green, dx: -16, dy: 16,
          },
          {
            k: 'G', alwaysDot: false, l0: 0.38, l1: 0.56, d0: 0.54, d1: 0.66, s0: 0.52, s1: 0.66,
            segs: geom.medians.map((md) => [md.vertex, md.oppMid]),
            marks: () => geom.medians.forEach((md) => {
              p.tick(md.oppP.x, md.oppP.y, md.oppMid.x, md.oppMid.y, md.ticks, PAL.cyan, { len: 7, w: 1.5 });
              p.tick(md.oppMid.x, md.oppMid.y, md.oppQ.x, md.oppQ.y, md.ticks, PAL.cyan, { len: 7, w: 1.5 });
            }),
            col: PAL.cyan, dx: 16, dy: 16,
          },
          {
            k: 'H', alwaysDot: false, l0: 0.66, l1: 0.84, d0: 0.82, d1: 0.94, s0: 0.80, s1: 0.94,
            segs: geom.altitudes.filter((al) => al.foot && al.foot.valid).map((al) => [al.vertex, al.foot]),
            marks: () => geom.altitudes.forEach((al) => {
              if (!al.foot || !al.foot.valid) return;
              p.rightAngle(al.foot.x, al.foot.y, al.uAlt, al.uSide, PAL.pink, 0.30);
            }),
            col: PAL.pink, dx: 16, dy: -16,
          },
        ];
        steps.forEach((sp) => {
          const lineP = tourReveal(api, sp.l0, sp.l1);
          const isSpot = !api.reducedMotion && rawP >= sp.s0 && rawP < sp.s1;
          if (lineP > 0.01) {
            c.save();
            const prevA = typeof c.globalAlpha === 'number' ? c.globalAlpha : 1;
            c.globalAlpha = Math.max(0, Math.min(1, prevA * (isSpot || rawP < sp.l1 + 0.04 ? 0.9 : 0.42)));
            sp.segs.forEach(([u, v]) => {
              p.progSeg(u.x, u.y, v.x, v.y, lineP, sp.col, { w: isSpot ? 2.1 : 1.5, dash: [4, 3], tip: isSpot && lineP < 0.98 });
            });
            if (lineP > 0.65 && sp.marks) sp.marks();
            c.restore();
          }
        });
        drawVertices();
        steps.forEach((sp) => {
          const dotP = sp.alwaysDot ? 1 : tourReveal(api, sp.d0, sp.d1);
          const isSpot = !api.reducedMotion && rawP >= sp.s0 && rawP < sp.s1;
          if (dotP > 0.02) {
            const pt = t[sp.k];
            const m = CENTRE_META[sp.k];
            if (sp.alwaysDot) {
              p.dot(pt.x, pt.y, m.color, isSpot ? 7.2 : 5.8, {
                label: sp.k,
                dx: sp.dx,
                dy: sp.dy,
                align: 'center',
                size: isSpot ? 13 : 11.5,
                bold: true,
              });
            } else {
              p.popDot(pt.x, pt.y, dotP, m.color, isSpot ? 7.2 : 5.6, {
                label: sp.k,
                dx: sp.dx,
                dy: sp.dy,
                align: 'center',
                size: isSpot ? 13 : 11,
                bold: true,
                reducedMotion: api.reducedMotion,
              });
            }
            if (isSpot) {
              p.spotlight(pt.x, pt.y, {
                color: m.color,
                intensity: 1,
                clock: api.clock,
                reducedMotion: api.reducedMotion,
                badge: api.lang === 'en' ? m.en : m.zh,
                dx: 0,
                dy: -28,
              });
            }
          }
        });
      } else if (inTour && cueIdx === 1) {
        // Beat 1: all 4 centres steady -> golden stroke draws Euler line H—G—O (2:1)
        p.arc(t.O.x, t.O.y, t.R, PAL.gold, { w: 1.8, dash: [6, 5], alpha: 0.25, glow: 0 });
        if (st.euler && !t.isEquilateral && t.eulerLineValid) {
          const eProg = tourReveal(api, 0.10, 0.65);
          if (eProg > 0.01 && eProg < 0.96) {
            p.progSeg(t.H.x, t.H.y, t.O.x, t.O.y, eProg, PAL.gold, { w: 2.8, glow: 12, tip: true });
          } else if (eProg >= 0.96) {
            p.seg(t.H.x, t.H.y, t.O.x, t.O.y, PAL.gold, { w: 2.8, glow: 10 });
            const lE = M.lineGeneralFromPoints(t.O, t.H);
            if (lE.valid) {
              p.generalLine(lE.A, lE.B, lE.C, themePick('rgba(255,213,138,.82)', 'rgba(180,83,9,.80)'), { w: 2.2, dash: [7, 5], glow: 8 });
            }
          }
        }
        drawVertices();
        CENTRE_KEYS.forEach((k) => {
          const pt = t[k];
          const m = CENTRE_META[k];
          const isAct = k === 'G' || k === 'O' || k === 'H';
          p.dot(pt.x, pt.y, m.color, isAct ? 6.6 : 5.4, {
            label: k,
            dx: k === 'I' ? -16 : 16,
            dy: (k === 'O' || k === 'H') ? -16 : 16,
            align: 'center',
            size: isAct ? 12.5 : 11,
            bold: true,
          });
        });
        const spG = tourReveal(api, 0.45, 0.72);
        if (spG > 0.02) {
          p.spotlight(t.G.x, t.G.y, {
            color: PAL.gold,
            intensity: spG,
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: tourSpotBadge(api) || (api.lang === 'en' ? 'Euler Line H—G—O (2:1)' : '歐拉線 H—G—O (2:1)'),
            dx: 24,
            dy: -32,
          });
        }
      } else if (inTour && cueIdx === 2) {
        // Beat 2: preview drag arrow -> obtuse breakout morph -> dual breakout spotlights
        p.arc(t.O.x, t.O.y, t.R, PAL.gold, { w: 1.8, dash: [6, 5], alpha: 0.28, glow: 0 });
        if (st.euler && !t.isEquilateral && t.eulerLineValid) {
          const lE = M.lineGeneralFromPoints(t.O, t.H);
          if (lE.valid) {
            p.generalLine(lE.A, lE.B, lE.C, themePick('rgba(255,213,138,.82)', 'rgba(180,83,9,.80)'), { w: 2.2, dash: [7, 5], glow: 6 });
          }
        }
        const arrowP = tourReveal(api, 0.0, 0.13);
        if (arrowP > 0.02) {
          p.motionArrow(0, 8, -2.5, 5, arrowP, PAL.pink, {
            label: 'C → (−2.5, 5)',
            dx: -22,
            dy: -16,
            reducedMotion: api.reducedMotion,
          });
        }
        drawVertices();
        CENTRE_KEYS.forEach((k) => {
          const pt = t[k];
          const m = CENTRE_META[k];
          const isOut = t.triangleType === 'obtuse' && (k === 'O' || k === 'H');
          p.dot(pt.x, pt.y, m.color, isOut ? 7.2 : 5.6, {
            label: k,
            dx: k === 'I' ? -16 : 16,
            dy: (k === 'O' || k === 'H') ? -16 : 16,
            align: 'center',
            size: isOut ? 13 : 11,
            bold: true,
          });
        });
        if (t.triangleType === 'obtuse') {
          const spOut = tourReveal(api, 0.18, 0.38);
          p.spotlight(t.O.x, t.O.y, {
            color: PAL.gold,
            intensity: spOut * 0.9,
            clock: api.clock,
            reducedMotion: api.reducedMotion,
          });
          p.spotlight(t.H.x, t.H.y, {
            color: PAL.pink,
            intensity: spOut,
            clock: api.clock,
            reducedMotion: api.reducedMotion,
            badge: tourSpotBadge(api) || (api.lang === 'en' ? 'O & H Fly Outside!' : 'O、H 飛出界外！'),
            dx: 56,
            dy: -34,
          });
        }
      } else {
        const visiblePts = getVisibleCentres(st);
        const visibleLines = getVisibleLines(st);
        const act = visiblePts.includes(st.active)
          ? st.active
          : (visibleLines.includes(st.active) ? st.active : (visiblePts[0] || visibleLines[0] || null));
        const inConstruct = st.phase === 'construct';
        const step = inConstruct ? Math.max(1, Math.min(7, Math.round(st.constrStep || 4))) : 7;

        if (visibleLines.length > 0) {
          const lineOrder = [...visibleLines.filter((k) => k !== act), ...(visibleLines.includes(act) ? [act] : [])];
          const baseAlpha = visibleLines.length === 1 ? 1.0 : (visibleLines.length === 2 ? 0.84 : 0.72);
          lineOrder.forEach((k) => {
            drawCentreConstruction(p, c, A, B, C, t, geom, k, step, {
              alpha: k === act ? (visibleLines.length >= 3 ? 0.94 : 1.0) : baseAlpha,
              showSubLabels: visibleLines.length === 1,
              inConstruct,
            });
          });
        }

        const eulerPtCount = visiblePts.filter((k) => k === 'O' || k === 'G' || k === 'H').length;
        const showEuler = st.euler && !t.isEquilateral && t.eulerLineValid && (
          (!inConstruct && eulerPtCount >= 2) ||
          (inConstruct && step >= 7 && (eulerPtCount >= 2 || (visiblePts.includes('H') && visibleLines.includes('H'))))
        );
        if (showEuler) {
          const lE = M.lineGeneralFromPoints(t.O, t.H);
          if (lE.valid) {
            p.generalLine(lE.A, lE.B, lE.C, themePick('rgba(255,213,138,.78)', 'rgba(180,83,9,.80)'), { w: 2.2, dash: [7, 5], glow: 6 });
          }
        }

        drawVertices();
        if (visiblePts.length > 0) {
          const dotOrder = [...visiblePts.filter((k) => k !== act), ...(visiblePts.includes(act) ? [act] : [])];
          dotOrder.forEach((k) => {
            if (inConstruct && visibleLines.includes(k) && step < 5) return;
            const pt = t[k];
            const m = CENTRE_META[k];
            const isAct = k === act;
            p.dot(pt.x, pt.y, m.color, isAct ? 7.2 : 5.8, {
              label: k,
              dx: k === 'I' ? -16 : 16,
              dy: (k === 'O' || k === 'H') ? -16 : 16,
              align: 'center',
              size: isAct ? 13 : 11.5,
              bold: true,
            });
          });
        }
      }
    } else {
      drawVertices();
    }

    S6._lastPanelRect = panelR(c, W, 62, S6.getTelemetry(st, api.lang), { hidden: !api.showInfo, maxW: 270 });
    attachDrag(S6, [
      { id: 'A', x: A.x, y: A.y, r: 24 },
      { id: 'B', x: B.x, y: B.y, r: 24 },
      { id: 'C', x: C.x, y: C.y, r: 24 },
    ], p);
  },
  drag(id, sx, sy, st) {
    const p = S6._p;
    if (!p) return;
    const wx = roundHalf(p.invX(sx));
    const wy = roundHalf(p.invY(sy));
    const ax = st.ax ?? 0;
    const ay = st.ay ?? 0;
    const bx = st.bx ?? 6;
    const by = st.by ?? 0;
    const cx = st.cx ?? 0;
    const cy = st.cy ?? 8;
    const nonDeg = (x1, y1, x2, y2, x3, y3) => Math.abs((x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1)) >= 1.0;
    if (id === 'A') {
      const nx = clampVal(wx, -8, 12);
      const ny = clampVal(wy, -6, 12);
      if (nonDeg(nx, ny, bx, by, cx, cy)) {
        st.ax = nx;
        st.ay = ny;
      }
    } else if (id === 'B') {
      const nx = clampVal(wx, -8, 16);
      const ny = clampVal(wy, -6, 12);
      if (nonDeg(ax, ay, nx, ny, cx, cy)) {
        st.bx = nx;
        st.by = ny;
      }
    } else if (id === 'C') {
      const nx = clampVal(wx, -8, 16);
      const ny = clampVal(wy, -6, 16);
      if (nonDeg(ax, ay, bx, by, nx, ny)) {
        st.cx = nx;
        st.cy = ny;
      }
    }
  },
};

const _SCENES_RAW = [S0, S1, S2, S3, S4, S5, S6];
for (const sc of _SCENES_RAW) {
  if (typeof sc.render !== 'function' && typeof sc.draw === 'function') {
    sc.render = function render(ctx, W, H, st, clock, lang, opts = {}) {
      return sc.draw(ctx, W, H, st, { ...opts, clock, lang });
    };
  }
  if (typeof sc.hit !== 'function') {
    sc.hit = function hit(px, py) {
      const list = Array.isArray(sc._handles) ? sc._handles : [];
      let best = null;
      let bestD = Infinity;
      for (const h of list) {
        if (!h || !Number.isFinite(h.x) || !Number.isFinite(h.y)) continue;
        const r = Math.max(24, Number(h.r) || 26);
        const d = Math.hypot(px - h.x, py - h.y);
        if (d <= r && d < bestD) {
          best = h;
          bestD = d;
        }
      }
      return best;
    };
  }
  if (typeof sc.drag === 'function') {
    const _rawDrag = sc.drag.bind(sc);
    sc.drag = function drag(id, sx, sy, st) {
      return _rawDrag(id, sx, sy, st || sc._st);
    };
  }
}

export const SCENES = _SCENES_RAW;
