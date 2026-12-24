// Node runtime fuzz & dynamic-bounds regression test across all 7 V5.2 UniplusMathsmap scenes + Tour Storyboard.
import { SCENES } from '../src/scenes.js';
import { getTourTimeline } from '../src/tourTimeline.js';

function mkCtx() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return new Proxy({}, {
    get(_t, prop) {
      if (prop === 'measureText') return (s) => ({ width: String(s || '').length * 7 });
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
      return noop;
    },
    set() { return true; },
  });
}

function mkClassList() {
  const s = new Set();
  return {
    add(...xs) { xs.forEach((x) => s.add(x)); },
    remove(...xs) { xs.forEach((x) => s.delete(x)); },
    toggle(x, force) {
      if (force === undefined) {
        if (s.has(x)) { s.delete(x); return false; }
        s.add(x); return true;
      }
      if (force) s.add(x); else s.delete(x);
      return Boolean(force);
    },
    contains(x) { return s.has(x); },
  };
}

function mkEl(tag) {
  const attrs = {};
  const listeners = {};
  const style = {
    _props: {},
    setProperty(k, v) { this._props[k] = String(v); },
    getPropertyValue(k) { return this._props[k] || ''; },
  };
  return {
    tagName: String(tag).toUpperCase(),
    nodeType: 1,
    isConnected: true,
    children: [],
    className: '',
    textContent: '',
    value: '',
    min: '',
    max: '',
    step: '',
    style,
    dataset: {},
    getContext: () => mkCtx(),
    setAttribute(k, v) { attrs[k] = String(v); this[k] = String(v); },
    getAttribute(k) { return attrs[k]; },
    append(...kids) {
      for (const k of kids) {
        if (k == null) continue;
        if (Array.isArray(k)) this.children.push(...k);
        else this.children.push(k);
      }
    },
    addEventListener(ev, fn) { (listeners[ev] ||= []).push(fn); },
    dispatch(ev) { (listeners[ev] || []).forEach((fn) => fn()); },
    classList: mkClassList(),
    querySelectorAll() { return []; },
  };
}

globalThis.document = {
  createElement: mkEl,
  createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
};
globalThis.window = {
  innerWidth: 1440,
  innerHeight: 900,
  matchMedia: () => ({ matches: false }),
};

function collectRanges(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.tagName === 'INPUT' && node.type === 'range') out.push(node);
  if (Array.isArray(node.children)) {
    for (const ch of node.children) collectRanges(ch, out);
  }
  return out;
}

function mkApi(st) {
  return {
    get st() { return st; },
    lang: 'zh',
    teacherMode: false,
    set(k, v) { st[k] = v; },
    explore() {},
    check() {},
    refresh() {},
    replayLoop() {},
    feedback() {},
    skip() {},
    jumpBeat() {},
    startScene() {},
  };
}

const failures = [];
let slidersTested = 0;
let rendersTested = 0;
let optionsTested = 0;
let outOfRange = 0;

function runFrameCheck(sc, st, label) {
  for (const lang of ['zh', 'en']) {
    for (const kDemo of [false, true]) {
      st.kineticDemo = kDemo;
      for (const loopFrac of [0, 0.25, 0.5, 0.75, 0.99]) {
        try {
          if (sc.getTelemetry) {
            const tele = sc.getTelemetry(st, lang, { teacherMode: false });
            if (!Array.isArray(tele) || tele.length > 3) {
              failures.push({ where: `${label} telemetry(${lang})`, err: `Expected 1..3 lines, got ${tele?.length}` });
            }
          }
          if (sc.getContentBounds) {
            const b = sc.getContentBounds(st);
            if (!b || !Number.isFinite(b.x0) || !Number.isFinite(b.x1) || !Number.isFinite(b.y0) || !Number.isFinite(b.y1)) {
              failures.push({ where: `${label} bounds`, err: `Invalid bounds ${JSON.stringify(b)}` });
            }
          }
          sc.render(mkCtx(), 1440, 800, st, 2.5, lang, {
            teacherMode: false,
            showInfo: true,
            loopFrac,
            playing: true,
            isUserDraggingMath: false,
            reducedMotion: false,
            view: { zoom: 1, panX: 0, panY: 0 },
          });
          if (!sc._p || Math.abs(sc._p.sx - sc._p.sy) > 1e-4) {
            failures.push({ where: `${label} aspect(${lang})`, err: `Unequal aspect sx=${sc._p?.sx} sy=${sc._p?.sy}` });
          }
          rendersTested += 1;
        } catch (e) {
          failures.push({
            where: `${label} ${lang} kDemo=${kDemo} loop=${loopFrac}`,
            err: `${e.name}: ${e.message}`,
            stack: (e.stack || '').split('\n')[1]?.trim(),
          });
        }
      }
    }
  }
}

// 1. Sweep all 7 scenes x unified scenarios x sliders x extreme values
for (const sc of SCENES) {
  const configs = [{ name: 'init', apply: () => {} }];
  for (const pr of sc.scenarios || sc.presets || []) {
    configs.push({ name: `scenario:${pr.id}`, apply: (st) => Object.assign(st, pr.vals) });
  }

  for (const cfg of configs) {
    const st = sc.init();
    cfg.apply(st);
    const label = `${sc.id}/${cfg.name}`;

    // Test scene-specific options popover items
    if (typeof sc.getOptions === 'function') {
      const api = mkApi(st);
      const opts = sc.getOptions(st, 'zh', api) || [];
      for (const opt of opts) {
        optionsTested += 1;
        try {
          if (typeof opt.onToggle === 'function') opt.onToggle();
          if (typeof opt.onToggle === 'function') opt.onToggle();
        } catch (e) {
          failures.push({ where: `${label} opt[${opt.id}]`, err: `${e.name}: ${e.message}` });
        }
      }
    }

    let root;
    try {
      root = sc.buildLabControls ? sc.buildLabControls(mkApi(st)) : null;
    } catch (e) {
      failures.push({ where: `buildLabControls ${label}`, err: `${e.name}: ${e.message}` });
      continue;
    }
    const ranges = collectRanges(root);
    for (const r of ranges) {
      slidersTested += 1;
      const mn = Number(r.min);
      const mx = Number(r.max);
      const val = Number(r.value);
      const name = r['aria-label'] || r.getAttribute('aria-label') || '?';
      if (val < mn - 1e-6 || val > mx + 1e-6) {
        outOfRange += 1;
        failures.push({ where: `${label} slider[${name}]`, err: `PRESET_OUT_OF_RANGE val=${val} [${mn}, ${mx}]` });
      }
      const testVals = new Set([mn, mx]);
      for (const s of [-1, 0, 1, 2, 3, 4, 6]) {
        if (s >= mn && s <= mx) testVals.add(s);
      }
      const saved = structuredClone(st);
      for (const tv of testVals) {
        Object.assign(st, structuredClone(saved));
        const rNode = sc.buildLabControls(mkApi(st));
        const r2 = collectRanges(rNode).find((x) => (x['aria-label'] || x.getAttribute('aria-label')) === name);
        if (!r2) continue;
        r2.value = String(tv);
        try {
          r2.dispatch('input');
        } catch (e) {
          failures.push({ where: `${label} onInput[${name}=${tv}]`, err: `${e.name}: ${e.message}` });
          continue;
        }
        runFrameCheck(sc, st, `${label} slider[${name}=${tv}]`);
      }
      Object.assign(st, saved);
    }
  }
}

// 2. Explicit degenerate geometric states (crash immunity across s0..s6)
const degenCases = [
  ['s0', { phase: 'check', circH: 0, circK: 0, circR: 0, px: 0, py: 0 }],
  ['s1', { phase: 'line', x1: 2, y1: 3, x2: 2, y2: 3 }],
  ['s1', { phase: 'hv', x0: 0, y0: 0 }],
  ['s2', { mode: 'bisector', locusAx: 4, locusAy: 2, locusBx: 4, locusBy: 2, px: 3, py: 4 }],
  ['s2', { mode: 'midline', locusC1: 2, locusC2: 2, locusM: 0.5, px: 3, py: 4 }],
  ['s2', { mode: 'parallel', locusD: 0, locusM: 0, locusRefK: 2, px: 0, py: 2 }],
  ['s2', { mode: 'angle', locusAngleDeg: 0, px: 1, py: 1 }],
  ['s2', { mode: 'angle', locusAngleDeg: 180, px: 1, py: 1 }],
  ['s3', { phase: 'intersect', m1: 1, c1: 2, m2: 1, c2: 2 }],
  ['s3', { phase: 'perp', m1: 0, m2: 0 }],
  ['s3', { phase: 'foot', m1: 0, c1: 2, px: 2, py: 2 }],
  ['s4', { phase: 'general', leadCoeff: 0, D: -6, E: -8, F: 0 }],
  ['s4', { phase: 'general', leadCoeff: 1, D: -6, E: -8, F: 25 }],
  ['s4', { phase: 'general', leadCoeff: 1, D: -6, E: -8, F: 35 }],
  ['s4', { phase: 'line', lineKind: 'vertical', xVert: 5 }],
  ['s4', { phase: 'line', lineKind: 'slope', lineM: 0, lineB: 5 }],
  ['s5', { phase: 'thales', locusAx: 0, locusAy: 0, locusBx: 0, locusBy: 0, px: 0, py: 0 }],
  ['s5', { phase: 'concyclic', extUx: 3, extUy: 2 }],
  ['s5', { phase: 'chord', chordAngA: 1.0, chordAngB: 1.0 }],
  ['s5', { phase: 'incircle', rtB: 0, rtC: 0 }],
  ['s6', { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 3, cy: 0 }],
  ['s6', { phase: 'free', ax: 0, ay: 0, bx: 0, by: 0, cx: 3, cy: 4 }],
  ['s6', { phase: 'construct', active: 'O', constrStep: 1 }],
  ['s6', { phase: 'construct', active: 'I', constrStep: 4 }],
  ['s6', { phase: 'construct', active: 'G', constrStep: 6 }],
  ['s6', { phase: 'construct', active: 'H', constrStep: 7 }],
];
for (const [id, patch] of degenCases) {
  const sc = SCENES.find((s) => s.id === id);
  const st = { ...sc.init(), ...patch };
  runFrameCheck(sc, st, `DEGEN:${id}:${JSON.stringify(patch)}`);
}

// 3. V5.2 Tour Storyboard sweep (every station x cue x progress x lang x reducedMotion)
let tourRendersTested = 0;
for (const sc of SCENES) {
  for (const lang of ['zh', 'en']) {
    const tl = getTourTimeline(sc.id, lang);
    for (let ci = 0; ci < (tl.cues || []).length; ci++) {
      const cue = tl.cues[ci];
      const st = sc.init();
      for (let k = 0; k <= ci; k++) {
        Object.assign(st, tl.cues[k].set || {});
      }
      for (const reducedMotion of [false, true]) {
        for (const tourCueProgress of [0, 0.25, 0.55, 0.85, 1.0]) {
          try {
            sc.render(mkCtx(), 960, 540, st, 2.5, lang, {
              showInfo: true,
              loopFrac: tourCueProgress,
              playing: true,
              reducedMotion,
              tourMode: true,
              tourCueIdx: ci,
              tourCueProgress,
              tourCue: cue,
            });
            const p = sc._p;
            if (!p || Math.abs(p.sx - p.sy) > 1e-4) {
              failures.push({ where: `TOUR:${sc.id}[${ci}]:${lang}:rm=${reducedMotion}:p=${tourCueProgress}`, err: `non-equal aspect sx=${p?.sx} sy=${p?.sy}` });
            }
            tourRendersTested++;
            rendersTested++;
          } catch (e) {
            failures.push({ where: `TOUR:${sc.id}[${ci}]:${lang}:rm=${reducedMotion}:p=${tourCueProgress}`, err: `${e.name}: ${e.message}` });
          }
        }
      }
    }
  }
}

const ok = failures.length === 0;
console.log(JSON.stringify({
  ok,
  scenes: SCENES.length,
  slidersTested,
  optionsTested,
  tourRendersTested,
  rendersTested,
  outOfRange,
  failuresCount: failures.length,
  failures: failures.slice(0, 20),
}, null, 2));
process.exit(ok ? 0 : 1);
