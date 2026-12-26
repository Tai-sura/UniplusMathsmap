/**
 * Uni+ `一個點嘅旅程` V5.0 — 7-Station Pure Geometry Application Controller
 * Integrates SSOT `mathEngine.js`, equal-aspect `PlotEngine`, `SessionStateStack`,
 * whitelisted URL query params, Bilingual Glossary/Quiz/Routes, Audio-Master 3-clock engine,
 * Mobile Theatre Mode, and Teacher Mode.
 */
import * as M from './mathEngine.js';
import {
  PAL,
  VIEW_MAX_ZOOM,
  VIEW_MIN_ZOOM,
  computeFitView,
  fmtN,
  isContentClipped,
  isLightTheme,
  normalizeView,
  setPlotTheme,
  zoomViewAtPoint,
} from './plotEngine.js';
import { SCENES } from './scenes.js';
import { GLOSSARY, LOCUS_QUICK_REF, PAST_PAPER_SLOTS, QUIZ_BANK, UI_TEXT, DSE_LOCUS_CARDS } from './mathmapBridge.js';
import { MASTERY_RANK, SessionStateStack, clearProgress, loadProgress, parseDeepLink, saveProgress, upgradeMastery } from './stateManager.js';
import { TourAudioEngine } from './tourAudioEngine.js';
import { getTourChapterCard, getTourCueAtTime, getTourCueEndFrac, getTourCueStartFrac, getTourCueWeights, getTourTimeline } from './tourTimeline.js';
import { TutorController, measureAvoidOverlap } from './tutorEngine.js';
import { resolveLabSubtitle, resolveTutorCue } from './tutorCues.js';
import { LONG_QUESTIONS, STATION_NOTES, TEACHER_HANDBOOK, getTeacherCue, renderQuestionFigure } from './stationNotes.js';
import { startMiniLocusLoop } from './locusMiniCanvas.js';

const $ = (id) => document.getElementById(id);

export function initApp() {
  const canvas = $('screen');
  const ctx = canvas.getContext('2d');
  const stageEl = $('stage');
  const stageScaleEl = $('stage-scale');
  const stageZoomEl = $('stage-zoom');
  const zoomToggleBtn = $('btn-zoom-toggle');
  const zoomTogglePctEl = $('zoom-toggle-pct');
  const zoomOutBtn = $('btn-zoom-out');
  const zoomResetBtn = $('btn-zoom-reset');
  const zoomInBtn = $('btn-zoom-in');
  const zoomFitBtn = $('btn-zoom-fit');
  const consoleModeBtn = $('btn-console-mode');
  const chapterCardEl = $('tour-chapter-card');
  const tccKickerEl = $('tcc-kicker');
  const tccTitleEl = $('tcc-title');
  const tccSubEl = $('tcc-sub');
  const subEl = $('subtitle');
  const filmProgressEl = $('film-progress');
  const filmFillEl = $('film-pfill');
  const filmThumbEl = $('film-pthumb');
  const filmTicksEl = $('film-pticks');
  const teacherCueBarEl = $('teacher-cue-bar');
  const kickEl = $('kicker');
  const titleEl = $('stitle');
  const controlsEl = $('controls');
  const fbEl = $('feedback');
  const timelineEl = $('timeline');
  const tourBarEl = $('tour-bar');
  const tourBtn = $('btn-tour');
  const tourExitBtn = $('btn-tour-exit');
  const dockPills1 = $('dock-pills-1');
  const dockPills2 = $('dock-pills-2');
  const dockTag1 = $('dock-tag-1');
  const dockTag2 = $('dock-tag-2');
  const loopScrub = $('loop-scrub');
  const loopBadge = $('loop-badge');
  const handbookBtn = $('btn-handbook');
  const handbookModal = $('handbook-modal');
  const handbookTabsEl = $('handbook-tabs');
  const handbookBodyEl = $('handbook-body');
  const handbookTitleEl = $('handbook-title');
  const handbookCloseBtn = $('btn-handbook-close');
  const optionsBtn = $('btn-options');
  const optionsBtnLbl = $('options-btn-lbl');
  const optionsPopover = $('options-popover');
  const sceneInfoEl = $('sceneinfo');
  const playBtn = $('btn-play');
  const speedBtn = $('btn-speed');
  const errEl = $('err');
  const telemetryBarEl = $('mobile-telemetry');
  const telemetryToggleBtn = $('btn-telemetry-toggle');
  const themeBtn = $('btn-theme');
  const voiceBtn = $('btn-voice');
  const appEl = $('app');

  const stack = new SessionStateStack();
  const audioEngine = new TourAudioEngine();
  const tutor = new TutorController();
  const KINETIC_SCENE_IDS = new Set(['s0', 's2', 's3', 's4', 's5', 's6']);

  const UI_ICONS = {
    tour: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    quiz: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>',
    notes: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    glossary: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    teacher: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    telemetry: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
    themeSun: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    themeMoon: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    theatre: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
    voiceOn: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    voiceOff: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6M17 9l6 6"/></svg>',
    play: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    replay: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    prevScene: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 20L9 12l10-8v16zM5 19V5"/></svg>',
    nextScene: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l10 8-10 8V4zM19 5v14"/></svg>',
    prevBeat: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    nextBeat: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
    close: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    consoleFull: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 13h18M9 17l3 3 3-3"/></svg>',
    consoleSliders: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 16h18M9 10l3 3 3-3"/></svg>',
    consoleHidden: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 14l3-3 3 3"/></svg>',
    hint: '<svg class="ui-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2z"/></svg>',
  };
  function setBtnIconLabel(btn, iconName, text) {
    if (!btn) return;
    const svg = UI_ICONS[iconName] || '';
    btn.innerHTML = `${svg}<span class="btn-lbl"></span>`;
    const lbl = btn.querySelector('.btn-lbl');
    if (lbl) lbl.textContent = text;
  }
  function setIconBtn(btn, iconName, microLbl, tipText, { badge = null, ariaLabel = null } = {}) {
    if (!btn) return;
    const svg = UI_ICONS[iconName] || '';
    btn.innerHTML = `${svg}${badge != null ? `<span class="ico-badge" aria-hidden="true">${badge}</span>` : ''}${microLbl != null ? '<span class="ico-lbl"></span>' : ''}`;
    if (microLbl != null) {
      const lbl = btn.querySelector('.ico-lbl');
      if (lbl) lbl.textContent = microLbl;
    }
    if (tipText != null) {
      btn.setAttribute('data-tip', tipText);
      btn.removeAttribute('title');
    }
    if (ariaLabel != null) btn.setAttribute('aria-label', ariaLabel);
  }

  let VW = 0;
  let VH = 0;
  let DPR = 1;
  let _modalOpenerEl = null;
  let _rafId = null;
  let _resizeRaf = null;
  let _booted = false;

  const E = {
    lang: 'zh',
    theme: 'dark',
    themeExplicit: false,
    sceneIdx: 0,
    beatIdx: 0,
    sc: null,
    st: null,
    snapshots: [],
    tweens: [],
    t: 0,
    subT: 0,
    subFull: '',
    waiting: false,
    durOverride: 0,
    goalDone: false,
    clock: 0,
    speed: 1,
    playing: true,
    finished: false,
    sceneGap: 0,
    drag: null,
    teacherMode: false,
    theatreMode: false,
    consoleMode: 'full',
    mobileZoomOpen: false,
    tutorEnabled: true,
    hoverNode: null,
    pointerPos: null,
    voiceOn: false,
    tourMode: false,
    tourTime: 0,
    chapterCardVisible: false,
    chapterCardSceneIdx: 0,
    showInfo: true,
    loopTime: 0,
    loopDuration: 8.0,
    loopHold: 0.6,
    loopFrac: 0,
    loopCount: 0,
    _scrubbing: false,
    activeSlider: null,
    _explicitBeatQuiz: false,
    _useBeatSubtitle: false,
    _audioBlocked: false,
    mobileDrawerOpen: false,
    glossaryFilter: 'all',
    dseCardFam: 'all',
    dseCardOpen: {},
    quizFilter: 'all',
    quizView: 'question',
    quizTab: 'mc',
    quizStickyIdx: null,
    mastery: {},
    quizIndex: 0,
    quizAnswers: Array(QUIZ_BANK.length).fill(null),
    quizPicked: Array(QUIZ_BANK.length).fill(null),
    quizRevealed: Array(QUIZ_BANK.length).fill(false),
    quizHintOpen: Array(QUIZ_BANK.length).fill(false),
    longHintOpen: Array(LONG_QUESTIONS.length).fill(false),
    longAnsOpen: Array(LONG_QUESTIONS.length).fill(false),
    handbookTab: 'deriv',
    optionsOpen: false,
    notesLocusType: null,
    _stopMiniLoop: null,
    curFill: null,
    tutorPointer: null,
    lastTutorTapAt: 0,
    _lastScaleText: '',
    _lastRenderedSub: null,
    view: { zoom: 1, panX: 0, panY: 0 },
    dragPlot: null,
    panDrag: null,
    activePointers: new Map(),
    pinchState: null,
    _lastZoomKey: '',
  };
  SCENES.forEach((sc) => { E.mastery[sc.id] = 'unvisited'; });

  const reducedMotion = () =>
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tUi(key) {
    return (UI_TEXT[E.lang] && UI_TEXT[E.lang][key]) || UI_TEXT.zh[key] || key;
  }

  function findSceneIdxForPreset(presetId) {
    if (!presetId) return 2;
    const idx = SCENES.findIndex((sc) =>
      (Array.isArray(sc.scenarios) && sc.scenarios.some((pr) => pr.id === presetId))
      || (Array.isArray(sc.presets) && sc.presets.some((pr) => pr.id === presetId))
    );
    return idx >= 0 ? idx : 2;
  }

  function syncInternalUrl() {
    if (!_booted || !window.history || typeof window.history.replaceState !== 'function') return;
    try {
      const q = new URLSearchParams(window.location.search || '');
      q.set('s', String(E.sceneIdx));
      q.set('lang', E.lang === 'en' ? 'en' : 'zh-HK');
      if (E.themeExplicit && (E.theme === 'light' || E.theme === 'dark')) {
        q.set('theme', E.theme);
      } else {
        q.delete('theme');
      }
      q.delete('view');
      if (E.st && typeof E.st.activePreset === 'string' && /^[a-z0-9_-]{2,40}$/i.test(E.st.activePreset)) {
        q.set('preset', E.st.activePreset);
      } else {
        q.delete('preset');
      }
      if (E.st && typeof E.st.phase === 'string' && /^[a-z0-9_-]{1,24}$/i.test(E.st.phase)) {
        q.set('phase', E.st.phase);
      } else {
        q.delete('phase');
      }
      if (E.st && typeof E.st.mode === 'string' && /^[a-z0-9_-]{1,24}$/i.test(E.st.mode)) {
        q.set('mode', E.st.mode);
      } else {
        q.delete('mode');
      }
      for (const ek of ['crossKind', 'dataset', 'sx', 'sy', 'lineKind', 'mapFilter']) {
        if (E.st && typeof E.st[ek] === 'string' && /^[a-z0-9_-]{1,24}$/i.test(E.st[ek])) {
          q.set(ek, E.st[ek]);
        } else {
          q.delete(ek);
        }
      }
      if (E.sc && E.sc.id === 's0' && E.st && E.st.hideIntersection) {
        q.set('hideIntersection', '1');
      } else {
        q.delete('hideIntersection');
      }
      const nextSearch = q.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash || ''}`;
      window.history.replaceState(null, '', nextUrl);
    } catch (_) { /* ignore security restrictions */ }
  }

  function isWaitBeat(b) {
    return Boolean(b && (b.wait || (Number(b.dur) >= 90)));
  }

  function getTourBeatWeights(sc) {
    if (!sc) return [1];
    return getTourCueWeights(sc.id, E.lang);
  }

  function beatStartFrac(sc, j) {
    if (!sc) return 0;
    return getTourCueStartFrac(sc.id, E.lang, j);
  }

  function beatEndFrac(sc, j) {
    if (!sc) return 1;
    return getTourCueEndFrac(sc.id, E.lang, j);
  }

  function showErr(err) {
    const msg = (err && (err.stack || err.message)) || String(err);
    if (errEl) {
      errEl.textContent = msg;
      errEl.style.display = 'block';
    }
    if (window.console) console.error(err);
  }
  function clearErr() {
    if (errEl) {
      errEl.textContent = '';
      errEl.style.display = 'none';
    }
  }
  window.addEventListener('error', (ev) => showErr(ev.error || ev.message));

  function updateTelemetryToggleLabel() {
    if (!telemetryToggleBtn) return;
    const tipTxt = E.mobileDrawerOpen ? tUi('mobileDrawerClose') : tUi('mobileDrawerOpen');
    setIconBtn(telemetryToggleBtn, 'telemetry', tUi('icoTelemetry'), tipTxt, { ariaLabel: tipTxt });
    telemetryToggleBtn.classList.toggle('on', E.mobileDrawerOpen);
    telemetryToggleBtn.setAttribute('aria-pressed', E.mobileDrawerOpen ? 'true' : 'false');
  }

  function resize() {
    const r = stageEl.getBoundingClientRect();
    VW = Math.max(260, Math.round(r.width));
    VH = Math.max(180, Math.round(r.height));
    DPR = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.round(VW * DPR);
    const ch = Math.round(VH * DPR);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
      if (E.sc && E.st) draw();
    }
    updateTelemetryToggleLabel();
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function parseSubtitleTokens(rawStr) {
    const out = [];
    const s = String(rawStr || '');
    const re = /\[\[([^\]]+)\]\]/g;
    let last = 0;
    let m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > last) out.push({ text: s.slice(last, m.index), key: false });
      out.push({ text: m[1], key: true });
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push({ text: s.slice(last), key: false });
    return out;
  }

  function appendMathRuns(parent, text, limitChars = Infinity) {
    let rem = limitChars;
    const runs = M.parseMathRuns(text);
    for (const r of runs) {
      if (rem <= 0) break;
      const chunk = r.text.length > rem ? r.text.slice(0, rem) : r.text;
      rem -= chunk.length;
      if (!chunk) continue;
      if (r.script === 'sup' || r.script === 'sub') {
        const tagEl = document.createElement(r.script);
        tagEl.textContent = chunk;
        parent.append(tagEl);
      } else {
        parent.append(document.createTextNode(chunk));
      }
    }
    return rem;
  }

  function setMathText(el, rawStr) {
    if (!el) return;
    el.textContent = '';
    appendMathRuns(el, String(rawStr || ''), Infinity);
  }

  const GEO_SEG_SET = new Set([
    'PA', 'PB', 'PC', 'PQ', 'PM', 'AB', 'AC', 'BC', 'CD', 'DE', 'EF', 'GH', 'HK',
    'OA', 'OB', 'OC', 'OH', 'OK', 'OM', 'OP', 'QA', 'QB', 'QH', 'QK', 'CG', 'CM',
    'MA', 'MB', 'MC', 'AP', 'BP', 'CP', 'DP', 'PR', 'QR', 'OQ', 'OR', 'XY', 'OX',
    'OY', 'AQH', 'BQK', 'ABC', 'OAB', 'OHK', 'PAB', 'PQH', 'QHK', 'OMQ', 'AMP',
  ]);
  function appendMathTextWithVars(parent, text, italicVars) {
    const s = String(text || '');
    if (!s) return;
    if (!italicVars) {
      parent.append(document.createTextNode(s));
      return;
    }
    const re = /([A-Za-z]+)/g;
    let last = 0;
    let m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > last) parent.append(document.createTextNode(s.slice(last, m.index)));
      const tok = m[1];
      const after = s.slice(m.index + tok.length);
      const isEnglishArticle = (tok === 'a' || tok === 'I') && /^\s+[a-z]/.test(after);
      const isSingleVar = tok.length === 1 && !isEnglishArticle;
      const isGeoSeg = GEO_SEG_SET.has(tok);
      if (isSingleVar || isGeoSeg) {
        const v = document.createElement('var');
        v.className = 'mvar';
        v.textContent = tok;
        parent.append(v);
      } else {
        parent.append(document.createTextNode(tok));
      }
      last = m.index + tok.length;
    }
    if (last < s.length) parent.append(document.createTextNode(s.slice(last)));
  }

  function appendRichMath(parent, rawStr, opts = {}) {
    const italicVars = Boolean(opts && opts.italicVars);
    const s = typeof rawStr === 'string' ? rawStr : (rawStr == null ? '' : String(rawStr));
    if (!s) return;
    const renderNodes = (target, nodes) => {
      for (const node of nodes) {
        if (!node) continue;
        if (node.type === 'frac') {
          const frac = document.createElement('span');
          frac.className = 'mfrac';
          const num = document.createElement('span');
          num.className = 'mfrac-n';
          renderNodes(num, node.num || []);
          const den = document.createElement('span');
          den.className = 'mfrac-d';
          renderNodes(den, node.den || []);
          frac.append(num, den);
          target.append(frac);
        } else if (node.type === 'sqrt') {
          const sq = document.createElement('span');
          sq.className = 'msqrt';
          const sym = document.createElement('span');
          sym.className = 'msqrt-sym';
          sym.setAttribute('aria-hidden', 'true');
          sym.textContent = '√';
          const body = document.createElement('span');
          body.className = 'msqrt-body';
          renderNodes(body, node.body || []);
          sq.append(sym, body);
          target.append(sq);
        } else if (node.type === 'sup' || node.type === 'sub') {
          const tagEl = document.createElement(node.type);
          appendMathTextWithVars(tagEl, node.text || '', italicVars && /^[A-Za-z]+$/.test(node.text || ''));
          target.append(tagEl);
        } else if (node.type === 'text') {
          appendMathTextWithVars(target, node.text || '', italicVars);
        }
      }
    };
    renderNodes(parent, M.parseRichMathRuns(s));
  }

  function setRichMathText(el, rawStr, opts = {}) {
    if (!el) return;
    el.textContent = '';
    appendRichMath(el, rawStr, opts);
  }

  function renderProofSheet({ parts = null, rows = null, listClass = 'proof-list' } = {}) {
    const sheet = document.createElement('div');
    sheet.className = 'proof-sheet';
    const buildList = (rowArr) => {
      const ol = document.createElement('ol');
      ol.className = `${listClass} proof-list`;
      (rowArr || []).forEach((row) => {
        if (!row) return;
        const li = document.createElement('li');
        li.className = 'proof-row'
          + (row.dashAfter ? ' has-dash' : '')
          + (row.final ? ' is-final' : '');
        const opEl = document.createElement('span');
        opEl.className = 'proof-op';
        opEl.textContent = row.op || '';
        const exprEl = document.createElement('span');
        exprEl.className = 'proof-expr';
        setRichMathText(exprEl, row.expr || '', { italicVars: true });
        li.append(opEl, exprEl);

        const hasReason = Boolean(row.reason && String(row.reason).trim());
        const hasMark = Boolean(row.mark && String(row.mark).trim());
        if (hasReason || hasMark) {
          const sideEl = document.createElement('span');
          sideEl.className = 'proof-side';
          if (hasReason) {
            const rawR = String(row.reason).trim();
            const wrappedR = /^\(.*\)$/.test(rawR) || /^（.*）$/.test(rawR) ? rawR : `(${rawR})`;
            const rEl = document.createElement('span');
            rEl.className = 'proof-reason';
            setRichMathText(rEl, wrappedR, { italicVars: false });
            sideEl.append(rEl);
          }
          if (hasMark) {
            const mkEl = document.createElement('span');
            mkEl.className = 'proof-mark';
            mkEl.textContent = String(row.mark).trim();
            sideEl.append(mkEl);
          }
          li.append(sideEl);
        }
        ol.append(li);
      });
      return ol;
    };
    if (Array.isArray(parts) && parts.length > 0) {
      parts.forEach((pt) => {
        if (!pt) return;
        const blk = document.createElement('div');
        blk.className = 'proof-part-block';
        if (pt.part) {
          const hdr = document.createElement('div');
          hdr.className = 'proof-part-hdr';
          hdr.textContent = pt.part;
          blk.append(hdr);
        }
        blk.append(buildList(pt.rows || []));
        sheet.append(blk);
      });
    } else if (Array.isArray(rows) && rows.length > 0) {
      sheet.append(buildList(rows));
    }
    return sheet;
  }

  function renderSubtitleText(el, rawStr, limitPlainChars = null) {
    if (!el) return;
    const key = `${rawStr}|${limitPlainChars == null ? 'full' : limitPlainChars}`;
    if (E._lastRenderedSub === key) return;
    E._lastRenderedSub = key;
    const tokens = parseSubtitleTokens(rawStr);
    const frag = document.createDocumentFragment();
    let rem = limitPlainChars == null ? Infinity : Math.max(0, limitPlainChars);
    for (const tok of tokens) {
      if (rem <= 0) break;
      if (tok.key) {
        const em = document.createElement('em');
        em.className = 'sub-key';
        rem = appendMathRuns(em, tok.text, rem);
        if (em.childNodes.length) frag.append(em);
      } else {
        rem = appendMathRuns(frag, tok.text, rem);
      }
    }
    el.textContent = '';
    el.append(frag);
  }

  function updateTeacherCueBar() {
    if (!teacherCueBarEl || !E.sc) return;
    if (!E.teacherMode) {
      teacherCueBarEl.hidden = true;
      return;
    }
    const cueTxt = getTeacherCue(E.sc.id, E.beatIdx, E.st, E.lang);
    teacherCueBarEl.hidden = false;
    teacherCueBarEl.textContent = '';
    const prefix = document.createElement('b');
    prefix.textContent = tUi('teacherCuePrefix');
    teacherCueBarEl.append(prefix, document.createTextNode(cueTxt || ''));
  }

  function setSubtitle(objOrStr, { instant = false } = {}) {
    const s = typeof objOrStr === 'string' ? objOrStr : (objOrStr && (objOrStr[E.lang] || objOrStr.zh)) || '';
    E.subFull = s;
    const immediate = instant || reducedMotion() || !E.playing || E.teacherMode;
    E.subT = immediate ? 99 : 0;
    renderSubtitleText(subEl, s, immediate ? null : 0);
  }

  function getEffectiveActiveSlider() {
    if (!E.activeSlider || !E.sc || E.activeSlider.sceneId !== E.sc.id) return null;
    if (E.playing && E.clock > E.activeSlider.until) {
      E.activeSlider = null;
      return null;
    }
    return E.activeSlider;
  }

  function syncActiveSliderHighlight() {
    if (!controlsEl) return;
    const active = getEffectiveActiveSlider();
    const activeKey = active ? active.key : null;
    controlsEl.querySelectorAll('.slider[data-slider-key]').forEach((el) => {
      el.classList.toggle('slider-narrating', Boolean(activeKey && el.dataset.sliderKey === activeKey));
    });
  }

  function syncLabSubtitle({ force = false } = {}) {
    if (!E.sc || !E.st) return;
    if (E._useBeatSubtitle) {
      syncActiveSliderHighlight();
      return;
    }
    const activeSlider = getEffectiveActiveSlider();
    syncActiveSliderHighlight();
    const next = resolveLabSubtitle(E.sc.id, E.st, E.lang, {
      teacherMode: E.teacherMode,
      loopFrac: E.loopFrac,
      kineticPose: E.sc._lastKineticPose || null,
      activeSlider,
      isScrubbing: E._scrubbing,
    });
    if (!force && next === E.subFull) return;
    setSubtitle(next, { instant: true });
  }

  let _a11yTimer = null;
  let _lastCanvasAria = '';
  let _lastCanvasSummary = '';

  function buildCanvasA11yText() {
    if (!E.sc || !E.st) return { label: '', summary: '' };
    const cleanText = (s) => M.toPlainMathText(String(s || '').replace(/\[\[|\]\]/g, ''));
    const scTitle = (E.sc.title && (E.sc.title[E.lang] || E.sc.title.zh)) || E.sc.id;
    const modeObj = Array.isArray(E.sc.modes) && E.sc.modes.find((m) => m.isActive && m.isActive(E.st));
    const modeText = modeObj && modeObj.label ? (modeObj.label[E.lang] || modeObj.label.zh || '') : '';
    const suffix = tUi('canvasAriaSuffix');
    const sep = E.lang === 'en' ? ' — ' : ' · ';
    const label = cleanText([scTitle, modeText, suffix].filter(Boolean).join(sep));

    const lines = typeof E.sc.getTelemetry === 'function'
      ? E.sc.getTelemetry(E.st, E.lang, { teacherMode: E.teacherMode })
      : [];
    const telemetryStr = lines.map((l) => l && cleanText(l.t)).filter(Boolean).join(E.lang === 'en' ? '; ' : '；');
    const subStr = cleanText(E.subFull || '');
    const summary = [label, subStr, telemetryStr].filter(Boolean).join(E.lang === 'en' ? '. ' : '。');
    return { label, summary };
  }

  function syncCanvasA11y({ immediate = false } = {}) {
    if (!canvas || !E.sc || !E.st) return;
    const { label, summary } = buildCanvasA11yText();
    if (label && label !== _lastCanvasAria) {
      canvas.setAttribute('aria-label', label);
      _lastCanvasAria = label;
    }
    const flushSummary = (text) => {
      const srEl = $('sr-canvas-summary');
      if (srEl && text !== _lastCanvasSummary) {
        srEl.textContent = text;
        _lastCanvasSummary = text;
      }
    };
    if (immediate) {
      if (_a11yTimer) {
        clearTimeout(_a11yTimer);
        _a11yTimer = null;
      }
      flushSummary(summary);
      return;
    }
    if (_a11yTimer) clearTimeout(_a11yTimer);
    _a11yTimer = setTimeout(() => {
      _a11yTimer = null;
      const latest = buildCanvasA11yText();
      flushSummary(latest.summary);
    }, 150);
  }

  function getTutorVoiceText() {
    if (!E.sc || !E.st) return '';
    const handles = Array.isArray(E.sc._handles) ? E.sc._handles : [];
    const cue = resolveTutorCue(E.sc.id, E.st, E.lang, E.sc._p || null, { handles, hoverNode: E.hoverNode });
    const title = (cue && cue.title && (cue.title[E.lang] || cue.title.zh)) || '';
    const hint = (cue && cue.hints && cue.hints[0] && (cue.hints[0][E.lang] || cue.hints[0].zh)) || '';
    return [title, hint].filter(Boolean).join('. ');
  }

  function isAnyModalOpen() {
    return Boolean(
      (quizModal && quizModal.classList.contains('open'))
      || (handbookModal && handbookModal.classList.contains('open'))
    );
  }

  function preloadNextStationVoice() {
    if (!E.voiceOn || !E.tourMode || !E.sc) return;
    const tl = getTourTimeline(E.sc.id, E.lang);
    if (tl && tl.audioMode === 'speech') return;
    const nextIdx = (E.sceneIdx + 1) % SCENES.length;
    if (nextIdx !== E.sceneIdx) {
      const trackGroup = E.lang === 'en' ? 'tour_en' : 'tour_zh';
      audioEngine.preloadTrack(trackGroup, nextIdx);
    }
  }

  function setChapterCard(sceneIdx) {
    if (!chapterCardEl) return;
    const idx = ((sceneIdx % SCENES.length) + SCENES.length) % SCENES.length;
    const sc = SCENES[idx];
    const card = sc ? getTourChapterCard(sc.id, E.lang) : { kicker: '', title: '', sub: '' };
    E.chapterCardSceneIdx = idx;
    E.chapterCardVisible = true;
    if (tccKickerEl) tccKickerEl.textContent = card.kicker || '';
    if (tccTitleEl) tccTitleEl.textContent = card.title || '';
    if (tccSubEl) tccSubEl.textContent = card.sub || '';
    chapterCardEl.classList.add('show');
    chapterCardEl.setAttribute('aria-hidden', 'false');
  }

  function hideChapterCard() {
    E.chapterCardVisible = false;
    if (!chapterCardEl) return;
    chapterCardEl.classList.remove('show');
    chapterCardEl.setAttribute('aria-hidden', 'true');
  }

  function finishTourStation() {
    if (!E.tourMode || E.sceneGap > 0 || !E.sc) return;
    upgradeMastery(E.mastery, E.sc.id, 'understood');
    saveProgress(E.mastery, E.quizAnswers);
    renderLabDock();
    const nextIdx = (E.sceneIdx + 1) % SCENES.length;
    setChapterCard(nextIdx);
    E.sceneGap = reducedMotion() ? 0.15 : 0.75;
  }

  function playStationVoice({ startFrac = 0 } = {}) {
    if (!E.voiceOn || !E.sc || E.teacherMode || isAnyModalOpen()) return;
    const tl = getTourTimeline(E.sc.id, E.lang);
    if (tl && tl.audioMode === 'speech') {
      const cues = tl.cues || [];
      const cue = cues[Math.max(0, Math.min(cues.length - 1, E.beatIdx))];
      const rawTxt = (cue && cue.subtitle) || E.subFull || (E.sc.title && (E.sc.title[E.lang] || E.sc.title.zh)) || '';
      const plainTxt = M.toPlainMathText(String(rawTxt).replace(/\[\[|\]\]/g, ''));
      if (plainTxt) {
        audioEngine.stop();
        audioEngine.speakFallback(plainTxt, { lang: E.lang, rate: E.speed });
      }
      return;
    }
    const trackGroup = E.lang === 'en' ? 'tour_en' : 'tour_zh';
    const expectedScene = E.sceneIdx;
    const cleanFrac = Math.max(0, Math.min(1, Number(startFrac) || 0));
    audioEngine.playChannel({
      channel: 'tour',
      trackGroup,
      sceneIdx: E.sceneIdx,
      lang: E.lang,
      targetFrac: cleanFrac,
      fallbackText: E.subFull || (E.sc.title && (E.sc.title[E.lang] || E.sc.title.zh)) || '',
      rate: E.speed,
      onEnded: () => {
        if (!E.tourMode || !E.playing || E.sceneIdx !== expectedScene) return;
        finishTourStation();
      },
      onAutoplayBlocked: () => {
        if (!E.tourMode || !E.voiceOn) return;
        E._audioBlocked = true;
        setFeedback(tUi('audioBlockedTap'), 'audio-tap');
      },
    });
    preloadNextStationVoice();
  }

  function playTutorVoice() {
    if (!E.voiceOn || !E.sc || isAnyModalOpen()) return;
    const fallback = getTutorVoiceText();
    audioEngine.stop();
    audioEngine.speakFallback(fallback, { lang: E.lang, rate: E.speed });
  }

  function setFeedback(msg, kind) {
    if (!fbEl) return;
    if (kind !== 'audio-tap') E._audioBlocked = false;
    fbEl.textContent = msg || '';
    fbEl.className = 'feedback ' + (kind || '');
    fbEl.style.display = msg ? 'block' : 'none';
    if (kind === 'audio-tap') {
      fbEl.setAttribute('role', 'button');
      fbEl.setAttribute('tabindex', '0');
    } else {
      fbEl.setAttribute('role', 'status');
      fbEl.removeAttribute('tabindex');
    }
  }
  function clearFeedback() {
    setFeedback('');
  }

  function updateThemeBtn() {
    if (!themeBtn) return;
    const isLight = E.theme === 'light';
    setIconBtn(
      themeBtn,
      isLight ? 'themeMoon' : 'themeSun',
      isLight ? tUi('icoThemeDark') : tUi('icoThemeLight'),
      isLight ? tUi('themeSwitchToDark') : tUi('themeSwitchToLight'),
      { ariaLabel: isLight ? tUi('btnThemeAriaDark') : tUi('btnThemeAriaLight') }
    );
    themeBtn.classList.toggle('on', isLight);
    themeBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
  }

  function applyTheme(nextTheme, { persist = false, syncUrl = false, redraw = true } = {}) {
    const t = nextTheme === 'light' ? 'light' : 'dark';
    E.theme = t;
    document.documentElement.dataset.theme = t;
    setPlotTheme(t);
    updateThemeBtn();
    if (E.optionsOpen) renderOptionsPopover();
    if (quizModal && quizModal.classList.contains('open')) renderQuizModal();
    if (handbookModal && handbookModal.classList.contains('open')) renderHandbookModal();
    if (persist) {
      E.themeExplicit = true;
      saveProgress(E.mastery, E.quizAnswers, { theme: t });
    }
    if (syncUrl) {
      E.themeExplicit = true;
      syncInternalUrl();
    }
    if (redraw) draw();
    return t;
  }

  function syncHtmlLang() {
    document.documentElement.lang = E.lang === 'en' ? 'en' : 'zh-HK';
    document.title = tUi('brandTitle');
    $('brand-title').textContent = tUi('brandTitle');
    $('brand-sub').textContent = tUi('brandSub');
    $('top-hint').textContent = tUi('hint');
    const langBtn = $('btn-lang');
    if (langBtn) {
      langBtn.textContent = tUi('langBtn');
      langBtn.setAttribute('data-tip', tUi('btnLangAria'));
      langBtn.removeAttribute('title');
      langBtn.setAttribute('aria-label', tUi('btnLangAria'));
    }
    if (tourBtn) {
      setIconBtn(tourBtn, 'tour', tUi('icoTour'), E.tourMode ? tUi('tourBtnOn') : tUi('tourBtnOff'), { ariaLabel: tUi('btnTourAria') });
      tourBtn.classList.toggle('on', E.tourMode);
      tourBtn.setAttribute('aria-pressed', E.tourMode ? 'true' : 'false');
    }
    if (handbookBtn) {
      setIconBtn(handbookBtn, 'notes', tUi('icoHandbook'), tUi('handbookBtn'), { ariaLabel: tUi('btnHandbookAria') });
    }
    const quizBtnEl = $('btn-quiz');
    if (quizBtnEl) {
      const totalQ = QUIZ_BANK.length + LONG_QUESTIONS.length;
      setIconBtn(quizBtnEl, 'quiz', tUi('icoQuiz'), tUi('quizBtn'), { badge: String(totalQ), ariaLabel: tUi('btnQuizAria') });
    }
    updateThemeBtn();
    const theatreBtnEl = $('btn-theatre');
    if (theatreBtnEl) {
      setIconBtn(theatreBtnEl, 'theatre', tUi('icoTheatre'), E.theatreMode ? tUi('theatreExit') : tUi('theatreEnter'), { ariaLabel: tUi('btnTheatreAria') });
      theatreBtnEl.classList.toggle('on', E.theatreMode);
      theatreBtnEl.setAttribute('aria-pressed', E.theatreMode ? 'true' : 'false');
    }
    if (tourExitBtn) {
      setIconBtn(tourExitBtn, 'close', null, tUi('tourExitBtn'), { ariaLabel: tUi('btnTourExitAria') });
    }
    const tourBadgeEl = $('tour-badge');
    if (tourBadgeEl) {
      setBtnIconLabel(tourBadgeEl, 'tour', E.lang === 'en' ? 'Voice Guided Tour' : '語音導覽');
    }
    if (voiceBtn) {
      setIconBtn(voiceBtn, E.voiceOn ? 'voiceOn' : 'voiceOff', null, E.voiceOn ? tUi('voiceOn') : tUi('voiceOff'), { ariaLabel: tUi('btnVoiceAria') });
      voiceBtn.classList.toggle('on', E.voiceOn);
      voiceBtn.setAttribute('aria-pressed', E.voiceOn ? 'true' : 'false');
    }
    if (dockTag1) dockTag1.textContent = tUi('dockRow1Tag');
    if (dockTag2) dockTag2.textContent = tUi('dockRow2Tag');
    if (optionsBtnLbl) optionsBtnLbl.textContent = tUi('optionsBtn');
    if (optionsBtn) optionsBtn.setAttribute('aria-label', tUi('optionsAria'));
    if (E.optionsOpen) renderOptionsPopover();
    if (stageZoomEl) stageZoomEl.setAttribute('aria-label', tUi('zoomGroupAria'));
    if (zoomToggleBtn) zoomToggleBtn.setAttribute('aria-label', tUi('zoomToggleAria'));
    if (zoomOutBtn) { zoomOutBtn.setAttribute('aria-label', tUi('zoomOut')); zoomOutBtn.title = `${tUi('zoomOut')} (−)`; }
    if (zoomInBtn) { zoomInBtn.setAttribute('aria-label', tUi('zoomIn')); zoomInBtn.title = `${tUi('zoomIn')} (+)`; }
    if (zoomResetBtn) { zoomResetBtn.setAttribute('aria-label', tUi('zoomReset')); zoomResetBtn.title = tUi('zoomResetTip'); }
    if (zoomFitBtn) {
      zoomFitBtn.textContent = tUi('zoomFit');
      zoomFitBtn.setAttribute('aria-label', tUi('zoomFitTip'));
      zoomFitBtn.title = tUi('zoomFitTip');
    }
    E._lastZoomKey = '';
    if (speedBtn) {
      speedBtn.textContent = `${E.speed}×`;
      speedBtn.setAttribute('data-tip', tUi('speedLabel'));
      speedBtn.removeAttribute('title');
      speedBtn.setAttribute('aria-label', tUi('speedLabel'));
    }
    if (loopScrub) loopScrub.setAttribute('aria-label', tUi('loopScrubLabel'));
    if (filmProgressEl) {
      filmProgressEl.title = tUi('filmScrubTip');
      filmProgressEl.setAttribute('aria-label', tUi('filmScrubTip'));
    }
    syncLoopUI();
    updatePlayBtn();
    const replayEl = $('btn-replay');
    if (replayEl) {
      replayEl.innerHTML = `<span class="pbtn-ico">${UI_ICONS.replay}</span><span class="pbtn-txt"></span>`;
      const txtEl = replayEl.querySelector('.pbtn-txt');
      if (txtEl) txtEl.textContent = tUi('replayShort');
      replayEl.setAttribute('data-tip', tUi('replayScene'));
      replayEl.removeAttribute('title');
      replayEl.setAttribute('aria-label', tUi('replayScene'));
    }
    [
      ['btn-prev-scene', 'prevScene', 'prevScene', 'prevScene'],
      ['btn-next-scene', 'nextScene', 'nextScene', 'nextScene'],
      ['btn-prev-beat', 'prevBeat', 'prevBeat', 'btnPrevBeatAria'],
      ['btn-next-beat', 'nextBeat', 'nextBeat', 'btnNextBeatAria'],
    ].forEach(([id, iconName, tipKey, ariaKey]) => {
      const btnEl = $(id);
      if (btnEl) {
        setIconBtn(btnEl, iconName, null, tUi(tipKey), { ariaLabel: tUi(ariaKey) });
      }
    });
    const resetProgBtn = $('btn-quiz-reset-progress');
    if (resetProgBtn) resetProgBtn.textContent = tUi('resetProgressBtn');
    if (handbookTitleEl) handbookTitleEl.textContent = tUi('handbookTitle');
    if (handbookCloseBtn) handbookCloseBtn.textContent = tUi('handbookClose');
    const theatreExitBtn = $('btn-theatre-exit');
    if (theatreExitBtn) {
      theatreExitBtn.textContent = tUi('theatreExit');
      theatreExitBtn.setAttribute('aria-label', tUi('theatreExitAria'));
    }
    const dockEl = $('lab-dock');
    if (dockEl) dockEl.setAttribute('aria-label', tUi('labDockAria'));
    const utilActionsEl = document.querySelector('.util-actions');
    if (utilActionsEl) utilActionsEl.setAttribute('aria-label', tUi('secondaryToolsAria'));
    const footEl = $('footer-text');
    if (footEl) footEl.textContent = tUi('footerText');
    if (E.chapterCardVisible && E.sceneGap > 0) setChapterCard(E.chapterCardSceneIdx);
    updateTelemetryToggleLabel();
    setConsoleMode(E.consoleMode, { redraw: false });
  }

  function applySets(set, beat) {
    for (const k in set) {
      const v = set[k];
      if (v && typeof v === 'object') {
        E.st[k] = clone(v);
        continue;
      }
      if (beat && beat.tween && typeof v === 'number' && Number.isFinite(v) && !reducedMotion()) {
        const cur = Number(E.st[k]) || 0;
        if (Math.abs(cur - v) < 1e-9) {
          E.st[k] = v;
          continue;
        }
        const dur = Number.isFinite(beat.tweenDur) ? beat.tweenDur : Math.max(0.3, Math.min((beat.dur || 3) * 0.6, 2.2));
        const delay = Number.isFinite(beat.tweenDelay) ? Math.max(0, beat.tweenDelay) : 0;
        E.tweens.push({ k, a: cur, b: v, t: 0, d: dur, delay });
      } else {
        E.st[k] = v;
      }
    }
  }

  function enterBeat(j) {
    if (E.snapshots[j]) E.st = clone(E.snapshots[j]);
    else E.snapshots[j] = clone(E.st);
    E.beatIdx = j;
    E.t = 0;
    E.subT = (reducedMotion() || !E.playing || E.teacherMode) ? 99 : 0;
    E.durOverride = 0;
    E.tweens = [];
    E.goalDone = false;
    E.drag = null;
    E.dragPlot = null;
    tutor.resetBubble();
    if (j > 0) tutor.requestStage('hop');
    const b = E.sc.beats[j];
    E.waiting = Boolean(b.wait) && !E.teacherMode;
    applySets(b.set || {}, b);
    E._useBeatSubtitle = true;
    setSubtitle(b.say || '');
    clearFeedback();
    buildControls();
    updateTimeline();
    updateTelemetryBar();
    syncCanvasA11y({ immediate: true });
  }

  function enterTourCue(j, { applyCumulative = false, isStart = false } = {}) {
    if (!E.sc) return;
    const tl = getTourTimeline(E.sc.id, E.lang);
    const cues = tl.cues || [];
    if (!cues.length) return;
    const idx = Math.max(0, Math.min(cues.length - 1, j));
    const cue = cues[idx];
    const prevPhase = E.st ? E.st.phase : undefined;
    const prevMode = E.st ? E.st.mode : undefined;
    hideChapterCard();
    E.beatIdx = idx;
    E.waiting = false;
    E.durOverride = 0;
    E._explicitBeatQuiz = false;
    E._useBeatSubtitle = true;
    E.goalDone = false;
    E.tweens = [];
    E.drag = null;
    E.dragPlot = null;
    E.t = 0;
    const cueDur = Math.max(0.6, (cue.tEnd || 0) - (cue.tStart || 0));
    const tweenSpec = cue.tween ? { tween: true, dur: cueDur, tweenDur: cue.tweenDur, tweenDelay: cue.tweenDelay } : null;
    if (isStart || applyCumulative) {
      E.st = E.sc.init();
      E.snapshots = [];
      for (let k = 0; k < idx; k++) applySets(cues[k].set || {}, null);
      applySets(cue.set || {}, applyCumulative ? null : tweenSpec);
    } else {
      applySets(cue.set || {}, tweenSpec);
    }
    if (E.st && !(cue.set && Object.prototype.hasOwnProperty.call(cue.set, 'activePreset'))) {
      E.st.activePreset = null;
    }
    if (E.st && (E.st.phase !== prevPhase || E.st.mode !== prevMode)) {
      resetView({ redraw: false });
    }
    tutor.resetBubble();
    if (cue.tutorStage === 'eureka') {
      tutor.requestStage('hop');
      tutor.triggerEureka(2.0);
    } else if (cue.tutorStage) {
      tutor.requestStage(cue.tutorStage);
    } else if (idx > 0) {
      tutor.requestStage('hop');
    }
    setSubtitle(cue.subtitle || '', { instant: true });
    clearFeedback();
    buildControls(false);
    renderLabDock();
    updateTimeline();
    updateTelemetryBar();
    syncCanvasA11y({ immediate: true });
    if (tl.audioMode === 'speech' && E.voiceOn && E.playing && !E.teacherMode && !isStart && !isAnyModalOpen()) {
      const plainTxt = M.toPlainMathText(String(cue.subtitle || '').replace(/\[\[|\]\]/g, ''));
      if (plainTxt) {
        audioEngine.stop();
        audioEngine.speakFallback(plainTxt, { lang: E.lang, rate: E.speed });
      }
    }
  }

  function startScene(i, { resetMastery = false, syncUrl = true } = {}) {
    clearErr();
    hideChapterCard();
    i = Math.max(0, Math.min(SCENES.length - 1, i));
    audioEngine.stop();
    E.sceneIdx = i;
    E.sc = SCENES[i];
    E.st = E.sc.init();
    E.snapshots = [];
    E.sceneGap = 0;
    E.finished = false;
    E.tweens = [];
    E.drag = null;
    E.dragPlot = null;
    E.panDrag = null;
    E.pinchState = null;
    E.activePointers.clear();
    E.view = { zoom: 1, panX: 0, panY: 0 };
    E._lastZoomKey = '';
    E.hoverNode = null;
    E._explicitBeatQuiz = false;
    E.beatIdx = 0;
    E.waiting = false;
    E.t = 0;
    E.tourTime = 0;
    E.durOverride = 0;
    E.loopTime = 0;
    E.loopFrac = 0;
    E.loopCount = 0;
    E.activeSlider = null;
    tutor.resetScene({ autoFlyIn: true });
    E.playing = !E.teacherMode;
    if (!resetMastery) {
      upgradeMastery(E.mastery, E.sc.id, 'visited');
      saveProgress(E.mastery, E.quizAnswers);
    }
    E._useBeatSubtitle = E.tourMode;
    if (E.tourMode) {
      enterTourCue(0, { isStart: true });
      if (E.voiceOn && E.playing && !E.teacherMode) playStationVoice({ startFrac: 0 });
    } else {
      syncLabSubtitle({ force: true });
      clearFeedback();
      buildControls(false);
      updateTimeline();
    }
    updateChrome();
    syncLoopUI();
    syncCanvasA11y({ immediate: true });
    updatePlayBtn();
    if (syncUrl) syncInternalUrl();
  }

  function stepScene(delta) {
    const nextIdx = E.sceneIdx + delta;
    if (nextIdx >= 0 && nextIdx < SCENES.length) startScene(nextIdx);
  }

  function jumpToBeat(j) {
    if (E.tourMode && E.sc) {
      const tl = getTourTimeline(E.sc.id, E.lang);
      const clamped = Math.max(0, Math.min(tl.cues.length - 1, j));
      const cue = tl.cues[clamped];
      const frac = tl.durationSec > 0 ? cue.tStart / tl.durationSec : 0;
      E.tourTime = cue.tStart;
      enterTourCue(clamped, { applyCumulative: true });
      E.t = 0;
      if (tl.audioMode !== 'speech' && E.voiceOn && audioEngine.activeChannel === 'tour') {
        audioEngine.seekToFraction(frac);
        if (E.playing && !E.teacherMode && audioEngine.audio && audioEngine.audio.paused) {
          audioEngine.resume();
        }
      }
      clearFeedback();
      syncLoopUI();
      updateProgressBar();
      draw();
      return;
    }
    const n = E.sc.beats.length;
    j = Math.max(0, Math.min(n - 1, j));
    const bTarget = E.sc.beats[j];
    const nextExplicitQuiz = Boolean(!E.tourMode && j > 0 && bTarget && bTarget.ctrl && ['predict', 'q', 'q1', 'match'].includes(bTarget.ctrl));
    if (j === E.beatIdx && nextExplicitQuiz === E._explicitBeatQuiz) return;
    E._explicitBeatQuiz = nextExplicitQuiz;
    E._useBeatSubtitle = true;
    if (E.snapshots[j]) {
      enterBeat(j);
    } else {
      E.st = E.sc.init();
      E.snapshots = [];
      E.tweens = [];
      for (let k = 0; k < j; k++) applySets(E.sc.beats[k].set || {}, null);
      E.snapshots[j] = clone(E.st);
      enterBeat(j);
    }
    renderLabDock();
    clearFeedback();
  }

  function getTourFrac() {
    if (!E.sc) return 0;
    if (E.tourMode) {
      const tl = getTourTimeline(E.sc.id, E.lang);
      if (tl.audioMode !== 'speech' && E.voiceOn && audioEngine.activeChannel === 'tour') {
        const sync = audioEngine.getTourSyncSnapshot();
        if (sync.active) return Math.max(0, Math.min(1, sync.frac));
      }
      return Math.max(0, Math.min(1, E.tourTime / Math.max(0.1, tl.durationSec)));
    }
    const beats = Array.isArray(E.sc.beats) ? E.sc.beats : [];
    if (!beats.length) return 0;
    const b = beats[E.beatIdx];
    const dur = E.durOverride || (b && b.dur) || 4;
    const p = Math.min(1, Math.max(0, E.t / Math.max(0.2, Math.min(dur, 60))));
    const ws = getTourBeatWeights(E.sc);
    const total = ws.reduce((acc, v) => acc + v, 0) || 1;
    let done = 0;
    for (let i = 0; i < Math.min(E.beatIdx, ws.length); i++) done += ws[i];
    return Math.max(0, Math.min(1, (done + (ws[E.beatIdx] || 1) * p) / total));
  }

  function updateProgressBar() {
    if (!E.sc) return;
    let p = 0;
    let frac = 0;
    if (E.tourMode) {
      const tl = getTourTimeline(E.sc.id, E.lang);
      const cue = tl.cues[Math.max(0, Math.min(tl.cues.length - 1, E.beatIdx))];
      const cueDur = Math.max(0.2, ((cue && cue.tEnd) || 0) - ((cue && cue.tStart) || 0));
      p = Math.min(1, Math.max(0, E.t / cueDur));
      frac = getTourFrac();
    } else {
      const beats = Array.isArray(E.sc.beats) ? E.sc.beats : [];
      const b = beats[E.beatIdx];
      const dur = E.durOverride || (b && b.dur) || 4;
      p = Math.min(1, Math.max(0, E.t / Math.max(0.2, Math.min(dur, 60))));
      frac = Math.max(0, Math.min(1, E.loopFrac || 0));
    }
    if (E.curFill) E.curFill.style.transform = 'scaleX(' + p + ')';
    const pct = Math.max(0, Math.min(100, frac * 100));
    if (filmFillEl) filmFillEl.style.width = `${pct.toFixed(2)}%`;
    if (filmThumbEl) filmThumbEl.style.setProperty('--pct', `${pct.toFixed(2)}%`);
    if (filmProgressEl) filmProgressEl.setAttribute('aria-valuenow', String(Math.round(pct)));
    if (filmTicksEl) {
      const ticks = filmTicksEl.children;
      for (let i = 0; i < ticks.length; i++) {
        ticks[i].classList.toggle('done', E.tourMode ? (i <= E.beatIdx) : false);
      }
    }
  }

  function advance() {
    E.tweens = [];
    const sc = E.sc;
    const j = E.beatIdx;
    if (j < sc.beats.length - 1) {
      const nextJ = j + 1;
      enterBeat(nextJ);
      if (E.tourMode && E.voiceOn && !E.teacherMode && audioEngine.activeChannel === 'tour' && audioEngine.audio) {
        audioEngine.seekToFraction(beatStartFrac(sc, nextJ));
        if (audioEngine.audio.paused && E.playing) audioEngine.resume();
      }
      clearFeedback();
      return;
    }
    upgradeMastery(E.mastery, sc.id, 'understood');
    saveProgress(E.mastery, E.quizAnswers);
    renderLabDock();
    const nextIdx = E.sceneIdx + 1;
    if (nextIdx < SCENES.length) {
      E.sceneGap = 0.7;
    } else {
      E.finished = true;
      E.playing = false;
      E.waiting = false;
      audioEngine.stop();
      buildControls(true);
      updatePlayBtn();
    }
  }

  function checkGoal() {
    if (!E.waiting || !E.sc) return;
    const b = E.sc.beats[E.beatIdx];
    const it = b.wait && E.sc.ints && E.sc.ints[b.wait];
    if (it && it.goal(E.st)) completeInteraction(it);
  }

  function completeInteraction(it) {
    E.waiting = false;
    E.goalDone = true;
    tutor.triggerEureka(2.8);
    E._useBeatSubtitle = true;
    setSubtitle(it.doneSay || '');
    E.t = 0;
    E.durOverride = it.doneDur || 3.4;
    E.st.mood = 'happy';
    E.tweens = [];
    upgradeMastery(E.mastery, E.sc.id, 'understood');
    saveProgress(E.mastery, E.quizAnswers);
    updateStamps();
    clearFeedback();
    buildControls();
  }

  function skipInteraction() {
    if (!E.waiting) return;
    E.waiting = false;
    clearFeedback();
    advance();
  }

  function update(rawDt, clampedDt) {
    E.clock += clampedDt;
    tutor.step(clampedDt, { speaking: audioEngine.isSpeaking() });
    const sp = E.speed || 1;
    if (!E.st) return;

    if (E.tourMode) {
      if (E.sceneGap > 0) {
        if (E.playing && !E.teacherMode) {
          E.sceneGap -= rawDt * sp;
          if (E.sceneGap <= 0) {
            const nextIdx = (E.sceneIdx + 1) % SCENES.length;
            startScene(nextIdx);
          }
        }
        return;
      }
      E.subT += rawDt * sp;
      if (!E.playing || E.teacherMode) return;
      for (let i = E.tweens.length - 1; i >= 0; i--) {
        const tw = E.tweens[i];
        tw.t += rawDt * sp;
        const delay = tw.delay || 0;
        if (tw.t < delay) {
          E.st[tw.k] = tw.a;
          continue;
        }
        const k = Math.min(1, (tw.t - delay) / tw.d);
        const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        E.st[tw.k] = tw.a + (tw.b - tw.a) * ease;
        if (k >= 1) E.tweens.splice(i, 1);
      }
      if (E.sc && KINETIC_SCENE_IDS.has(E.sc.id) && E.st && E.st.kineticDemo !== false) {
        const cycle = E.loopDuration + E.loopHold;
        E.loopTime = (E.loopTime + rawDt * sp) % cycle;
        E.loopFrac = Math.min(1, Math.max(0, E.loopTime / E.loopDuration));
      }
      if (E._scrubbing) return;
      const tl = getTourTimeline(E.sc.id, E.lang);
      if (tl.audioMode !== 'speech' && E.voiceOn && audioEngine.activeChannel === 'tour') {
        const sync = audioEngine.getTourSyncSnapshot();
        if (sync.loading) return;
        if (sync.active && !sync.paused) {
          E.tourTime = Math.max(0, Math.min(tl.durationSec, sync.currentTime));
          const res = getTourCueAtTime(E.sc.id, E.lang, E.tourTime);
          if (res.index !== E.beatIdx) {
            enterTourCue(res.index, { applyCumulative: res.index !== E.beatIdx + 1 });
          }
          E.t = Math.max(0, E.tourTime - res.cue.tStart);
          syncLoopUI();
          if (sync.ended || (sync.duration > 0.5 && sync.currentTime >= sync.duration - 0.04)) {
            finishTourStation();
          }
          return;
        }
        if (sync.ended) {
          finishTourStation();
          return;
        }
      }
      // Monotonic silent / voice-off / autoplay-blocked fallback: never interrupts playback
      E.tourTime += rawDt * sp;
      const res = getTourCueAtTime(E.sc.id, E.lang, E.tourTime);
      if (res.index !== E.beatIdx) {
        enterTourCue(res.index, { applyCumulative: res.index !== E.beatIdx + 1 });
      }
      E.t = Math.max(0, E.tourTime - res.cue.tStart);
      syncLoopUI();
      if (E.tourTime >= tl.durationSec) {
        finishTourStation();
      }
      return;
    }

    if (E._explicitBeatQuiz) {
      E.subT += rawDt * sp;
      if (!E.playing) return;
      for (let i = E.tweens.length - 1; i >= 0; i--) {
        const tw = E.tweens[i];
        tw.t += rawDt * sp;
        const delay = tw.delay || 0;
        if (tw.t < delay) {
          E.st[tw.k] = tw.a;
          continue;
        }
        const k = Math.min(1, (tw.t - delay) / tw.d);
        const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        E.st[tw.k] = tw.a + (tw.b - tw.a) * ease;
        if (k >= 1) E.tweens.splice(i, 1);
      }
      if (E.waiting) {
        checkGoal();
        syncLoopUI();
        return;
      }
      if (E.teacherMode || E._scrubbing) return;
      const b = E.sc.beats[E.beatIdx];
      const dur = E.durOverride || (b && b.dur) || 4;
      E.t += rawDt * sp;
      if (E.t >= dur) advance();
      syncLoopUI();
      return;
    }

    // Default Free Lab Mode: never auto-switch station or overwrite user parameters; loop 0 -> 1 infinitely
    E.subT += rawDt * sp;
    if (!E.playing || E.teacherMode || E._scrubbing) return;
    const cycle = E.loopDuration + E.loopHold;
    E.loopTime += rawDt * sp;
    if (E.loopTime >= cycle) {
      E.loopTime = E.loopTime % cycle;
      E.loopCount += 1;
    }
    E.loopFrac = Math.min(1, Math.max(0, E.loopTime / E.loopDuration));
    if (E.sc && E.sc.id === 's6' && E.st && E.st.phase === 'construct' && !E.st.stepLocked) {
      const nextStep = 1 + Math.min(6, Math.floor(E.loopFrac * 7));
      if (E.st.constrStep !== nextStep) {
        E.st.constrStep = nextStep;
        if (E.sc._stepSlider) E.sc._stepSlider.set(nextStep);
        if (E.sc._syncStepCaption) E.sc._syncStepCaption(nextStep);
        else if (E.sc._stepLbl && E.sc._stepsArr) E.sc._stepLbl.textContent = E.sc._stepsArr[nextStep - 1] || '';
        updateTelemetryBar();
        syncLabSubtitle();
      }
    }
    syncLoopUI();
  }

  function updateTelemetryBar() {
    if (controlsEl && E.st) {
      controlsEl.querySelectorAll('.preset-row .seg[data-preset-id]').forEach((btn) => {
        btn.classList.toggle('on', btn.dataset.presetId === E.st.activePreset);
      });
    }
    if (dockPills2 && E.st) {
      dockPills2.querySelectorAll('.dock-pill[data-preset-id]').forEach((btn) => {
        btn.classList.toggle('on', btn.dataset.presetId === E.st.activePreset);
      });
    }
    if (E.sc && E.st) {
      if (!E._useBeatSubtitle) syncLabSubtitle();
      syncCanvasA11y({ immediate: false });
      updateTeacherCueBar();
    }
    if (!telemetryBarEl || !E.sc || !E.st) return;
    let lines = [];
    try {
      lines = typeof E.sc.getTelemetry === 'function' ? E.sc.getTelemetry(E.st, E.lang, { teacherMode: E.teacherMode }) : [];
    } catch (err) {
      showErr(err);
      return;
    }
    telemetryBarEl.innerHTML = '';
    lines.forEach((l) => {
      const item = document.createElement('div');
      item.className = 'tele-line' + (l.mono ? ' mono' : '');
      item.style.color = l.color || PAL.white;
      setMathText(item, l.t);
      telemetryBarEl.append(item);
    });
    const mNotesBtn = document.createElement('button');
    mNotesBtn.id = 'btn-mobile-open-notes';
    mNotesBtn.className = 'btn notes-mobile-btn';
    mNotesBtn.textContent = tUi('handbookBtn');
    mNotesBtn.onclick = (ev) => openHandbookModal(ev && ev.currentTarget, 'deriv');
    telemetryBarEl.append(mNotesBtn);
  }

  const api = {
    get st() { return E.st; },
    get lang() { return E.lang; },
    get teacherMode() { return E.teacherMode; },
    set(k, v) { if (E.st) E.st[k] = v; updateTelemetryBar(); },
    explore() {
      E._useBeatSubtitle = false;
      E.durOverride = 0;
      if (E.sc) {
        const prevRank = E.mastery[E.sc.id] || 'unvisited';
        const nextRank = upgradeMastery(E.mastery, E.sc.id, 'explored');
        if (nextRank !== prevRank || E.optionsOpen) renderLabDock();
      }
      updateTelemetryBar();
      syncLabSubtitle();
    },
    check() { checkGoal(); updateTelemetryBar(); },
    refresh() { buildControls(E.tourMode && E.finished); renderLabDock(); updateTelemetryBar(); },
    feedback(msg, kind) { setFeedback(msg, kind); },
    skip() { skipInteraction(); },
    jumpBeat(j) { jumpToBeat(j); },
    startScene(i) { startScene(i); },
    replayLoop() {
      E.loopTime = 0;
      E.loopFrac = 0;
      E.playing = !E.teacherMode;
      syncLoopUI();
      updatePlayBtn();
      draw();
    },
  };

  function buildControls(end = false) {
    controlsEl.innerHTML = '';
    let any = false;
    if (end && E.tourMode) {
      const row = document.createElement('div');
      row.className = 'row';
      const lbl = document.createElement('span');
      lbl.className = 'mini';
      lbl.textContent = tUi('finishedBanner');
      const b1 = document.createElement('button');
      b1.className = 'btn';
      b1.style.setProperty('--bc', 'var(--green)');
      b1.textContent = tUi('replayAll');
      b1.onclick = () => startScene(0);
      const b2 = document.createElement('button');
      b2.className = 'btn';
      b2.textContent = tUi('quizBtn');
      b2.onclick = (ev) => openQuizModal(ev && ev.currentTarget);
      row.append(lbl, b1, b2);
      controlsEl.append(row);
      any = true;
    } else if (E.sc) {
      const b = E.sc.beats[E.beatIdx];
      if (E.teacherMode) {
        const tRow = document.createElement('div');
        tRow.className = 'goalrow';
        const tag = document.createElement('span');
        tag.className = 'goaltag';
        tag.textContent = tUi('teacherOn');
        const txtNode = document.createElement('span');
        txtNode.className = 'goaltext';
        txtNode.textContent = tUi('teacherHiddenHint');
        tRow.append(tag, txtNode);
        controlsEl.append(tRow);
        any = true;
      } else if (!E.tourMode && E.waiting && b && b.wait) {
        const it = (E.sc.ints && E.sc.ints[b.wait]) || {};
        const gRow = document.createElement('div');
        gRow.className = 'goalrow';
        const tag = document.createElement('span');
        tag.className = 'goaltag';
        tag.textContent = tUi('tryTag');
        const gTxt = document.createElement('span');
        gTxt.className = 'goaltext';
        gTxt.textContent = (it.hint && (it.hint[E.lang] || it.hint.zh)) || '';
        const skBtn = document.createElement('button');
        skBtn.className = 'btn skip';
        skBtn.textContent = tUi('skipBtn');
        skBtn.onclick = () => skipInteraction();
        gRow.append(tag, gTxt, skBtn);
        controlsEl.append(gRow);
        any = true;
      }
      const useBeatCtrl = (!E.tourMode && E._explicitBeatQuiz) && b && b.ctrl && E.sc.ctrls && E.sc.ctrls[b.ctrl];
      if (useBeatCtrl) {
        try {
          const node = E.sc.ctrls[b.ctrl](api);
          if (node) { controlsEl.append(node); any = true; }
        } catch (err) { showErr(err); }
      } else if (typeof E.sc.buildLabControls === 'function') {
        try {
          const node = E.sc.buildLabControls(api);
          if (node) { controlsEl.append(node); any = true; }
        } catch (err) { showErr(err); }
      }
    }
    controlsEl.style.display = any ? '' : 'none';
    if (fbEl) fbEl.style.display = fbEl.textContent ? 'block' : 'none';
  }

  function updatePlayBtn() {
    if (playBtn) {
      const ico = E.playing ? UI_ICONS.pause : UI_ICONS.play;
      const lbl = E.playing ? tUi('pauseShort') : tUi('playShort');
      playBtn.innerHTML = `<span class="pbtn-ico">${ico}</span><span class="pbtn-txt"></span>`;
      const txtEl = playBtn.querySelector('.pbtn-txt');
      if (txtEl) txtEl.textContent = lbl;
      playBtn.setAttribute('aria-label', tUi('playPause'));
      playBtn.setAttribute('data-tip', tUi('playPause'));
      playBtn.removeAttribute('title');
    }
  }

  function updateScaleBadge() {
    if (!stageScaleEl || !E.sc || !E.st) return;
    const p = E.sc._p;
    const text = p
      ? `${tUi('scaleEqualPrefix')} ${fmtN(p.gridCellX || p.tickStepX || 1)}`
      : '';
    if (text !== E._lastScaleText) {
      E._lastScaleText = text;
      stageScaleEl.textContent = text;
    }
  }

  function hasCoordPlot() {
    return Boolean(E.sc && E.sc._p);
  }

  function updateZoomUI() {
    if (!stageZoomEl) return;
    const show = hasCoordPlot();
    stageZoomEl.hidden = !show;
    if (!show) return;
    const p = E.sc._p;
    const z = E.view.zoom;
    const pct = `${Math.round(z * 100)}%`;
    const modified = Math.abs(z - 1) > 1e-3 || Math.abs(E.view.panX) > 1e-3 || Math.abs(E.view.panY) > 1e-3;
    const needsFit = Boolean(E.sc.getContentBounds && isContentClipped(p, E.sc.getContentBounds(E.st)));
    const atMin = z <= VIEW_MIN_ZOOM + 1e-4;
    const atMax = z >= VIEW_MAX_ZOOM - 1e-4;
    const key = `${pct}|${modified ? 1 : 0}|${needsFit ? 1 : 0}|${atMin ? 1 : 0}|${atMax ? 1 : 0}|${E.mobileZoomOpen ? 1 : 0}|${E.lang}`;
    if (key === E._lastZoomKey) return;
    E._lastZoomKey = key;
    if (zoomTogglePctEl) zoomTogglePctEl.textContent = pct;
    if (zoomToggleBtn) {
      zoomToggleBtn.classList.toggle('modified', modified || needsFit);
      zoomToggleBtn.setAttribute('aria-expanded', E.mobileZoomOpen ? 'true' : 'false');
    }
    if (zoomResetBtn) {
      zoomResetBtn.textContent = pct;
      zoomResetBtn.classList.toggle('modified', modified);
    }
    if (zoomFitBtn) {
      zoomFitBtn.textContent = tUi('zoomFit');
      zoomFitBtn.classList.toggle('needs-fit', needsFit);
    }
    if (zoomOutBtn) zoomOutBtn.disabled = atMin;
    if (zoomInBtn) zoomInBtn.disabled = atMax;
  }

  function resetView({ redraw = true } = {}) {
    E.view = { zoom: 1, panX: 0, panY: 0 };
    E.panDrag = null;
    E.pinchState = null;
    E._lastZoomKey = '';
    if (redraw) draw();
  }

  function zoomBy(factor, anchorCssPt = null) {
    if (!hasCoordPlot()) return;
    const p = E.sc._p;
    const ax = anchorCssPt && Number.isFinite(anchorCssPt.x) ? anchorCssPt.x : (p.a.x + p.a.w / 2);
    const ay = anchorCssPt && Number.isFinite(anchorCssPt.y) ? anchorCssPt.y : (p.a.y + p.a.h / 2);
    E.view = zoomViewAtPoint(p, E.view, factor, ax, ay);
    draw();
  }

  function fitView() {
    if (!hasCoordPlot() || typeof E.sc.getContentBounds !== 'function') return;
    const bounds = E.sc.getContentBounds(E.st);
    E.view = normalizeView(computeFitView(E.sc._p, bounds, 0.14));
    draw();
  }

  function updateChrome() {
    if (!E.sc) return;
    kickEl.textContent = E.sc.chapter[E.lang] || E.sc.chapter.zh;
    titleEl.textContent = E.sc.title[E.lang] || E.sc.title.zh;
    renderLabDock();
    updateTelemetryBar();
  }

  function renderOptionsPopover() {
    if (!optionsPopover) return;
    const en = E.lang === 'en';
    optionsPopover.innerHTML = '';
    const title = document.createElement('div');
    title.className = 'opt-title';
    title.textContent = tUi('optionsTitle');
    optionsPopover.append(title);

    const addToggle = (id, label, on, handler) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = id;
      btn.className = 'opt-item' + (on ? ' on' : '');
      btn.setAttribute('role', 'menuitemcheckbox');
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      const spLbl = document.createElement('span');
      spLbl.textContent = label;
      const spSt = document.createElement('span');
      spSt.className = 'opt-state';
      spSt.textContent = on ? (en ? 'ON' : '開') : (en ? 'OFF' : '關');
      btn.append(spLbl, spSt);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        handler();
        renderOptionsPopover();
      });
      optionsPopover.append(btn);
    };

    const addAction = (id, label, handler, { closeAfter = false } = {}) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = id;
      btn.className = 'opt-item';
      btn.setAttribute('role', 'menuitem');
      const spLbl = document.createElement('span');
      spLbl.textContent = label;
      btn.append(spLbl);
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        handler();
        if (closeAfter) toggleOptions(false);
        else renderOptionsPopover();
      });
      optionsPopover.append(btn);
    };

    addToggle('opt-show-info', en ? 'Formula Panel' : '即時公式讀數框', E.showInfo, () => toggleInfo());
    addToggle('opt-tutor-enabled', en ? 'Darwin Mascot' : '達爾文鳥小老師', E.tutorEnabled, () => toggleTutor());
    addToggle('opt-teacher-mode', en ? 'Teacher Mode' : '教師提問模式', E.teacherMode, () => toggleTeacher());
    addToggle('opt-light-theme', tUi('optThemeLabel'), E.theme === 'light', () => applyTheme(E.theme === 'light' ? 'dark' : 'light', { persist: true, syncUrl: true }));

    const scOpts = (E.sc && typeof E.sc.getOptions === 'function')
      ? (E.sc.getOptions(E.st, E.lang, api) || [])
      : [];
    if (scOpts.length > 0) {
      const sep1 = document.createElement('div');
      sep1.className = 'opt-sep';
      optionsPopover.append(sep1);
      scOpts.forEach((opt) => {
        if (typeof opt.checked === 'boolean') {
          addToggle(opt.id || '', opt.label || '', opt.checked, () => {
            if (typeof opt.onToggle === 'function') opt.onToggle();
            syncLabSubtitle({ force: true });
            draw();
          });
        } else {
          addAction(opt.id || '', opt.label || '', () => {
            if (typeof opt.onToggle === 'function') opt.onToggle();
            if (typeof opt.action === 'function') opt.action();
            draw();
          });
        }
      });
    }

    const sep2 = document.createElement('div');
    sep2.className = 'opt-sep';
    optionsPopover.append(sep2);
    addAction('opt-reset-station', tUi('resetBtn'), () => startScene(E.sceneIdx), { closeAfter: true });
  }

  function toggleOptions(force) {
    const next = typeof force === 'boolean' ? force : !E.optionsOpen;
    E.optionsOpen = next;
    if (optionsPopover) {
      optionsPopover.hidden = !next;
      if (next) renderOptionsPopover();
    }
    if (optionsBtn) {
      optionsBtn.classList.toggle('on', next);
      optionsBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
    }
  }

  function renderLabDock() {
    const mLabels = tUi('masteryLabels');
    const roman = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];
    if (dockPills1) {
      dockPills1.innerHTML = '';
      let activeBtn = null;
      SCENES.forEach((sc, i) => {
        const rankKey = E.mastery[sc.id] || 'unvisited';
        const isCurrent = i === E.sceneIdx;
        const b = document.createElement('button');
        b.className = 'dock-pill pill-topic'
          + (isCurrent ? ' on' : '')
          + (MASTERY_RANK[rankKey] >= 3 ? ' done' : '');
        b.dataset.sceneIdx = String(i);
        b.title = `${i + 1}. ${sc.short[E.lang]} (${mLabels[rankKey]})`;
        b.onclick = () => startScene(i);
        const num = document.createElement('span');
        num.className = 'dock-num';
        num.textContent = String(i + 1);
        const lbl = document.createElement('span');
        lbl.textContent = (sc.dockTitle && (sc.dockTitle[E.lang] || sc.dockTitle.zh)) || sc.short[E.lang];
        b.append(num, lbl);
        dockPills1.append(b);
        if (isCurrent) activeBtn = b;
      });
      if (activeBtn && window.innerWidth < 860 && dockPills1.scrollWidth > dockPills1.clientWidth) {
        const targetLeft = Math.max(0, activeBtn.offsetLeft - (dockPills1.clientWidth - activeBtn.offsetWidth) / 2);
        dockPills1.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    }

    if (dockPills2) {
      dockPills2.innerHTML = '';
      const scenarios = (E.sc && (E.sc.scenarios || E.sc.presets)) || [];
      scenarios.forEach((pr, idx) => {
        const active = Boolean(E.st && E.st.activePreset === pr.id);
        const b = document.createElement('button');
        b.className = 'dock-pill pill-preset' + (active ? ' on' : '');
        b.dataset.presetId = pr.id;
        b.onclick = () => applyPreset(pr.id);
        const num = document.createElement('span');
        num.className = 'dock-num';
        num.textContent = roman[idx] || String(idx + 1);
        const lblText = (pr.label && (pr.label[E.lang] || pr.label.zh)) || pr.id;
        if (pr.pedagogy) b.title = `${pr.pedagogy} · ${lblText}`;
        const lbl = document.createElement('span');
        lbl.textContent = lblText;
        b.append(num, lbl);
        dockPills2.append(b);
      });
    }

    if (E.optionsOpen) renderOptionsPopover();

    const dTitle = E.sc && E.sc.dockTitle ? (E.sc.dockTitle[E.lang] || E.sc.dockTitle.zh) : '';
    sceneInfoEl.textContent = E.lang === 'en'
      ? `Station ${E.sceneIdx + 1}/${SCENES.length}${dTitle ? ` · ${dTitle}` : ''}`
      : `第 ${E.sceneIdx + 1}／${SCENES.length} 站${dTitle ? ` · ${dTitle}` : ''}`;
  }
  const updateStamps = renderLabDock;

  function updateTimeline() {
    timelineEl.innerHTML = '';
    E.curFill = null;
    if (!E.sc) return;
    if (E.tourMode) {
      const tl = getTourTimeline(E.sc.id, E.lang);
      const cues = tl.cues || [];
      cues.forEach((cue, i) => {
        const inner = document.createElement('div');
        inner.className = 'tfill';
        const seg = document.createElement('button');
        seg.className = 'tseg' + (i < E.beatIdx ? ' done' : i === E.beatIdx ? ' cur' : '');
        const cleanTxt = String(cue.subtitle || '').replace(/\[\[|\]\]/g, '');
        seg.title = cue.cueLabel ? `${cue.cueLabel} — ${cleanTxt.slice(0, 44)}` : cleanTxt.slice(0, 48);
        seg.setAttribute('aria-label', cue.cueLabel ? `${i + 1}. ${cue.cueLabel}` : `${E.lang === 'en' ? 'Step' : '第'} ${i + 1}`);
        seg.onclick = () => { if (!E._scrubbing) jumpToBeat(i); };
        seg.append(inner);
        if (i === E.beatIdx) E.curFill = inner;
        timelineEl.append(seg);
      });
      if (filmTicksEl) {
        filmTicksEl.textContent = '';
        const dur = Math.max(0.1, tl.durationSec);
        for (let i = 1; i < cues.length; i++) {
          const tick = document.createElement('i');
          tick.style.left = `${((cues[i].tStart / dur) * 100).toFixed(2)}%`;
          if (i <= E.beatIdx) tick.className = 'done';
          filmTicksEl.append(tick);
        }
      }
      return;
    }
    E.sc.beats.forEach((b, i) => {
      const inner = document.createElement('div');
      inner.className = 'tfill';
      const seg = document.createElement('button');
      seg.className = 'tseg' + (i < E.beatIdx ? ' done' : i === E.beatIdx ? ' cur' : '');
      const sayStr = typeof b.say === 'string' ? b.say : (b.say && (b.say[E.lang] || b.say.zh)) || '';
      seg.title = sayStr.slice(0, 42);
      seg.setAttribute('aria-label', `${E.lang === 'en' ? 'Step' : '第'} ${i + 1}`);
      seg.onclick = () => { if (!E._scrubbing) jumpToBeat(i); };
      seg.append(inner);
      if (i === E.beatIdx) E.curFill = inner;
      timelineEl.append(seg);
    });
    if (filmTicksEl) {
      filmTicksEl.textContent = '';
      const beats = E.sc.beats || [];
      for (let i = 1; i < beats.length; i++) {
        const tick = document.createElement('i');
        tick.style.left = `${(beatStartFrac(E.sc, i) * 100).toFixed(2)}%`;
        filmTicksEl.append(tick);
      }
    }
  }

  function stepBeat(d) {
    if (E.tourMode && E.sc) {
      const tl = getTourTimeline(E.sc.id, E.lang);
      const j = E.beatIdx + d;
      if (j < 0) {
        startScene((E.sceneIdx - 1 + SCENES.length) % SCENES.length);
        return;
      }
      if (j >= tl.cues.length) {
        startScene((E.sceneIdx + 1) % SCENES.length);
        return;
      }
      jumpToBeat(j);
      return;
    }
    let j = E.beatIdx + d;
    if (j < 0) {
      if (E.sceneIdx > 0) startScene(E.sceneIdx - 1);
      return;
    }
    if (j >= E.sc.beats.length) {
      if (E.sceneIdx + 1 < SCENES.length) startScene(E.sceneIdx + 1);
      else {
        E.waiting = false;
        E.playing = false;
        advance();
      }
      return;
    }
    if (d === 1 && j === E.beatIdx + 1) {
      E.tweens = [];
      advance();
      return;
    }
    jumpToBeat(j);
  }

  /* ---------- Language, Theatre, Teacher Mode & SessionStateStack ---------- */
  function setLanguage(nextLang) {
    const clean = nextLang === 'en' ? 'en' : 'zh';
    if (E.lang === clean) return;
    const prevTourFrac = E.tourMode ? getTourFrac() : 0;
    E.lang = clean;
    saveProgress(E.mastery, E.quizAnswers, { lang: E.lang });
    syncHtmlLang();
    // Preserve exact E.sceneIdx, E.beatIdx, E.loopFrac, and E.st!
    updateChrome();
    if (E.tourMode && E.sc) {
      const newTl = getTourTimeline(E.sc.id, E.lang);
      E.tourTime = prevTourFrac * newTl.durationSec;
      const res = getTourCueAtTime(E.sc.id, E.lang, E.tourTime);
      enterTourCue(res.index, { applyCumulative: true });
      E.t = Math.max(0, E.tourTime - res.cue.tStart);
      if (E.voiceOn && E.playing && !E.teacherMode) playStationVoice({ startFrac: prevTourFrac });
      syncLoopUI();
      updateProgressBar();
    } else if (!E._useBeatSubtitle) {
      syncLabSubtitle({ force: true });
      buildControls(false);
      updateTimeline();
    } else {
      const b = E.sc && E.sc.beats && E.sc.beats[E.beatIdx];
      if (b) setSubtitle(b.say || '');
      buildControls(false);
      updateTimeline();
    }
    syncCanvasA11y({ immediate: true });
    if (handbookModal && handbookModal.classList.contains('open')) renderHandbookModal();
    if (quizModal && quizModal.classList.contains('open')) renderQuizModal();
    syncInternalUrl();
  }

  function toggleTheatre(force) {
    const next = typeof force === 'boolean' ? force : !E.theatreMode;
    E.theatreMode = next;
    document.body.classList.toggle('theatre-mode', next);
    if (next) {
      E.mobileDrawerOpen = false;
      tutor.resetBubble();
    }
    $('drawer-panel').classList.toggle('open', E.mobileDrawerOpen);
    syncHtmlLang();
    requestAnimationFrame(resize);
  }

  function setConsoleMode(mode, { redraw = true } = {}) {
    const clean = (mode === 'sliders' || mode === 'hidden') ? mode : 'full';
    E.consoleMode = clean;
    document.body.dataset.consoleMode = clean;
    if (consoleModeBtn) {
      const iconName = clean === 'sliders' ? 'consoleSliders' : (clean === 'hidden' ? 'consoleHidden' : 'consoleFull');
      const tipTxt = clean === 'sliders'
        ? tUi('consoleTipToHidden')
        : (clean === 'hidden' ? tUi('consoleTipToFull') : tUi('consoleTipToSliders'));
      setIconBtn(consoleModeBtn, iconName, null, tipTxt, { ariaLabel: tipTxt });
      consoleModeBtn.classList.toggle('on', clean !== 'full');
      consoleModeBtn.setAttribute('aria-pressed', clean !== 'full' ? 'true' : 'false');
    }
    if (redraw) requestAnimationFrame(resize);
  }

  function cycleConsoleMode() {
    if (E.theatreMode) return;
    const next = E.consoleMode === 'full' ? 'sliders' : (E.consoleMode === 'sliders' ? 'hidden' : 'full');
    setConsoleMode(next, { redraw: true });
  }

  function toggleTeacher(force) {
    const next = typeof force === 'boolean' ? force : !E.teacherMode;
    if (next && !E.teacherMode) {
      stack.push('teacher', { playing: E.playing, waiting: E.waiting });
      E.playing = false;
      E.waiting = false;
      audioEngine.stop();
    } else if (!next && E.teacherMode) {
      const snap = stack.pop('teacher');
      if (snap) {
        E.playing = snap.playing;
        E.waiting = E.tourMode ? false : snap.waiting;
      }
    }
    E.teacherMode = next;
    if (next && E.sc && E.sc.id === 's2' && E.st) {
      E.st.teacherShowLocus = false;
    }
    syncHtmlLang();
    buildControls(E.tourMode ? false : E.finished);
    updateTelemetryBar();
    if (E.tourMode && E.sc) {
      const res = getTourCueAtTime(E.sc.id, E.lang, E.tourTime);
      setSubtitle(res.cue.subtitle || '', { instant: true });
      if (!E.teacherMode && E.voiceOn && E.playing) playStationVoice({ startFrac: getTourFrac() });
    } else if (!E._useBeatSubtitle) {
      syncLabSubtitle({ force: true });
    } else {
      const b = E.sc && E.sc.beats && E.sc.beats[E.beatIdx];
      if (b) setSubtitle(b.say || '');
    }
    syncCanvasA11y({ immediate: true });
    updateTeacherCueBar();
    updatePlayBtn();
    renderQuizModal();
    if (handbookModal && handbookModal.classList.contains('open')) renderHandbookModal();
    draw();
  }

  function toggleVoice(force) {
    const next = typeof force === 'boolean' ? force : !E.voiceOn;
    E.voiceOn = next;
    audioEngine.setVoiceEnabled(next);
    if (next) playStationVoice({ startFrac: E.tourMode ? getTourFrac() : 0 });
    else audioEngine.stop();
    syncHtmlLang();
  }

  function toggleTutor(force) {
    const next = typeof force === 'boolean' ? force : !E.tutorEnabled;
    E.tutorEnabled = next;
    if (!next) {
      tutor.resetBubble();
      if (audioEngine.activeChannel === 'tutor') audioEngine.stop();
    } else {
      tutor.requestStage('pop-in');
    }
    syncHtmlLang();
    renderLabDock();
    draw();
  }

  function syncLoopUI() {
    const tl = (E.tourMode && E.sc) ? getTourTimeline(E.sc.id, E.lang) : null;
    const inTour = Boolean(tl && tl.cues && tl.cues.length > 0);
    const frac = inTour ? getTourFrac() : Math.max(0, Math.min(1, E.loopFrac || 0));
    const pctFloat = frac * 100;
    const pctRound = Math.round(pctFloat);
    if (loopScrub) {
      loopScrub.value = pctFloat.toFixed(1);
      loopScrub.style.setProperty('--pct', `${pctFloat.toFixed(1)}%`);
    }
    if (loopBadge) {
      if (inTour) {
        const curCue = tl.cues[Math.max(0, Math.min(tl.cues.length - 1, E.beatIdx))];
        const lbl = (curCue && curCue.cueLabel) || '';
        loopBadge.textContent = E.lang === 'en'
          ? `${tUi('tourLoopPrefix')} · ${E.beatIdx + 1}/${tl.cues.length}${lbl ? ` · ${lbl}` : ''} · ${pctRound}%`
          : `${tUi('tourLoopPrefix')} · 第 ${E.beatIdx + 1}/${tl.cues.length} 拍${lbl ? ` · ${lbl}` : ''} · ${pctRound}%`;
      } else {
        loopBadge.textContent = E.lang === 'en'
          ? `${tUi('loopPrefix')} · #${E.loopCount + 1} · ${pctRound}%`
          : `${tUi('loopPrefix')} · 第 ${E.loopCount + 1} 輪 · ${pctRound}%`;
      }
    }
  }

  function scrubToFrac(frac, { fromUser = true } = {}) {
    const clean = Math.max(0, Math.min(1, Number(frac) || 0));
    if (!E.sc) return;
    if (E.tourMode) {
      const tl = getTourTimeline(E.sc.id, E.lang);
      E.tourTime = clean * tl.durationSec;
      const res = getTourCueAtTime(E.sc.id, E.lang, E.tourTime);
      enterTourCue(res.index, { applyCumulative: true });
      E.tweens = [];
      E.t = Math.max(0, E.tourTime - res.cue.tStart);
      E.subT = 99;
      if (tl.audioMode !== 'speech' && E.voiceOn && audioEngine.activeChannel === 'tour') {
        audioEngine.seekToFraction(clean);
        if (E.playing && !E.teacherMode && audioEngine.audio && audioEngine.audio.paused) {
          audioEngine.resume();
        }
      }
      syncLoopUI();
      updateProgressBar();
      draw();
      return;
    }

    E.loopFrac = clean;
    E.loopTime = clean * E.loopDuration;
    if (fromUser) {
      E.activeSlider = null;
      E._useBeatSubtitle = false;
      if (E.sc && KINETIC_SCENE_IDS.has(E.sc.id) && E.st && !(E.sc.id === 's2' && E.st.phase === 'q') && E.st.kineticDemo === false) {
        E.st.kineticDemo = true;
        E.sc._syncKineticBtn?.();
      }
      if (E.sc && E.sc.id === 's6' && E.st && E.st.phase === 'construct') {
        E.st.stepLocked = false;
      }
    }
    if (E.sc && E.sc.id === 's6' && E.st && E.st.phase === 'construct' && !E.st.stepLocked) {
      const nextStep = 1 + Math.min(6, Math.floor(clean * 7));
      if (E.st.constrStep !== nextStep) {
        E.st.constrStep = nextStep;
        if (E.sc._stepSlider) E.sc._stepSlider.set(nextStep);
        if (E.sc._syncStepCaption) E.sc._syncStepCaption(nextStep);
        else if (E.sc._stepLbl && E.sc._stepsArr) E.sc._stepLbl.textContent = E.sc._stepsArr[nextStep - 1] || '';
        updateTelemetryBar();
        syncLabSubtitle();
      }
    }
    syncLoopUI();
    updateProgressBar();
    draw();
    if (!E._useBeatSubtitle) {
      syncLabSubtitle({ force: true });
      syncCanvasA11y({ immediate: false });
    }
  }

  function setLoopFrac(f) {
    scrubToFrac(f, { fromUser: false });
  }

  function toggleInfo(force) {
    const next = typeof force === 'boolean' ? force : !E.showInfo;
    E.showInfo = next;
    if (window.innerWidth < 860) {
      E.mobileDrawerOpen = next;
      const dp = $('drawer-panel');
      if (dp) dp.classList.toggle('open', next);
    }
    syncHtmlLang();
    renderLabDock();
    draw();
  }

  function toggleTour(force) {
    const next = typeof force === 'boolean' ? force : !E.tourMode;
    if (next === E.tourMode) {
      if (tourBarEl) tourBarEl.hidden = !next;
      syncHtmlLang();
      return;
    }
    if (next) {
      stack.push('tour', {
        sceneIdx: E.sceneIdx,
        st: clone(E.st),
        playing: E.playing,
        loopFrac: E.loopFrac,
        loopTime: E.loopTime,
        loopCount: E.loopCount,
        voiceOn: E.voiceOn,
        consoleMode: E.consoleMode,
      });
      E.tourMode = true;
      E.tourTime = 0;
      E.activeSlider = null;
      E._explicitBeatQuiz = false;
      E._useBeatSubtitle = true;
      if (tourBarEl) tourBarEl.hidden = false;
      document.body.classList.add('tour-cinema');
      setConsoleMode('hidden', { redraw: true });
      E.st = E.sc.init();
      E.snapshots = [];
      E.finished = false;
      E.waiting = false;
      E.sceneGap = 0;
      E.playing = !E.teacherMode;
      enterTourCue(0, { isStart: true });
      tutor.requestStage('fly-in', { forceAuto: true });
      E.voiceOn = true;
      audioEngine.setVoiceEnabled(true);
      if (E.playing && !E.teacherMode) playStationVoice({ startFrac: 0 });
      syncHtmlLang();
      updateChrome();
      updatePlayBtn();
      draw();
      return;
    }
    E.tourMode = false;
    E.tourTime = 0;
    E.activeSlider = null;
    E._explicitBeatQuiz = false;
    E._useBeatSubtitle = false;
    if (tourBarEl) tourBarEl.hidden = true;
    document.body.classList.remove('tour-cinema');
    hideChapterCard();
    audioEngine.stop();
    const snap = stack.pop('tour');
    if (snap) {
      E.sceneIdx = snap.sceneIdx;
      E.sc = SCENES[snap.sceneIdx];
      E.st = clone(snap.st);
      E.playing = snap.playing;
      E.loopFrac = snap.loopFrac != null ? snap.loopFrac : 0;
      E.loopTime = snap.loopTime != null ? snap.loopTime : 0;
      E.loopCount = snap.loopCount != null ? snap.loopCount : 0;
      E.voiceOn = Boolean(snap.voiceOn);
      audioEngine.setVoiceEnabled(E.voiceOn);
      setConsoleMode(snap.consoleMode || 'full', { redraw: true });
    } else {
      setConsoleMode('full', { redraw: true });
    }
    E.waiting = false;
    E.finished = false;
    E.tweens = [];
    E.sceneGap = 0;
    E.durOverride = 0;
    E.beatIdx = 0;
    syncLabSubtitle({ force: true });
    syncCanvasA11y({ immediate: true });
    clearFeedback();
    syncHtmlLang();
    updateChrome();
    buildControls(false);
    updatePlayBtn();
    syncLoopUI();
    draw();
  }

  /* ---------- Modals (Quiz + Unified 4-Tab Handbook) with SessionStateStack & Focus Trap ---------- */
  const quizModal = $('quiz-modal');

  function getActiveModal() {
    if (quizModal && quizModal.classList.contains('open')) return quizModal;
    if (handbookModal && handbookModal.classList.contains('open')) return handbookModal;
    return null;
  }

  function getFocusable(modalEl) {
    if (!modalEl) return [];
    const selector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(modalEl.querySelectorAll(selector)).filter((el) => el.offsetParent !== null);
  }

  function focusPreferredModalEl(modalEl) {
    if (!modalEl) return;
    const preferred = modalEl.querySelector('#btn-quiz-close, #btn-handbook-close');
    if (preferred && !preferred.disabled && preferred.offsetParent !== null) {
      preferred.focus({ preventScroll: true });
      return;
    }
    const items = getFocusable(modalEl);
    const card = modalEl.querySelector('.modal-card');
    if (items.length > 0) items[0].focus({ preventScroll: true });
    else if (card) card.focus({ preventScroll: true });
  }

  function captureModalOpener(explicitEl, fallbackId) {
    if (explicitEl && explicitEl.isConnected) {
      _modalOpenerEl = explicitEl;
      return;
    }
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest('.modal')) {
      _modalOpenerEl = active;
      return;
    }
    if (fallbackId) {
      const fb = $(fallbackId);
      if (fb && fb.isConnected) _modalOpenerEl = fb;
    }
  }

  function ensureFocusInModal(modalEl) {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    if (modalEl.contains(document.activeElement)) return;
    focusPreferredModalEl(modalEl);
  }

  function activateModalFocus(modalEl) {
    if (!_modalOpenerEl && document.activeElement && document.activeElement !== document.body && (!modalEl || !modalEl.contains(document.activeElement))) {
      _modalOpenerEl = document.activeElement;
    }
    if (appEl) {
      appEl.inert = true;
      appEl.setAttribute('aria-hidden', 'true');
    }
    focusPreferredModalEl(modalEl);
  }

  function releaseModalFocus() {
    const nextOpen = getActiveModal();
    if (nextOpen) {
      ensureFocusInModal(nextOpen);
      return;
    }
    if (appEl) {
      appEl.inert = false;
      appEl.removeAttribute('aria-hidden');
    }
    if (_modalOpenerEl && _modalOpenerEl.isConnected && typeof _modalOpenerEl.focus === 'function') {
      try { _modalOpenerEl.focus({ preventScroll: true }); } catch (_) {}
    }
    _modalOpenerEl = null;
  }

  function locusModeToTypeNo(mode) {
    if (mode === 'circle' || mode === 'diameter') return 1;
    if (mode === 'parallel') return 2;
    if (mode === 'midline') return 3;
    if (mode === 'angle') return 5;
    if (mode === 'parabola') return 6;
    return 4;
  }

  function stopGlossaryMiniLoop() {
    if (typeof E._stopMiniLoop === 'function') {
      try { E._stopMiniLoop(); } catch (_) { /* noop */ }
      E._stopMiniLoop = null;
    }
  }

  const HANDBOOK_TABS = ['deriv', 'cards', 'glossary', 'handbook'];

  function openHandbookModal(openerEl = null, tab = null) {
    if (!handbookModal) return;
    if (E.optionsOpen) toggleOptions(false);
    captureModalOpener(openerEl, 'btn-handbook');
    if (!stack.has('handbook')) {
      stack.push('handbook', { playing: E.playing });
    }
    E.playing = false;
    audioEngine.stop();
    updatePlayBtn();
    if (tab && HANDBOOK_TABS.includes(tab)) E.handbookTab = tab;
    else if (E.teacherMode && !tab) E.handbookTab = 'handbook';
    if (E.sc && E.sc.id === 's2' && E.st) {
      E.notesLocusType = locusModeToTypeNo(E.st.mode);
    }
    renderHandbookModal();
    handbookModal.classList.add('open');
    handbookModal.setAttribute('aria-hidden', 'false');
    activateModalFocus(handbookModal);
    if (E.handbookTab === 'glossary' && handbookBodyEl) {
      const qRefWrap = handbookBodyEl.querySelector('#locus-quick-ref');
      if (qRefWrap) {
        stopGlossaryMiniLoop();
        E._stopMiniLoop = startMiniLocusLoop(qRefWrap);
      }
    }
  }

  function closeHandbookModal() {
    stopGlossaryMiniLoop();
    if (!handbookModal) return;
    handbookModal.classList.remove('open');
    handbookModal.setAttribute('aria-hidden', 'true');
    const snap = stack.pop('handbook');
    if (snap) {
      E.playing = snap.playing;
      updatePlayBtn();
    }
    releaseModalFocus();
  }

  function renderHandbookDerivTab(body, l) {
    const note = STATION_NOTES[E.sc.id] || STATION_NOTES.s0;
    const clGrid = document.createElement('div');
    clGrid.className = 'notes-cl-grid';
    [
      [tUi('notesCondLabel'), note.condition[l] || note.condition.zh, ''],
      [tUi('notesResultLabel'), note.result[l] || note.result.zh, ' result'],
    ].forEach(([lbl, txtVal, extraCls]) => {
      const card = document.createElement('div');
      card.className = 'notes-cl-card' + extraCls;
      const k = document.createElement('span');
      k.className = 'notes-cl-k';
      k.textContent = lbl;
      const pp = document.createElement('p');
      setRichMathText(pp, txtVal, { italicVars: false });
      card.append(k, pp);
      clGrid.append(card);
    });
    body.append(clGrid);

    if (Array.isArray(note.formulas) && note.formulas.length) {
      const eqStrip = document.createElement('div');
      eqStrip.className = 'notes-eq-strip';
      note.formulas.forEach((f) => {
        const item = document.createElement('div');
        item.className = 'notes-eq-item';
        const fl = document.createElement('span');
        fl.className = 'notes-eq-lbl';
        fl.textContent = (f.label && (f.label[l] || f.label.zh)) || tUi('notesEqLabel');
        const fv = document.createElement('span');
        fv.className = 'notes-eq-val';
        const exprVal = f.expr && typeof f.expr === 'object' ? (f.expr[l] || f.expr.zh || '') : f.expr;
        setRichMathText(fv, exprVal, { italicVars: true });
        item.append(fl, fv);
        eqStrip.append(item);
      });
      body.append(eqStrip);
    }

    if (Array.isArray(note.steps) && note.steps.length) {
      const sh = document.createElement('h3');
      sh.className = 'p-heading';
      sh.textContent = tUi('notesStepsTitle');
      body.append(sh);
      note.steps.forEach((stItem) => {
        const card = document.createElement('div');
        card.className = 'notes-step-card';
        const h4 = document.createElement('h4');
        setRichMathText(h4, stItem.h[l] || stItem.h.zh, { italicVars: false });
        const pp = document.createElement('p');
        setRichMathText(pp, stItem.body[l] || stItem.body.zh, { italicVars: false });
        card.append(h4, pp);
        if (stItem.formula) {
          const fm = document.createElement('div');
          fm.className = 'notes-formula';
          setRichMathText(fm, stItem.formula, { italicVars: true });
          card.append(fm);
        }
        if (stItem.warn) {
          const wn = document.createElement('div');
          wn.className = 'notes-warn';
          setRichMathText(wn, `⚠ ${stItem.warn[l] || stItem.warn.zh}`, { italicVars: false });
          card.append(wn);
        }
        body.append(card);
      });
    }

    const sideGrid = document.createElement('div');
    sideGrid.className = 'notes-side-grid';
    const exCard = document.createElement('div');
    exCard.className = 'notes-exam-card';
    const exH = document.createElement('h4');
    exH.textContent = `◎ ${tUi('notesExamTitle')}`;
    const exUl = document.createElement('ul');
    ((note.examTips && (note.examTips[l] || note.examTips.zh)) || []).forEach((t) => {
      const li = document.createElement('li');
      setRichMathText(li, t, { italicVars: false });
      exUl.append(li);
    });
    exCard.append(exH, exUl);

    const trCard = document.createElement('div');
    trCard.className = 'notes-trap-card';
    const trH = document.createElement('h4');
    trH.textContent = `! ${tUi('notesTrapTitle')}`;
    const trUl = document.createElement('ul');
    ((note.traps && (note.traps[l] || note.traps.zh)) || []).forEach((t) => {
      const li = document.createElement('li');
      setRichMathText(li, t, { italicVars: false });
      trUl.append(li);
    });
    trCard.append(trH, trUl);
    sideGrid.append(exCard, trCard);
    body.append(sideGrid);
  }

  function renderHandbookTeacherTab(body, l) {
    const hb = TEACHER_HANDBOOK[E.sc.id] || TEACHER_HANDBOOK.s0;
    const fHead = document.createElement('h3');
    fHead.className = 'p-heading';
    fHead.textContent = tUi('hbFlowTitle');
    body.append(fHead);

    const flowGrid = document.createElement('div');
    flowGrid.className = 'hb-grid';
    (hb.flow || []).forEach((seg) => {
      const card = document.createElement('div');
      card.className = 'hb-card';
      const h4 = document.createElement('h4');
      h4.textContent = `${seg.t} · ${(seg.h && (seg.h[l] || seg.h.zh)) || ''}`;
      const pp = document.createElement('p');
      pp.textContent = (seg.p && (seg.p[l] || seg.p.zh)) || '';
      card.append(h4, pp);
      flowGrid.append(card);
    });
    body.append(flowGrid);

    const bHead = document.createElement('h3');
    bHead.className = 'p-heading';
    bHead.textContent = tUi('hbBoardTitle');
    const boardPre = document.createElement('pre');
    boardPre.className = 'hb-board';
    setRichMathText(boardPre, hb.board || '', { italicVars: false });
    body.append(bHead, boardPre);

    const tHead = document.createElement('h3');
    tHead.className = 'p-heading';
    tHead.textContent = tUi('hbTrapsTitle');
    const tList = document.createElement('ul');
    tList.className = 'hb-traps';
    ((hb.traps && (hb.traps[l] || hb.traps.zh)) || []).forEach((txtItem) => {
      const li = document.createElement('li');
      setRichMathText(li, txtItem, { italicVars: false });
      tList.append(li);
    });
    body.append(tHead, tList);

    const eHead = document.createElement('h3');
    eHead.className = 'p-heading';
    eHead.textContent = tUi('hbExitTitle');
    const exitGrid = document.createElement('div');
    exitGrid.className = 'hb-exit-grid';
    (hb.exits || []).forEach((ex) => {
      const card = document.createElement('div');
      card.className = 'hb-exit-card';
      const b = document.createElement('b');
      b.textContent = ex.q || '';
      const qTxt = document.createElement('div');
      setRichMathText(qTxt, (ex.body && (ex.body[l] || ex.body.zh)) || '', { italicVars: false });
      const ans = document.createElement('span');
      ans.className = 'hb-exit-ans';
      setRichMathText(ans, `${l === 'en' ? 'Ans: ' : '答案：'}${(ex.ans && (ex.ans[l] || ex.ans.zh)) || ''}`, { italicVars: false });
      card.append(b, qTxt, ans);
      exitGrid.append(card);
    });
    body.append(eHead, exitGrid);

    const disc = document.createElement('p');
    disc.className = 'mini';
    disc.style.marginTop = '10px';
    disc.textContent = tUi('hbDisclaimer');
    body.append(disc);
  }

  function renderHandbookCardsTab(body, lKey) {
    const dseSec = document.createElement('section');
    dseSec.id = 'dse-locus-cards';
    const dseHead = document.createElement('h3');
    dseHead.className = 'p-heading';
    dseHead.textContent = tUi('dseCardsTitle');
    const dseSub = document.createElement('p');
    dseSub.className = 'mini';
    dseSub.style.margin = '0 0 8px';
    dseSub.textContent = tUi('dseCardsSub');

    const famChips = document.createElement('div');
    famChips.className = 'dse-fam-chips';
    [
      ['all', tUi('dseFilterAll')],
      ['bisector', tUi('dseFilterBisector')],
      ['circle', tUi('dseFilterCircle')],
      ['angle', tUi('dseFilterAngle')],
      ['mid', tUi('dseFilterMid')],
    ].forEach(([famKey, label]) => {
      const chip = document.createElement('button');
      chip.className = 'seg' + (E.dseCardFam === famKey ? ' on' : '');
      chip.dataset.dseFam = famKey;
      chip.textContent = label;
      chip.onclick = () => {
        E.dseCardFam = famKey;
        renderHandbookModal();
      };
      famChips.append(chip);
    });

    const cardsGrid = document.createElement('div');
    cardsGrid.className = 'dse-cards-grid';
    DSE_LOCUS_CARDS
      .filter((card) => E.dseCardFam === 'all' || card.fam === E.dseCardFam)
      .forEach((card) => {
        const elCard = document.createElement('article');
        elCard.className = 'dse-card';
        elCard.dataset.dseCard = card.id;
        elCard.dataset.dseFam = card.fam;

        const hd = document.createElement('div');
        hd.className = 'dse-card-head';
        const yr = document.createElement('span');
        yr.className = 'dse-card-yr';
        yr.textContent = card.year;
        const pq = document.createElement('span');
        pq.className = 'dse-card-pq';
        pq.textContent = `${card.paper} ${card.qno}`;
        const famBadge = document.createElement('span');
        famBadge.className = `dse-card-fam ${card.fam}`;
        famBadge.textContent = (card.famLabel && (card.famLabel[lKey] || card.famLabel.zh)) || card.fam;
        hd.append(yr, pq, famBadge);

        const cond = document.createElement('div');
        cond.className = 'dse-card-cond';
        setRichMathText(cond, (card.cond && (card.cond[lKey] || card.cond.zh)) || '', { italicVars: false });

        const ans = document.createElement('div');
        ans.className = 'dse-card-ans';
        setRichMathText(ans, `${lKey === 'en' ? 'Ans: ' : '答案：'}${(card.answer && (card.answer[lKey] || card.answer.zh)) || ''}`, { italicVars: false });

        elCard.append(hd, cond, ans);

        const isOpen = Boolean(E.dseCardOpen && E.dseCardOpen[card.id]);
        if (isOpen) {
          const pRows = card.proofRows && (card.proofRows[lKey] || card.proofRows.zh);
          if (Array.isArray(pRows) && pRows.length > 0) {
            elCard.append(renderProofSheet({ rows: pRows, listClass: 'dse-card-steps' }));
          } else {
            const ol = document.createElement('ol');
            ol.className = 'dse-card-steps';
            ((card.steps && (card.steps[lKey] || card.steps.zh)) || []).forEach((stLine) => {
              const li = document.createElement('li');
              setRichMathText(li, stLine, { italicVars: false });
              ol.append(li);
            });
            elCard.append(ol);
          }
          const src = document.createElement('div');
          src.className = 'mini';
          src.textContent = (card.source && (card.source[lKey] || card.source.zh)) || '';
          elCard.append(src);
        }

        if (E.teacherMode && card.teacher) {
          const tNote = document.createElement('div');
          tNote.className = 'dse-card-teacher';
          setRichMathText(tNote, card.teacher[lKey] || card.teacher.zh || '', { italicVars: false });
          elCard.append(tNote);
        }

        const acts = document.createElement('div');
        acts.className = 'dse-card-acts';
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'seg';
        toggleBtn.dataset.dseToggle = card.id;
        toggleBtn.textContent = isOpen ? tUi('dseHideSteps') : tUi('dseShowSteps');
        toggleBtn.onclick = () => {
          E.dseCardOpen[card.id] = !isOpen;
          renderHandbookModal();
        };
        acts.append(toggleBtn);
        if (card.jumpTarget) {
          const jmpBtn = document.createElement('button');
          jmpBtn.className = 'seg on';
          jmpBtn.dataset.dseJump = card.jumpTarget.presetId;
          jmpBtn.textContent = tUi('dseJumpLab');
          jmpBtn.onclick = () => {
            closeHandbookModal();
            startScene(card.jumpTarget.sceneIdx != null ? card.jumpTarget.sceneIdx : findSceneIdxForPreset(card.jumpTarget.presetId));
            if (card.jumpTarget.presetId) applyPreset(card.jumpTarget.presetId);
            draw();
          };
          acts.append(jmpBtn);
        }
        elCard.append(acts);
        cardsGrid.append(elCard);
      });

    dseSec.append(dseHead, dseSub, famChips, cardsGrid);
    body.append(dseSec);
  }

  function renderHandbookGlossaryTab(body) {
    const gGrid = document.createElement('div');
    gGrid.className = 'glossary-grid';
    GLOSSARY.forEach((g) => {
      const card = document.createElement('div');
      card.className = 'g-card';
      card.innerHTML = `<div class="g-zh">${g.zh}</div><div class="g-en">${g.en}</div>`;
      gGrid.append(card);
    });

    const qRefWrap = document.createElement('section');
    qRefWrap.id = 'locus-quick-ref';
    qRefWrap.className = 'locus-ref-wrap';

    const miniTitle = document.createElement('h3');
    miniTitle.className = 'p-heading';
    miniTitle.textContent = tUi('locusMiniTitle');
    const miniGrid = document.createElement('div');
    miniGrid.className = 'locus-mini-grid';
    const miniNames = {
      1: { zh: '圓', en: 'Circle' },
      2: { zh: '一對平行線', en: '2 Parallel Lines' },
      3: { zh: '中線', en: 'Midline' },
      4: { zh: '垂直平分線', en: 'Perp. Bisector' },
      5: { zh: '角平分線', en: 'Angle Bisectors' },
      6: { zh: '拋物線', en: 'Parabola' },
    };
    LOCUS_QUICK_REF.forEach((entry) => {
      const card = document.createElement('div');
      card.className = 'locus-mini-card';
      const cv = document.createElement('canvas');
      cv.className = 'locus-mini-canvas';
      cv.dataset.mini = String(entry.typeNo);
      cv.setAttribute('aria-hidden', 'true');
      const meta = document.createElement('div');
      meta.className = 'locus-mini-meta';
      const top = document.createElement('div');
      top.className = 'locus-mini-top';
      const no = document.createElement('span');
      no.className = 'locus-mini-no';
      no.textContent = `0${entry.typeNo}`;
      const tg = document.createElement('span');
      tg.className = 'locus-ref-tag';
      tg.style.marginTop = '0';
      tg.textContent = E.lang === 'en' ? entry.tagEn : entry.tagZh;
      top.append(no, tg);
      const nm = document.createElement('div');
      nm.className = 'locus-mini-title';
      nm.textContent = E.lang === 'en' ? miniNames[entry.typeNo].en : miniNames[entry.typeNo].zh;
      const eq = document.createElement('div');
      eq.className = 'locus-mini-eq';
      eq.textContent = entry.eq && typeof entry.eq === 'object' ? (entry.eq[E.lang === 'en' ? 'en' : 'zh'] || entry.eq.zh || '') : entry.eq;
      const go = document.createElement('button');
      go.className = 'seg locus-mini-go';
      go.dataset.miniPreset = entry.presetId;
      go.textContent = `${tUi('locusTestBtn')} →`;
      go.onclick = () => {
        closeHandbookModal();
        const sIdx = entry.stationIdx != null ? entry.stationIdx : (entry.sceneIdx != null ? entry.sceneIdx : findSceneIdxForPreset(entry.presetId));
        startScene(sIdx);
        applyPreset(entry.presetId);
        draw();
      };
      meta.append(top, nm, eq, go);
      card.append(cv, meta);
      miniGrid.append(card);
    });

    const qRefTitle = document.createElement('h3');
    qRefTitle.className = 'p-heading';
    qRefTitle.textContent = tUi('locusQuickRefTitle');
    const qRefHead = document.createElement('div');
    qRefHead.className = 'locus-ref-head';
    ['locusColCond', 'locusColShape', 'locusColEq', 'locusTestBtn'].forEach((k) => {
      const sp = document.createElement('span');
      sp.textContent = tUi(k);
      qRefHead.append(sp);
    });
    const qRefList = document.createElement('div');
    qRefList.className = 'locus-ref-list';
    LOCUS_QUICK_REF.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'locus-ref-row';

      const cCol = document.createElement('div');
      cCol.className = 'locus-ref-cell';
      const condEl = document.createElement('div');
      condEl.className = 'locus-ref-cond';
      condEl.textContent = `${entry.typeNo}. ${E.lang === 'en' ? entry.condEn : entry.condZh}`;
      const tagEl = document.createElement('span');
      tagEl.className = 'locus-ref-tag';
      tagEl.textContent = E.lang === 'en' ? entry.tagEn : entry.tagZh;
      cCol.append(condEl, tagEl);

      const sCol = document.createElement('div');
      sCol.className = 'locus-ref-cell';
      const shapeEl = document.createElement('div');
      shapeEl.textContent = E.lang === 'en' ? entry.shapeEn : entry.shapeZh;
      const trapEl = document.createElement('div');
      trapEl.className = 'locus-ref-trap';
      trapEl.textContent = E.lang === 'en' ? entry.trapEn : entry.trapZh;
      sCol.append(shapeEl, trapEl);

      const eCol = document.createElement('div');
      eCol.className = 'locus-ref-cell mono';
      eCol.textContent = entry.eq && typeof entry.eq === 'object' ? (entry.eq[E.lang === 'en' ? 'en' : 'zh'] || entry.eq.zh || '') : entry.eq;

      const actCol = document.createElement('div');
      actCol.className = 'locus-ref-act';
      const tryBtn = document.createElement('button');
      tryBtn.className = 'seg';
      tryBtn.dataset.locusPreset = entry.presetId;
      tryBtn.textContent = tUi('locusTestBtn');
      tryBtn.onclick = () => {
        closeHandbookModal();
        const sIdx = entry.stationIdx != null ? entry.stationIdx : (entry.sceneIdx != null ? entry.sceneIdx : findSceneIdxForPreset(entry.presetId));
        startScene(sIdx);
        applyPreset(entry.presetId);
        draw();
      };
      actCol.append(tryBtn);

      row.append(cCol, sCol, eCol, actCol);
      qRefList.append(row);
    });
    qRefWrap.append(miniTitle, miniGrid, qRefTitle, qRefHead, qRefList);

    const pTitle = document.createElement('h3');
    pTitle.className = 'p-heading';
    pTitle.textContent = tUi('pastPaperTitle');

    const pList = document.createElement('div');
    pList.className = 'paper-list';
    PAST_PAPER_SLOTS.forEach((slot) => {
      const row = document.createElement('div');
      row.className = 'p-row';
      const types = E.lang === 'en' ? slot.typesEn : slot.typesZh;
      const head = document.createElement('div');
      head.className = 'p-head';
      const titleSpan = document.createElement('span');
      const statusKey = slot.verifiedStatus === 'verified' ? 'verified'
        : (slot.verifiedStatus === 'intro' ? 'intro' : 'pending');
      const statusUiKey = statusKey === 'verified' ? 'paperStatusVerified'
        : (statusKey === 'intro' ? 'paperStatusIntro' : 'paperStatusPending');
      const statusBadge = document.createElement('span');
      statusBadge.className = `p-status ${statusKey}`;
      statusBadge.textContent = tUi(statusUiKey);
      titleSpan.innerHTML = `<strong>${slot.id.toUpperCase()}</strong> · ${slot.paperTags.join(' · ')}`;
      titleSpan.append(' ', statusBadge);
      const goBtn = document.createElement('button');
      goBtn.className = 'seg';
      goBtn.textContent = tUi('jumpStationShort');
      goBtn.onclick = () => {
        closeHandbookModal();
        startScene(slot.stationIdx);
        draw();
      };
      head.append(titleSpan, goBtn);
      const typeEl = document.createElement('div');
      typeEl.className = 'p-types';
      typeEl.textContent = types;
      const refEl = document.createElement('div');
      refEl.className = 'p-refs';
      setMathText(
        refEl,
        (slot.verifiedRefs && typeof slot.verifiedRefs === 'object')
          ? (slot.verifiedRefs[E.lang] || slot.verifiedRefs.zh || '')
          : (slot.verifiedRefs || '')
      );
      row.append(head, typeEl, refEl);
      pList.append(row);
    });

    body.append(gGrid, qRefWrap, pTitle, pList);
    if (handbookModal && handbookModal.classList.contains('open')) {
      E._stopMiniLoop = startMiniLocusLoop(qRefWrap);
    }
  }

  function renderHandbookModal() {
    if (!handbookBodyEl || !E.sc) return;
    stopGlossaryMiniLoop();
    const lKey = E.lang === 'en' ? 'en' : 'zh';
    if (handbookTitleEl) handbookTitleEl.textContent = tUi('handbookTitle');
    if (handbookCloseBtn) handbookCloseBtn.textContent = tUi('handbookClose');

    if (handbookTabsEl) {
      handbookTabsEl.innerHTML = '';
      [
        ['deriv', tUi('handbookTabDeriv')],
        ['cards', tUi('handbookTabCards')],
        ['glossary', tUi('handbookTabGlossary')],
        ['handbook', tUi('handbookTabTeacher')],
      ].forEach(([tabKey, label]) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = 'hb-tab' + (E.handbookTab === tabKey ? ' on' : '');
        tb.setAttribute('role', 'tab');
        tb.setAttribute('aria-selected', E.handbookTab === tabKey ? 'true' : 'false');
        tb.dataset.hbTab = tabKey;
        tb.textContent = label;
        tb.onclick = () => {
          E.handbookTab = tabKey;
          renderHandbookModal();
        };
        handbookTabsEl.append(tb);
      });
    }

    handbookBodyEl.textContent = '';
    if (E.handbookTab === 'deriv') renderHandbookDerivTab(handbookBodyEl, lKey);
    else if (E.handbookTab === 'cards') renderHandbookCardsTab(handbookBodyEl, lKey);
    else if (E.handbookTab === 'glossary') renderHandbookGlossaryTab(handbookBodyEl);
    else renderHandbookTeacherTab(handbookBodyEl, lKey);

    if (handbookModal && handbookModal.classList.contains('open')) ensureFocusInModal(handbookModal);
  }

  const openNotesModal = (el) => openHandbookModal(el, 'deriv');
  const closeNotesModal = () => closeHandbookModal();
  const openGlossaryModal = (el) => openHandbookModal(el, 'glossary');
  const closeGlossaryModal = () => closeHandbookModal();

  function openQuizModal(openerEl = null) {
    captureModalOpener(openerEl, 'btn-quiz');
    if (!stack.has('quiz')) {
      stack.push('quiz', {
        sceneIdx: E.sceneIdx,
        beatIdx: E.beatIdx,
        st: clone(E.st),
        playing: E.playing,
        finished: E.finished,
      });
    }
    E.playing = false;
    audioEngine.stop();
    updatePlayBtn();
    renderQuizModal();
    quizModal.classList.add('open');
    quizModal.setAttribute('aria-hidden', 'false');
    activateModalFocus(quizModal);
  }

  function closeQuizModal({ restore = true } = {}) {
    E.quizStickyIdx = null;
    quizModal.classList.remove('open');
    quizModal.setAttribute('aria-hidden', 'true');
    const snap = stack.pop('quiz');
    if (restore && snap) {
      E.sceneIdx = snap.sceneIdx;
      E.sc = SCENES[snap.sceneIdx];
      E.st = clone(snap.st);
      E.beatIdx = snap.beatIdx;
      E.playing = snap.playing;
      E.finished = snap.finished;
      E._explicitBeatQuiz = Boolean(!E.tourMode && E.beatIdx > 0 && E.sc.beats[E.beatIdx] && E.sc.beats[E.beatIdx].ctrl && ['predict', 'q', 'q1', 'match'].includes(E.sc.beats[E.beatIdx].ctrl));
      updateChrome();
      updateTimeline();
      const b = E.sc.beats[E.beatIdx];
      setSubtitle((b && b.say) || '');
      buildControls(E.tourMode && E.finished);
      updatePlayBtn();
    }
    releaseModalFocus();
  }

  function retryWrongQuiz() {
    E.quizStickyIdx = null;
    let firstCleared = -1;
    QUIZ_BANK.forEach((q, idx) => {
      const ans = E.quizAnswers[idx];
      if (ans != null && ans !== q.ans) {
        E.quizAnswers[idx] = null;
        E.quizPicked[idx] = null;
        E.quizRevealed[idx] = false;
        if (firstCleared < 0) firstCleared = idx;
      }
    });
    if (firstCleared >= 0) {
      E.quizIndex = firstCleared;
      E.quizFilter = 'todo';
      E.quizView = 'question';
      E.quizTab = 'mc';
    }
    saveProgress(E.mastery, E.quizAnswers);
    renderQuizModal();
  }

  function renderLongQuestionsTab(container, lang) {
    const l = lang === 'en' ? 'en' : 'zh';
    const guide = document.createElement('div');
    guide.className = 'lq-guide';
    guide.textContent = tUi('longGuide');
    container.append(guide);

    const list = document.createElement('div');
    list.className = 'lq-list';

    LONG_QUESTIONS.forEach((lq, idx) => {
      const card = document.createElement('article');
      card.className = 'lq-card';
      card.dataset.lqId = lq.id;

      const head = document.createElement('div');
      head.className = 'lq-head';
      const titleSpan = document.createElement('span');
      titleSpan.className = 'lq-title';
      titleSpan.textContent = `${String(idx + 1).padStart(2, '0')} · ${lq.label[l] || lq.label.zh}`;
      const badges = document.createElement('div');
      badges.className = 'lq-badges';
      const mkBadge = document.createElement('span');
      mkBadge.className = 'q-badge';
      mkBadge.textContent = `${lq.level} · ${lq.marks} ${l === 'en' ? 'marks' : '分'}`;
      const verBadge = document.createElement('span');
      verBadge.className = lq.verifiedKind === 'system' ? 'lq-badge-sys' : 'lq-badge-dse';
      verBadge.textContent = lq.verifiedKind === 'system' ? tUi('longVerifiedSys') : tUi('longVerifiedDse');
      badges.append(mkBadge, verBadge);
      head.append(titleSpan, badges);
      card.append(head);

      const stem = document.createElement('p');
      stem.className = 'lq-stem';
      setRichMathText(stem, lq.stem[l] || lq.stem.zh, { italicVars: false });
      card.append(stem);

      const partsWrap = document.createElement('div');
      partsWrap.className = 'lq-parts';
      lq.parts.forEach((pt) => {
        const pr = document.createElement('div');
        pr.className = 'lq-part-row';
        const ptTxt = document.createElement('span');
        setRichMathText(ptTxt, `${pt.label} ${pt.text[l] || pt.text.zh}`, { italicVars: false });
        const ptMk = document.createElement('span');
        ptMk.className = 'lq-marks';
        ptMk.textContent = `(${pt.marks} ${l === 'en' ? (pt.marks === 1 ? 'mark' : 'marks') : '分'})`;
        pr.append(ptTxt, ptMk);
        partsWrap.append(pr);
      });
      card.append(partsWrap);

      if (lq.figureId) {
        const figData = renderQuestionFigure(lq.figureId, l, E.theme);
        const fig = document.createElement('figure');
        fig.className = 'q-figure';
        fig.innerHTML = `${figData.svg}<figcaption>${figData.caption}</figcaption>`;
        card.append(fig);
      }

      const actions = document.createElement('div');
      actions.className = 'lq-actions';

      const hintOpen = Boolean(E.longHintOpen[idx]);
      const hintBtn = document.createElement('button');
      hintBtn.id = `lq-hint-${lq.id}`;
      hintBtn.className = 'btn' + (hintOpen ? ' on' : '');
      hintBtn.dataset.lqAct = 'hint';
      hintBtn.style.setProperty('--bc', 'var(--amber)');
      setBtnIconLabel(hintBtn, 'hint', hintOpen ? tUi('quizHintHideBtn') : tUi('quizHintBtn'));
      hintBtn.onclick = () => {
        E.longHintOpen[idx] = !E.longHintOpen[idx];
        renderQuizModal();
      };

      const ansOpen = Boolean(E.longAnsOpen[idx]);
      const ansBtn = document.createElement('button');
      ansBtn.id = `lq-ans-${lq.id}`;
      ansBtn.className = 'btn' + (ansOpen ? ' on' : '');
      ansBtn.dataset.lqAct = 'answer';
      ansBtn.style.setProperty('--bc', 'var(--gold)');
      ansBtn.textContent = ansOpen ? tUi('longHideAnsBtn') : tUi('longShowAnsBtn');
      ansBtn.onclick = () => {
        E.longAnsOpen[idx] = !E.longAnsOpen[idx];
        renderQuizModal();
      };

      const jumpBtn = document.createElement('button');
      jumpBtn.className = 'btn';
      jumpBtn.dataset.lqAct = 'jump';
      jumpBtn.style.setProperty('--bc', 'var(--cyan)');
      jumpBtn.textContent = tUi('longJumpBtn');
      jumpBtn.onclick = () => {
        closeQuizModal({ restore: false });
        startScene(lq.stationIdx);
        const targetScene = SCENES[lq.stationIdx];
        if (targetScene && targetScene.presets && lq.presetId) {
          const pr = targetScene.presets.find((p) => p.id === lq.presetId);
          if (pr) {
            Object.assign(E.st, pr.vals);
            E.st.activePreset = pr.id;
          }
        }
        if (lq.overrides && typeof lq.overrides === 'object') {
          Object.assign(E.st, lq.overrides);
          E.st.activePreset = null;
        }
        E._useBeatSubtitle = false;
        buildControls();
        renderLabDock();
        updateTelemetryBar();
        syncLabSubtitle({ force: true });
        syncCanvasA11y({ immediate: true });
        draw();
      };

      actions.append(hintBtn, ansBtn, jumpBtn);
      card.append(actions);

      if (hintOpen) {
        const hBox = document.createElement('div');
        hBox.className = 'q-hint';
        setRichMathText(hBox, lq.hint[l] || lq.hint.zh, { italicVars: false });
        card.append(hBox);
      }

      if (ansOpen) {
        const aBox = document.createElement('div');
        aBox.className = 'lq-ans';
        if (E.teacherMode) {
          const tMsg = document.createElement('div');
          tMsg.textContent = tUi('teacherHiddenAnswer');
          aBox.append(tMsg);
        } else {
          const sum = document.createElement('div');
          sum.className = 'lq-ans-sum';
          setRichMathText(sum, lq.answerSummary[l] || lq.answerSummary.zh, { italicVars: false });
          aBox.append(sum);
          const pParts = lq.proofParts && (lq.proofParts[l] || lq.proofParts.zh);
          if (Array.isArray(pParts) && pParts.length > 0) {
            aBox.append(renderProofSheet({ parts: pParts, listClass: 'lq-steps' }));
          } else {
            const ol = document.createElement('ol');
            ol.className = 'lq-steps';
            (lq.steps[l] || lq.steps.zh || []).forEach((stLine) => {
              const li = document.createElement('li');
              setRichMathText(li, stLine, { italicVars: false });
              ol.append(li);
            });
            aBox.append(ol);
          }
          const mPts = lq.markingPoints && (lq.markingPoints[l] || lq.markingPoints.zh);
          if (Array.isArray(mPts) && mPts.length > 0) {
            const mBox = document.createElement('div');
            mBox.className = 'q-marking';
            const mTitle = document.createElement('b');
            mTitle.textContent = tUi('quizMarkingLabel');
            mBox.append(mTitle);
            mPts.forEach((pt) => {
              const row = document.createElement('div');
              setRichMathText(row, `• ${pt}`, { italicVars: false });
              mBox.append(row);
            });
            aBox.append(mBox);
          }
        }
        card.append(aBox);
      }

      list.append(card);
    });

    container.append(list);
  }

  function renderQuizModal() {
    const container = $('quiz-body');
    if (!container) return;
    const lang = E.lang;
    const wrongIndices = [];
    const todoIndices = [];
    let totalScore = 0;
    QUIZ_BANK.forEach((q, idx) => {
      const a = E.quizAnswers[idx];
      if (a == null) todoIndices.push(idx);
      else if (a === q.ans) totalScore++;
      else wrongIndices.push(idx);
    });

    $('quiz-title').textContent = tUi('quizTitle');
    $('quiz-score').textContent = `${tUi('quizScorePrefix')}: ${totalScore} / ${QUIZ_BANK.length}`;
    $('btn-quiz-close').textContent = tUi('quizClose');

    container.innerHTML = '';

    // Top mode tabs: MC (24) vs Paper 1 Long Questions (5)
    const tabBar = document.createElement('div');
    tabBar.className = 'quiz-tabs';
    [
      ['mc', tUi('quizTabMc')],
      ['long', tUi('quizTabLong')],
    ].forEach(([tk, lbl]) => {
      const tb = document.createElement('button');
      tb.className = 'quiz-tab' + (E.quizTab === tk ? ' on' : '');
      tb.dataset.quizTab = tk;
      tb.textContent = lbl;
      tb.onclick = () => {
        E.quizTab = tk;
        renderQuizModal();
      };
      tabBar.append(tb);
    });
    container.append(tabBar);

    if (E.quizTab === 'long') {
      renderLongQuestionsTab(container, lang);
      ensureFocusInModal(quizModal);
      return;
    }

    // Filter + Diagnostic Report toolbar
    const filterBar = document.createElement('div');
    filterBar.className = 'q-filter';
    [
      ['all', `${tUi('quizFilterAll')} (${QUIZ_BANK.length})`],
      ['wrong', `${tUi('quizFilterWrong')} (${wrongIndices.length})`],
      ['todo', `${tUi('quizFilterTodo')} (${todoIndices.length})`],
    ].forEach(([fk, label]) => {
      const b = document.createElement('button');
      b.className = 'btn' + (E.quizView === 'question' && E.quizFilter === fk ? ' on' : '');
      b.dataset.quizFilter = fk;
      b.textContent = label;
      b.onclick = () => {
        E.quizStickyIdx = null;
        E.quizView = 'question';
        E.quizFilter = fk;
        renderQuizModal();
      };
      filterBar.append(b);
    });

    const reportBtn = document.createElement('button');
    reportBtn.id = 'btn-quiz-report';
    reportBtn.className = 'btn' + (E.quizView === 'report' ? ' on' : '');
    reportBtn.style.setProperty('--bc', 'var(--violet)');
    reportBtn.textContent = E.quizView === 'report' ? tUi('quizBackBtn') : tUi('quizReportBtn');
    reportBtn.onclick = () => {
      E.quizStickyIdx = null;
      E.quizView = E.quizView === 'report' ? 'question' : 'report';
      renderQuizModal();
    };
    filterBar.append(reportBtn);

    const retryBtn = document.createElement('button');
    retryBtn.id = 'btn-quiz-retry-wrong';
    retryBtn.className = 'btn';
    retryBtn.style.setProperty('--bc', 'var(--pink)');
    retryBtn.textContent = tUi('quizRetryWrong');
    retryBtn.disabled = wrongIndices.length === 0;
    retryBtn.onclick = () => retryWrongQuiz();
    filterBar.append(retryBtn);

    container.append(filterBar);

    if (E.quizView === 'report') {
      const fItems = QUIZ_BANK.map((q, i) => ({ q, i })).filter(({ q }) => (q.level || 'F') === 'F');
      const nfItems = QUIZ_BANK.map((q, i) => ({ q, i })).filter(({ q }) => q.level === 'NF');
      const fOk = fItems.filter(({ q, i }) => E.quizAnswers[i] === q.ans).length;
      const nfOk = nfItems.filter(({ q, i }) => E.quizAnswers[i] === q.ans).length;
      const answeredCount = QUIZ_BANK.length - todoIndices.length;

      const grid = document.createElement('div');
      grid.className = 'q-report-grid';
      [
        [lang === 'en' ? 'Answered / Score' : '已答／總分', `${totalScore} / ${QUIZ_BANK.length} (${answeredCount} ${lang === 'en' ? 'done' : '已完成'})`],
        [lang === 'en' ? 'Foundation (F)' : '基礎課程 (F)', `${fOk} / ${fItems.length}`],
        [lang === 'en' ? 'Non-Foundation (NF)' : '非基礎課程 (NF)', `${nfOk} / ${nfItems.length}`],
      ].forEach(([lbl, val]) => {
        const card = document.createElement('div');
        card.className = 'q-stat';
        const lSpan = document.createElement('span');
        lSpan.textContent = lbl;
        const bEl = document.createElement('b');
        bEl.textContent = val;
        card.append(lSpan, bEl);
        grid.append(card);
      });

      const stList = document.createElement('div');
      stList.className = 'q-st-list';
      const byStation = new Map();
      QUIZ_BANK.forEach((q, idx) => {
        if (!byStation.has(q.stationIdx)) byStation.set(q.stationIdx, []);
        byStation.get(q.stationIdx).push({ q, idx });
      });
      [...byStation.entries()]
        .sort((a, b) => a[0] - b[0])
        .forEach(([stIdx, entries]) => {
          const sc = SCENES[stIdx];
          const okC = entries.filter(({ q, idx }) => E.quizAnswers[idx] === q.ans).length;
          const badC = entries.filter(({ q, idx }) => E.quizAnswers[idx] != null && E.quizAnswers[idx] !== q.ans).length;
          const row = document.createElement('div');
          row.className = 'q-st-row';
          const title = document.createElement('span');
          const chap = sc && (sc.chapter[lang] || sc.chapter.zh);
          const sh = sc && (sc.short[lang] || sc.short.zh);
          title.textContent = sc ? (chap === sh ? chap : `${chap} · ${sh}`) : `Station ${stIdx}`;
          const stat = document.createElement('span');
          stat.style.color = badC > 0 ? 'var(--pink)' : 'var(--green)';
          stat.textContent = `${okC} / ${entries.length}` + (badC > 0 ? ` (${badC} ${lang === 'en' ? 'wrong' : '錯'})` : '');
          const jmp = document.createElement('button');
          jmp.className = 'btn';
          jmp.style.padding = '3px 10px';
          jmp.style.fontSize = '11.5px';
          jmp.textContent = tUi('jumpStationShort');
          jmp.onclick = () => { closeQuizModal({ restore: false }); startScene(stIdx); };
          row.append(title, stat, jmp);
          stList.append(row);
        });
      container.append(grid, stList);
      ensureFocusInModal(quizModal);
      return;
    }

    const baseIndices = E.quizFilter === 'wrong'
      ? wrongIndices
      : (E.quizFilter === 'todo' ? todoIndices : QUIZ_BANK.map((_, i) => i));
    const visibleIndices = (E.quizStickyIdx != null && !baseIndices.includes(E.quizStickyIdx))
      ? [...baseIndices, E.quizStickyIdx].sort((a, b) => a - b)
      : baseIndices;

    if (visibleIndices.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'q-empty-msg';
      empty.textContent = E.quizFilter === 'wrong' ? tUi('quizNoWrong') : tUi('quizNoTodo');
      const backAll = document.createElement('button');
      backAll.id = 'btn-quiz-back-all';
      backAll.className = 'btn';
      backAll.textContent = tUi('quizBackAllBtn');
      backAll.onclick = () => { E.quizStickyIdx = null; E.quizFilter = 'all'; renderQuizModal(); };
      container.append(empty, backAll);
      ensureFocusInModal(quizModal);
      return;
    }

    if (!visibleIndices.includes(E.quizIndex)) E.quizIndex = visibleIndices[0];
    const item = QUIZ_BANK[E.quizIndex];
    const qData = item[lang] || item.zh;
    const chosen = E.quizAnswers[E.quizIndex];
    const picked = E.quizPicked[E.quizIndex];
    const revealed = E.quizRevealed[E.quizIndex] || (!E.teacherMode && chosen != null);

    const dots = document.createElement('div');
    dots.className = 'q-dots';
    visibleIndices.forEach((idx) => {
      const q = QUIZ_BANK[idx];
      const d = document.createElement('button');
      d.className = 'q-dot' + (idx === E.quizIndex ? ' cur' : '') + (E.quizAnswers[idx] != null ? (E.quizAnswers[idx] === q.ans ? ' ok' : ' bad') : '');
      d.textContent = String(idx + 1);
      d.onclick = () => { E.quizStickyIdx = null; E.quizIndex = idx; renderQuizModal(); };
      dots.append(d);
    });

    const qText = document.createElement('div');
    qText.className = 'q-prompt';
    const qMain = document.createElement('span');
    setRichMathText(qMain, qData.q + (item.sourceBadge ? ` [${item.sourceBadge}]` : ''), { italicVars: false });
    const qBadge = document.createElement('span');
    qBadge.className = 'q-badge';
    qBadge.textContent = `${item.level || 'F'} · ${item.marks || '1A'}`;
    qText.append(qMain, qBadge);

    let figEl = null;
    if (item.figureId) {
      const figData = renderQuestionFigure(item.figureId, lang, E.theme);
      figEl = document.createElement('figure');
      figEl.className = 'q-figure';
      figEl.innerHTML = `${figData.svg}<figcaption>${figData.caption}</figcaption>`;
    }

    const optsWrap = document.createElement('div');
    optsWrap.className = 'q-opts';
    qData.opts.forEach((optText, i) => {
      const btn = document.createElement('button');
      let cls = 'btn q-opt';
      if (chosen == null && picked === i) cls += ' q-picked';
      if (chosen === i) cls += ' on';
      if (revealed) {
        if (i === item.ans) cls += ' q-right';
        else if (chosen === i) cls += ' q-wrong';
      }
      btn.className = cls;
      setRichMathText(btn, `${String.fromCharCode(65 + i)}. ${optText}`, { italicVars: false });
      btn.onclick = () => {
        if (E.quizAnswers[E.quizIndex] == null) {
          E.quizPicked[E.quizIndex] = i;
          renderQuizModal();
        }
      };
      optsWrap.append(btn);
    });

    const attemptRow = document.createElement('div');
    attemptRow.className = 'q-attempt-bar';

    const itemHint = item.hint && (item.hint[lang] || item.hint.zh);
    let hintBox = null;
    if (itemHint) {
      const hintBtn = document.createElement('button');
      hintBtn.id = 'btn-quiz-hint';
      hintBtn.className = 'btn' + (E.quizHintOpen[E.quizIndex] ? ' on' : '');
      hintBtn.style.setProperty('--bc', 'var(--amber)');
      setBtnIconLabel(hintBtn, 'hint', E.quizHintOpen[E.quizIndex] ? tUi('quizHintHideBtn') : tUi('quizHintBtn'));
      hintBtn.onclick = () => {
        E.quizHintOpen[E.quizIndex] = !E.quizHintOpen[E.quizIndex];
        renderQuizModal();
      };
      attemptRow.append(hintBtn);
      if (E.quizHintOpen[E.quizIndex]) {
        hintBox = document.createElement('div');
        hintBox.className = 'q-hint';
        setRichMathText(hintBox, itemHint, { italicVars: false });
      }
    }

    if (chosen == null) {
      const checkBtn = document.createElement('button');
      checkBtn.id = 'btn-quiz-check';
      checkBtn.className = 'btn' + (picked != null ? ' on' : '');
      checkBtn.style.setProperty('--bc', 'var(--gold)');
      checkBtn.textContent = tUi('quizCheckBtn');
      checkBtn.disabled = picked == null;
      checkBtn.onclick = () => {
        if (picked == null) return;
        E.quizAnswers[E.quizIndex] = picked;
        if (!E.teacherMode) E.quizRevealed[E.quizIndex] = true;
        E.quizStickyIdx = E.quizIndex;
        const targetScene = SCENES[item.stationIdx];
        if (targetScene) {
          upgradeMastery(E.mastery, targetScene.id, picked === item.ans ? 'mastered' : 'applied');
          updateStamps();
        }
        saveProgress(E.mastery, E.quizAnswers);
        renderQuizModal();
      };
      attemptRow.append(checkBtn);
    } else if (revealed) {
      const retryOneBtn = document.createElement('button');
      retryOneBtn.id = 'btn-quiz-retry-one';
      retryOneBtn.className = 'btn';
      retryOneBtn.style.setProperty('--bc', 'var(--violet)');
      retryOneBtn.textContent = tUi('quizRetryOneBtn');
      retryOneBtn.onclick = () => {
        E.quizAnswers[E.quizIndex] = null;
        E.quizPicked[E.quizIndex] = null;
        E.quizRevealed[E.quizIndex] = false;
        E.quizStickyIdx = null;
        saveProgress(E.mastery, E.quizAnswers);
        renderQuizModal();
      };
      attemptRow.append(retryOneBtn);
    }

    const attemptMsg = document.createElement('span');
    const ansLetter = String.fromCharCode(65 + item.ans);
    if (chosen == null && picked == null) {
      attemptMsg.className = 'q-attempt-msg';
      attemptMsg.textContent = tUi('quizPickPrompt');
    } else if (chosen == null && picked != null) {
      attemptMsg.className = 'q-attempt-msg picked';
      attemptMsg.textContent = tUi('quizPickedPrompt').replace('{k}', String.fromCharCode(65 + picked));
    } else if (chosen === item.ans) {
      attemptMsg.className = 'q-attempt-msg ok';
      attemptMsg.textContent = tUi('quizCorrectMsg').replace('{a}', ansLetter);
    } else {
      attemptMsg.className = 'q-attempt-msg bad';
      attemptMsg.textContent = tUi('quizWrongMsg')
        .replace('{s}', String.fromCharCode(65 + chosen))
        .replace('{a}', ansLetter);
    }
    attemptRow.append(attemptMsg);

    let expBox = null;
    if (E.teacherMode && !E.quizRevealed[E.quizIndex]) {
      expBox = document.createElement('div');
      expBox.className = 'q-explain';
      const topRow = document.createElement('div');
      topRow.className = 'q-exp-top';
      const hint = document.createElement('span');
      hint.textContent = tUi('teacherHiddenAnswer');
      const revBtn = document.createElement('button');
      revBtn.className = 'btn';
      revBtn.textContent = tUi('revealBtn');
      revBtn.onclick = () => { E.quizRevealed[E.quizIndex] = true; renderQuizModal(); };
      topRow.append(hint, revBtn);
      expBox.append(topRow);
    } else if (revealed) {
      expBox = document.createElement('div');
      expBox.className = 'q-explain';
      const pRows = item.proofRows && (item.proofRows[lang] || item.proofRows.zh);
      if (Array.isArray(pRows) && pRows.length > 0) {
        expBox.append(renderProofSheet({ rows: pRows, listClass: 'mc-proof-steps' }));
      } else {
        const expTop = document.createElement('div');
        expTop.className = 'q-exp-top';
        setRichMathText(expTop, qData.explain, { italicVars: false });
        expBox.append(expTop);
      }
      const pts = item.markingPoints && (item.markingPoints[lang] || item.markingPoints.zh);
      if (pts && pts.length) {
        const mkBox = document.createElement('div');
        mkBox.className = 'q-marking';
        const mkTitle = document.createElement('div');
        mkTitle.className = 'q-marking-title';
        mkTitle.textContent = `${tUi('quizMarkingLabel')} (${item.marks || '1A'})`;
        const ul = document.createElement('ul');
        pts.forEach((pt) => {
          const li = document.createElement('li');
          setRichMathText(li, pt, { italicVars: false });
          ul.append(li);
        });
        mkBox.append(mkTitle, ul);
        expBox.append(mkBox);
      }
    }

    const pos = visibleIndices.indexOf(E.quizIndex);
    const navRow = document.createElement('div');
    navRow.className = 'q-nav';
    const prevQ = document.createElement('button');
    prevQ.className = 'btn';
    prevQ.textContent = '←';
    prevQ.disabled = pos <= 0;
    prevQ.onclick = () => { if (pos > 0) { E.quizStickyIdx = null; E.quizIndex = visibleIndices[pos - 1]; renderQuizModal(); } };

    const jumpBtn = document.createElement('button');
    jumpBtn.className = 'btn';
    jumpBtn.dataset.quizAction = 'jump';
    jumpBtn.style.setProperty('--bc', 'var(--cyan)');
    jumpBtn.textContent = tUi('quizJumpBtn');
    jumpBtn.onclick = () => {
      closeQuizModal({ restore: false });
      startScene(item.stationIdx);
      if (item.beatIdx != null) jumpToBeat(item.beatIdx);
      const targetScene = SCENES[item.stationIdx];
      if (targetScene && targetScene.presets && item.presetId) {
        const pr = targetScene.presets.find((p) => p.id === item.presetId);
        if (pr) {
          Object.assign(E.st, pr.vals);
          E.st.activePreset = pr.id;
          buildControls();
          updateTelemetryBar();
        }
      }
      draw();
    };

    const nextQ = document.createElement('button');
    nextQ.className = 'btn';
    nextQ.textContent = '→';
    nextQ.disabled = pos >= visibleIndices.length - 1;
    nextQ.onclick = () => { if (pos < visibleIndices.length - 1) { E.quizStickyIdx = null; E.quizIndex = visibleIndices[pos + 1]; renderQuizModal(); } };

    navRow.append(prevQ, jumpBtn, nextQ);
    container.append(dots, qText);
    if (figEl) container.append(figEl);
    container.append(optsWrap, attemptRow);
    if (hintBox) container.append(hintBox);
    if (expBox) container.append(expBox);
    container.append(navRow);
    ensureFocusInModal(quizModal);
  }

  /* ---------- Pointer Events with setPointerCapture ---------- */
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (VW / Math.max(1, r.width)),
      y: (e.clientY - r.top) * (VH / Math.max(1, r.height)),
    };
  }
  if (zoomToggleBtn && stageZoomEl) {
    zoomToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      E.mobileZoomOpen = !E.mobileZoomOpen;
      stageZoomEl.classList.toggle('zoom-open', E.mobileZoomOpen);
      zoomToggleBtn.setAttribute('aria-expanded', E.mobileZoomOpen ? 'true' : 'false');
      E._lastZoomKey = '';
      updateZoomUI();
    });
    document.addEventListener('click', (e) => {
      if (!E.mobileZoomOpen) return;
      if (stageZoomEl.contains(e.target)) return;
      E.mobileZoomOpen = false;
      stageZoomEl.classList.remove('zoom-open');
      zoomToggleBtn.setAttribute('aria-expanded', 'false');
      E._lastZoomKey = '';
      updateZoomUI();
    });
  }
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => zoomBy(1 / 1.25));
  if (zoomInBtn) zoomInBtn.addEventListener('click', () => zoomBy(1.25));
  if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => resetView());
  if (zoomFitBtn) zoomFitBtn.addEventListener('click', () => fitView());

  canvas.addEventListener('wheel', (e) => {
    if (!hasCoordPlot()) return;
    const q = pos(e);
    const p = E.sc._p;
    const insidePlot = q.x >= p.a.x - 4 && q.x <= p.a.x + p.a.w + 4 && q.y >= p.a.y - 4 && q.y <= p.a.y + p.a.h + 4;
    if (!insidePlot) return;
    e.preventDefault();
    const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 120 : 1;
    const dy = Math.max(-120, Math.min(120, (e.deltaY || 0) * scale));
    if (Math.abs(dy) < 0.01) return;
    const factor = Math.exp(-dy * 0.0022);
    zoomBy(factor, q);
  }, { passive: false });

  function startPinchIfReady() {
    if (E.activePointers.size !== 2 || !hasCoordPlot()) return false;
    const pts = Array.from(E.activePointers.values());
    const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
    const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    const p = E.sc._p;
    E.drag = null;
    E.dragPlot = null;
    E.panDrag = null;
    E.tutorPointer = null;
    E.pinchState = {
      dist,
      anchorWorld: { x: p.invX(mid.x), y: p.invY(mid.y) },
      startZoom: E.view.zoom,
    };
    return true;
  }

  canvas.addEventListener('pointerdown', (e) => {
    const q = pos(e);
    E.pointerPos = q;
    E.activePointers.set(e.pointerId, q);
    if (E.activePointers.size === 2 && startPinchIfReady()) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
      return;
    }
    if (E.tutorEnabled && !E.theatreMode) {
      const th = tutor.hit(q.x, q.y);
      if (th === 'close') {
        tutor.resetBubble();
        if (audioEngine.activeChannel === 'tutor') audioEngine.stop();
        draw();
        e.preventDefault();
        return;
      }
      if (th === 'unpin') {
        E.lastTutorTapAt = 0;
        tutor.unpinToAuto('hop');
        draw();
        e.preventDefault();
        return;
      }
      if (th === 'bubble') {
        tutor.cycleBubble(E.teacherMode);
        const snap = tutor.getSnapshot();
        if (E.voiceOn && snap.bubbleLevel === 1) playTutorVoice();
        else if (snap.bubbleLevel === 0 && audioEngine.activeChannel === 'tutor') audioEngine.stop();
        draw();
        e.preventDefault();
        return;
      }
      if (th === 'tutor') {
        let letMathWin = false;
        if (E.sc && E.sc.hit) {
          const mh = E.sc.hit(q.x, q.y);
          if (mh && mh.action !== 'goto') {
            const hs = Array.isArray(E.sc._handles) ? E.sc._handles : [];
            const hitObj = hs.find((item) => item && item.id === mh.id && Number.isFinite(item.x) && Number.isFinite(item.y));
            if (hitObj) {
              const dMath = Math.hypot(hitObj.x - q.x, hitObj.y - q.y);
              if (dMath < 28) letMathWin = true;
            }
          }
        }
        if (!letMathWin) {
          E.tutorPointer = { pointerId: e.pointerId, startX: q.x, startY: q.y, moved: false };
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
          e.preventDefault();
          return;
        }
      }
    }
    if (E.sc && E.sc.hit) {
      const h = E.sc.hit(q.x, q.y);
      if (h) {
        if (h.action === 'goto' && h.stationIdx != null) {
          startScene(h.stationIdx);
          draw();
          e.preventDefault();
          return;
        }
        if (E.tourMode && E.playing) {
          E.playing = false;
          audioEngine.pause();
          updatePlayBtn();
        }
        if (E.sc && E.st && E.st.kineticDemo !== false) {
          const pose = E.sc._lastKineticPose;
          if ((E.sc.id === 's0' || E.sc.id === 's2' || (E.sc.id === 's5' && E.st.phase === 'thales')) && h.id === 'P') {
            if (pose?.P && Number.isFinite(pose.P.x) && Number.isFinite(pose.P.y)) {
              E.st.px = pose.P.x;
              E.st.py = pose.P.y;
            }
            E.st.kineticDemo = false;
          } else if (E.sc.id === 's5' && E.st.phase === 'concyclic' && h.id === 'U') {
            if (pose?.U && Number.isFinite(pose.U.x) && Number.isFinite(pose.U.y)) {
              E.st.extUx = Math.round(pose.U.x * 2) / 2;
              E.st.extUy = Math.round(pose.U.y * 2) / 2;
            }
            E.st.kineticDemo = false;
          } else if (E.sc.id === 's5' && E.st.phase === 'chord' && (h.id === 'CA' || h.id === 'CB')) {
            if (pose && Number.isFinite(pose.aA) && Number.isFinite(pose.aB)) {
              E.st.chordAngA = pose.aA;
              E.st.chordAngB = pose.aB;
            }
            E.st.kineticDemo = false;
          } else if (E.sc.id === 's3' && E.st.phase === 'perp' && (h.id === 'M2' || h.id === 'C2')) {
            if (pose && Number.isFinite(pose.m2)) E.st.m2 = pose.m2;
            E.st.kineticDemo = false;
          } else if (E.sc.id === 's4' && E.st.phase === 'line' && (h.id === 'LB' || h.id === 'LM' || h.id === 'XV')) {
            if (pose && Number.isFinite(pose.lineB)) E.st.lineB = pose.lineB;
            E.st.kineticDemo = false;
          }
        }
        E.drag = h.id;
        E.dragPlot = E.sc._p || null;
        E.hoverHandle = h.id;
        canvas.style.cursor = 'grabbing';
        syncSlidersFromState({ highlight: true });
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        draw();
        e.preventDefault();
        return;
      }
    }
    // Priority 3: Blank plot area pan (mouse / pen; touch single-finger stays free of accidental pan)
    if (e.pointerType !== 'touch' && hasCoordPlot()) {
      const p = E.sc._p;
      if (q.x >= p.a.x && q.x <= p.a.x + p.a.w && q.y >= p.a.y && q.y <= p.a.y + p.a.h) {
        E.panDrag = {
          pointerId: e.pointerId,
          startX: q.x,
          startY: q.y,
          startPanX: E.view.panX,
          startPanY: E.view.panY,
          sx: p.sx,
          sy: p.sy,
          maxPanX: Math.max(p.baseWorldW * 4, 200),
          maxPanY: Math.max(p.baseWorldH * 4, 20000),
        };
        canvas.style.cursor = 'grabbing';
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        e.preventDefault();
      }
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const q = pos(e);
    E.pointerPos = q;
    if (E.activePointers.has(e.pointerId)) E.activePointers.set(e.pointerId, q);
    if (E.pinchState && E.activePointers.size >= 2 && hasCoordPlot()) {
      const pts = Array.from(E.activePointers.values());
      const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const p = E.sc._p;
      const factor = dist / Math.max(12, E.pinchState.dist);
      const z1 = Math.max(VIEW_MIN_ZOOM, Math.min(VIEW_MAX_ZOOM, E.pinchState.startZoom * factor));
      const aw = Math.max(1, p.a.w);
      const ah = Math.max(1, p.a.h);
      const u = (mid.x - (p.a.x + aw / 2)) / aw;
      const v = ((p.a.y + ah / 2) - mid.y) / ah;
      const maxPanX = Math.max(p.baseWorldW * 4, 200);
      const maxPanY = Math.max(p.baseWorldH * 4, 20000);
      const panX = Math.max(-maxPanX, Math.min(maxPanX, E.pinchState.anchorWorld.x - p.baseCx - u * (p.baseWorldW / z1)));
      const panY = Math.max(-maxPanY, Math.min(maxPanY, E.pinchState.anchorWorld.y - p.baseCy - v * (p.baseWorldH / z1)));
      E.view = { zoom: z1, panX, panY };
      draw();
      e.preventDefault();
      return;
    }
    if (E.tutorPointer) {
      if (!E.tutorPointer.moved && Math.hypot(q.x - E.tutorPointer.startX, q.y - E.tutorPointer.startY) >= 7) {
        E.tutorPointer.moved = true;
        tutor.beginDrag(q.x, q.y);
        canvas.style.cursor = 'grabbing';
      }
      if (E.tutorPointer.moved) {
        tutor.moveDrag(q.x, q.y, VW, VH, {
          compact: VW < 860,
          theatreMode: E.theatreMode,
          showInfo: E.showInfo,
        });
        draw();
        e.preventDefault();
      }
      return;
    }
    if (E.panDrag && E.panDrag.pointerId === e.pointerId) {
      const dxPx = q.x - E.panDrag.startX;
      const dyPx = q.y - E.panDrag.startY;
      const panX = Math.max(-E.panDrag.maxPanX, Math.min(E.panDrag.maxPanX, E.panDrag.startPanX - dxPx / Math.max(1e-6, E.panDrag.sx)));
      const panY = Math.max(-E.panDrag.maxPanY, Math.min(E.panDrag.maxPanY, E.panDrag.startPanY + dyPx / Math.max(1e-6, E.panDrag.sy)));
      E.view = { zoom: E.view.zoom, panX, panY };
      draw();
      e.preventDefault();
      return;
    }
    if (E.drag && E.sc && E.sc.drag) {
      E.hoverNode = null;
      E.hoverHandle = E.drag;
      canvas.style.cursor = 'grabbing';
      const livePlot = E.sc._p;
      if (E.dragPlot) E.sc._p = E.dragPlot;
      try {
        E.sc.drag(E.drag, q.x, q.y, E.st);
      } finally {
        E.sc._p = livePlot;
      }
      syncSlidersFromState({ highlight: true });
      api.explore();
      checkGoal();
      draw();
      e.preventDefault();
    } else {
      const th = (E.tutorEnabled && !E.theatreMode) ? tutor.hit(q.x, q.y) : null;
      const h = (E.sc && E.sc.hit) ? E.sc.hit(q.x, q.y) : null;
      E.hoverNode = (h && h.action === 'goto' && h.stationIdx != null) ? h.stationIdx : null;
      const nextHover = (h && h.action !== 'goto') ? h.id : null;
      const hoverChanged = nextHover !== E.hoverHandle;
      E.hoverHandle = nextHover;
      if (th === 'tutor') canvas.style.cursor = 'grab';
      else if (th === 'close' || th === 'bubble' || th === 'unpin') canvas.style.cursor = 'pointer';
      else if (h) canvas.style.cursor = h.action === 'goto' ? 'pointer' : 'grab';
      else if (hasCoordPlot() && q.x >= E.sc._p.a.x && q.x <= E.sc._p.a.x + E.sc._p.a.w && q.y >= E.sc._p.a.y && q.y <= E.sc._p.a.y + E.sc._p.a.h) {
        canvas.style.cursor = 'grab';
      } else {
        canvas.style.cursor = 'default';
      }
      if (hoverChanged) draw();
    }
  });
  canvas.addEventListener('pointerleave', () => {
    E.pointerPos = null;
    E.hoverNode = null;
    if (E.hoverHandle) {
      E.hoverHandle = null;
      draw();
    }
  });
  function syncSlidersFromState({ highlight = false } = {}) {
    if (!controlsEl || !E.st) return;
    const wraps = controlsEl.querySelectorAll('.slider[data-slider-key]');
    wraps.forEach((wrap) => {
      const key = wrap.dataset.sliderKey;
      const ctrl = wrap._sliderCtrl;
      if (ctrl && key && key in E.st) {
        const num = Number(E.st[key]);
        if (Number.isFinite(num)) {
          const prevVal = Number(ctrl.input.value);
          const changed = !Number.isFinite(prevVal) || Math.abs(num - prevVal) > 1e-6;
          ctrl.set(num, { expand: true });
          if (highlight) {
            if (changed) wrap.classList.add('slider-drag-sync');
          } else {
            wrap.classList.remove('slider-drag-sync');
          }
        }
      } else if (!highlight) {
        wrap.classList.remove('slider-drag-sync');
      }
    });
  }
  function collectAvoidRects() {
    const rects = (E.sc && E.sc._p && typeof E.sc._p.getAvoidRects === 'function')
      ? E.sc._p.getAvoidRects().slice()
      : [];
    const pr = E.sc && E.sc._lastPanelRect;
    if (pr && pr.w > 0 && pr.h > 0) {
      rects.push({ x: pr.x - 4, y: (pr.y == null ? 62 : pr.y) - 4, w: pr.w + 8, h: pr.h + 8, kind: 'panel' });
    }
    const cRect = canvas && typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
    let addedHud = false;
    const addDomRect = (node, kind, pad = 5) => {
      if (!node || !cRect || cRect.width <= 0 || cRect.height <= 0) return;
      if (node.offsetWidth <= 0 || node.offsetHeight <= 0) return;
      if (typeof getComputedStyle === 'function') {
        const cs = getComputedStyle(node);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) <= 0.02) return;
      }
      const r = node.getBoundingClientRect();
      const x = r.left - cRect.left - pad;
      const y = r.top - cRect.top - pad;
      const w = r.width + pad * 2;
      const h = r.height + pad * 2;
      if (w <= 0 || h <= 0) return;
      if (x + w <= 0 || y + h <= 0 || x >= VW || y >= VH) return;
      rects.push({ x, y, w, h, kind });
      if (kind === 'hud') addedHud = true;
    };
    addDomRect(document.querySelector('.hud'), 'hud', 6);
    addDomRect(stageZoomEl, 'zoom', 6);
    addDomRect(stageScaleEl, 'scale', 4);
    if ((E.subFull || '').trim().length > 0) addDomRect(subEl, 'subtitle', 6);
    if (chapterCardEl && chapterCardEl.classList.contains('show')) addDomRect(chapterCardEl, 'ribbon', 6);
    if (!addedHud) {
      rects.push({ x: 0, y: 0, w: Math.min(340, VW * 0.45), h: 66, kind: 'hud' });
    }
    if (VW < 860) {
      rects.push({ x: VW - 82, y: VH - 86, w: 82, h: 86, kind: 'ui' });
    }
    E._lastAvoidRects = rects;
    return rects;
  }
  function endDrag(e) {
    if (e && e.pointerId != null) E.activePointers.delete(e.pointerId);
    if (E.pinchState && E.activePointers.size < 2) {
      E.pinchState = null;
      try { if (e && e.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'default';
      return;
    }
    if (E.panDrag && (!e || e.pointerId === E.panDrag.pointerId)) {
      E.panDrag = null;
      try { if (e && e.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grab';
      return;
    }
    if (E.tutorPointer) {
      const tp = E.tutorPointer;
      E.tutorPointer = null;
      try { if (e && e.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      if (tp.moved) {
        tutor.endDrag();
        canvas.style.cursor = 'grab';
        draw();
      } else if (e && e.type === 'pointerup') {
        const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (tutor.mode === 'pinned' && nowMs - E.lastTutorTapAt < 340) {
          E.lastTutorTapAt = 0;
          tutor.unpinToAuto('fly-in');
          draw();
        } else {
          E.lastTutorTapAt = nowMs;
          tutor.cycleBubble(E.teacherMode);
          const snap = tutor.getSnapshot();
          if (E.voiceOn && snap.bubbleLevel === 1) playTutorVoice();
          else if (snap.bubbleLevel === 0 && audioEngine.activeChannel === 'tutor') audioEngine.stop();
          draw();
        }
      }
      return;
    }
    if (E.drag) {
      E.drag = null;
      E.dragPlot = null;
      try { if (e && e.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = hasCoordPlot() ? 'grab' : 'default';
      syncSlidersFromState();
      checkGoal();
      renderLabDock();
      updateTelemetryBar();
      syncCanvasA11y({ immediate: true });
      draw();
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* ---------- Draw Loop (Monotonic performance.now()) ---------- */
  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    if (!E.sc || !E.st) return;
    const activeTl = (E.tourMode && E.sc) ? getTourTimeline(E.sc.id, E.lang) : null;
    const activeTourCue = (activeTl && Array.isArray(activeTl.cues) && activeTl.cues.length)
      ? activeTl.cues[Math.max(0, Math.min(activeTl.cues.length - 1, E.beatIdx))]
      : null;
    const activeCueDur = activeTourCue ? Math.max(0.2, (activeTourCue.tEnd || 0) - (activeTourCue.tStart || 0)) : 1;
    const tourCueProgress = E.tourMode
      ? (reducedMotion() ? 1 : Math.max(0, Math.min(1, E.t / activeCueDur)))
      : 1;
    try {
      E.sc.render(ctx, VW, VH, E.st, E.clock, E.lang, {
        teacherMode: E.teacherMode,
        showInfo: E.showInfo,
        loopFrac: E.loopFrac,
        playing: E.playing,
        isUserDraggingMath: Boolean(E.drag),
        dragHandle: E.drag,
        reducedMotion: reducedMotion(),
        isScrubbing: E._scrubbing,
        view: E.view,
        tourMode: E.tourMode,
        tourCueIdx: E.beatIdx,
        tourCueProgress,
        tourCue: activeTourCue,
      });
      if (!E._useBeatSubtitle && !E.tourMode) syncLabSubtitle();
      if (errEl && errEl.style.display !== 'none') clearErr();
    } catch (err) {
      showErr(err);
    }
    // Subtle draggable handle affordance rings in Lab mode
    if (!E.tourMode && !E.theatreMode && E.sc && Array.isArray(E.sc._handles)) {
      const pArea = E.sc._p ? E.sc._p.a : null;
      ctx.save();
      if (pArea) {
        ctx.beginPath();
        ctx.rect(pArea.x - 18, pArea.y - 18, pArea.w + 36, pArea.h + 36);
        ctx.clip();
      }
      const lightMode = isLightTheme();
      for (const h of E.sc._handles) {
        if (!h || h.action === 'goto' || !Number.isFinite(h.x) || !Number.isFinite(h.y)) continue;
        if (E.drag === h.id) {
          ctx.fillStyle = lightMode ? 'rgba(180,83,9,0.14)' : 'rgba(255,213,138,0.14)';
          ctx.strokeStyle = lightMode ? 'rgba(180,83,9,0.92)' : 'rgba(255,213,138,0.92)';
          ctx.lineWidth = 2.2;
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (E.hoverHandle === h.id) {
          ctx.strokeStyle = lightMode ? 'rgba(180,83,9,0.82)' : 'rgba(255,213,138,0.82)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, 14, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = lightMode ? 'rgba(180,83,9,0.42)' : 'rgba(255,213,138,0.34)';
          ctx.lineWidth = 1.1;
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, 11.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    try {
      if (E.tutorEnabled && E.sc && E.st) {
        const handles = Array.isArray(E.sc._handles) ? E.sc._handles : [];
        const avoidRects = collectAvoidRects();
        const cue = resolveTutorCue(E.sc.id, E.st, E.lang, E.sc._p || null, {
          handles,
          hoverNode: E.hoverNode,
          tourMode: E.tourMode,
          tourCue: activeTourCue,
        });
        const panelRect = (E.sc._lastPanelRect && E.sc._lastPanelRect.w > 0 && E.sc._lastPanelRect.h > 0)
          ? { x: E.sc._lastPanelRect.x, y: E.sc._lastPanelRect.y == null ? 62 : E.sc._lastPanelRect.y, w: E.sc._lastPanelRect.w, h: E.sc._lastPanelRect.h }
          : null;
        tutor.render(ctx, {
          W: VW,
          H: VH,
          time: E.clock,
          lang: E.lang,
          cue,
          handles,
          dragPos: E.drag ? E.pointerPos : null,
          teacherMode: E.teacherMode,
          theatreMode: E.theatreMode,
          showInfo: E.showInfo,
          isUserDraggingMath: Boolean(E.drag),
          reducedMotion: reducedMotion(),
          avoidRects,
          plotArea: E.sc._p ? E.sc._p.a : null,
          panelRect,
          tourMode: E.tourMode,
          ui: {
            tutorTapHint: tUi('tutorTapHint'),
            tutorTrapBadge: tUi('tutorTrapBadge'),
            tutorTeacherTitle: tUi('tutorTeacherTitle'),
            tutorNextTip: tUi('tutorNextTip'),
            tutorCloseTip: tUi('tutorCloseTip'),
            tutorPinnedBadge: tUi('tutorPinnedBadge'),
            tutorDragTip: tUi('tutorDragTip'),
          },
        });
      }
    } catch (err) {
      showErr(err);
    }
    const full = E.subFull || '';
    if (reducedMotion() || !E.playing || E.teacherMode || E.subT >= 90) {
      renderSubtitleText(subEl, full, null);
    } else {
      const n = Math.floor(E.subT * 36) + 1;
      renderSubtitleText(subEl, full, n);
    }
    updateScaleBadge();
    updateZoomUI();
    updateProgressBar();
  }

  function frame(now) {
    if (document.hidden) {
      _rafId = null;
      return;
    }
    const { rawDt, dt } = audioEngine.stepClocks(now, { playing: true, speed: E.speed });
    try {
      update(rawDt, dt);
    } catch (err) {
      showErr(err);
    }
    draw();
    _rafId = requestAnimationFrame(frame);
  }

  function setSpeed(next) {
    const allowed = [0.5, 1, 1.5, 2];
    const clean = allowed.includes(next) ? next : 1;
    E.speed = clean;
    audioEngine.setPlaybackRate(clean);
    syncHtmlLang();
  }

  function resetProgress() {
    clearProgress();
    SCENES.forEach((sc) => { E.mastery[sc.id] = 'unvisited'; });
    E.quizAnswers = Array(QUIZ_BANK.length).fill(null);
    E.quizPicked = Array(QUIZ_BANK.length).fill(null);
    E.quizRevealed = Array(QUIZ_BANK.length).fill(false);
    E.quizHintOpen = Array(QUIZ_BANK.length).fill(false);
    E.longHintOpen = Array(LONG_QUESTIONS.length).fill(false);
    E.longAnsOpen = Array(LONG_QUESTIONS.length).fill(false);
    E.quizIndex = 0;
    E.quizFilter = 'all';
    E.quizView = 'question';
    E.quizStickyIdx = null;
    if (E.sc) upgradeMastery(E.mastery, E.sc.id, 'visited');
    renderLabDock();
    if (quizModal.classList.contains('open')) renderQuizModal();
    if (handbookModal && handbookModal.classList.contains('open')) renderHandbookModal();
    setFeedback(tUi('resetProgressDone'), 'good');
  }

  /* ---------- Wire Top & Bottom Buttons ---------- */
  playBtn.addEventListener('click', () => {
    if (E.tourMode && E.finished) { startScene(0); return; }
    E.playing = !E.playing;
    if (E.playing) {
      if (E.tourMode && E.voiceOn) {
        if (audioEngine.audio && !audioEngine.audio.ended && audioEngine.activeChannel === 'tour') {
          audioEngine.resume();
        } else {
          playStationVoice({ startFrac: getTourFrac() });
        }
      }
    } else {
      audioEngine.pause();
    }
    updatePlayBtn();
  });
  if (speedBtn) {
    speedBtn.addEventListener('click', () => {
      const order = [0.5, 1, 1.5, 2];
      const idx = order.indexOf(E.speed);
      setSpeed(order[(idx + 1) % order.length]);
    });
  }
  $('btn-prev-scene').addEventListener('click', () => stepScene(-1));
  $('btn-next-scene').addEventListener('click', () => stepScene(1));
  if ($('btn-prev-beat')) $('btn-prev-beat').addEventListener('click', () => stepBeat(-1));
  if ($('btn-next-beat')) $('btn-next-beat').addEventListener('click', () => stepBeat(1));
  if (fbEl) {
    const tryResumeAudio = () => {
      if (!E._audioBlocked) return;
      if (E.tourMode && audioEngine.activeChannel === 'tour') {
        audioEngine.seekToFraction(getTourFrac());
      }
      audioEngine.resume().then((res) => {
        if (res && res.mode === 'audio') {
          E._audioBlocked = false;
          clearFeedback();
        }
      });
    };
    fbEl.addEventListener('click', tryResumeAudio);
    fbEl.addEventListener('keydown', (e) => {
      if (E._audioBlocked && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        tryResumeAudio();
      }
    });
  }
  $('btn-replay').addEventListener('click', () => {
    if (E.tourMode) {
      startScene(E.sceneIdx);
      return;
    }
    E.loopTime = 0;
    E.loopFrac = 0;
    E.activeSlider = null;
    if (E.sc && E.sc.id === 's6' && E.st && E.st.phase === 'construct') {
      E.st.stepLocked = false;
      E.st.constrStep = 1;
      if (E.sc._stepSlider) E.sc._stepSlider.set(1);
      if (E.sc._syncStepCaption) E.sc._syncStepCaption(1);
      else if (E.sc._stepLbl && E.sc._stepsArr) E.sc._stepLbl.textContent = E.sc._stepsArr[0] || '';
      syncLabSubtitle({ force: true });
    }
    if (E.sc && KINETIC_SCENE_IDS.has(E.sc.id) && E.st) {
      E.st.kineticDemo = true;
      buildControls(E.tourMode && E.finished);
    }
    E.playing = !E.teacherMode;
    syncLoopUI();
    updatePlayBtn();
    draw();
  });

  if (tourBtn) tourBtn.addEventListener('click', () => toggleTour());
  if (tourExitBtn) tourExitBtn.addEventListener('click', () => toggleTour(false));
  if (optionsBtn) {
    optionsBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      toggleOptions();
    });
  }
  document.addEventListener('click', (ev) => {
    if (!E.optionsOpen) return;
    const t = ev.target;
    if (optionsPopover && optionsPopover.contains(t)) return;
    if (optionsBtn && optionsBtn.contains(t)) return;
    toggleOptions(false);
  });
  let _activeScrubEl = null;
  const endActiveScrub = () => {
    E._scrubbing = false;
    if (_activeScrubEl) {
      _activeScrubEl.classList.remove('scrubbing');
      _activeScrubEl = null;
    }
    window.removeEventListener('pointerup', endActiveScrub);
    window.removeEventListener('pointercancel', endActiveScrub);
    window.removeEventListener('blur', endActiveScrub);
  };
  const startActiveScrub = (el) => {
    E._scrubbing = true;
    if (_activeScrubEl && _activeScrubEl !== el) _activeScrubEl.classList.remove('scrubbing');
    _activeScrubEl = el;
    if (el) el.classList.add('scrubbing');
    window.addEventListener('pointerup', endActiveScrub, { once: true });
    window.addEventListener('pointercancel', endActiveScrub, { once: true });
    window.addEventListener('blur', endActiveScrub, { once: true });
  };

  if (controlsEl) {
    controlsEl.addEventListener('mathsmap:slider', (ev) => {
      if (!E.sc || !ev || !ev.detail || !ev.detail.key) return;
      E.activeSlider = {
        key: ev.detail.key,
        sceneId: E.sc.id,
        value: ev.detail.value,
        until: E.clock + 5.5,
      };
      E._useBeatSubtitle = false;
      syncActiveSliderHighlight();
      syncLabSubtitle({ force: true });
      syncCanvasA11y({ immediate: false });
    });
  }

  if (loopScrub) {
    loopScrub.addEventListener('pointerdown', () => startActiveScrub(loopScrub));
    loopScrub.addEventListener('change', endActiveScrub);
    loopScrub.addEventListener('input', () => {
      const f = Math.max(0, Math.min(1, Number(loopScrub.value) / 100));
      scrubToFrac(f, { fromUser: true });
    });
  }

  if (timelineEl) {
    const scrubTimelineAt = (clientX) => {
      const rect = timelineEl.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      scrubToFrac(frac, { fromUser: true });
    };
    timelineEl.addEventListener('pointerdown', (ev) => {
      if (ev.button && ev.button !== 0) return;
      ev.preventDefault();
      startActiveScrub(timelineEl);
      try { timelineEl.setPointerCapture(ev.pointerId); } catch (_) {}
      scrubTimelineAt(ev.clientX);
    });
    timelineEl.addEventListener('pointermove', (ev) => {
      if (_activeScrubEl !== timelineEl || !E._scrubbing) return;
      scrubTimelineAt(ev.clientX);
    });
    timelineEl.addEventListener('pointerup', endActiveScrub);
    timelineEl.addEventListener('pointercancel', endActiveScrub);
  }

  if (voiceBtn) voiceBtn.addEventListener('click', () => toggleVoice());
  $('btn-lang').addEventListener('click', () => setLanguage(E.lang === 'zh' ? 'en' : 'zh'));
  if (themeBtn) themeBtn.addEventListener('click', () => applyTheme(E.theme === 'light' ? 'dark' : 'light', { persist: true, syncUrl: true }));
  $('btn-theatre').addEventListener('click', () => toggleTheatre());
  $('btn-theatre-exit').addEventListener('click', () => toggleTheatre(false));
  if (consoleModeBtn) consoleModeBtn.addEventListener('click', () => cycleConsoleMode());
  $('btn-quiz').addEventListener('click', (ev) => openQuizModal(ev && ev.currentTarget));
  $('btn-quiz-close').addEventListener('click', () => closeQuizModal({ restore: true }));
  const resetProgBtn = $('btn-quiz-reset-progress');
  if (resetProgBtn) resetProgBtn.addEventListener('click', () => resetProgress());
  if (handbookBtn) handbookBtn.addEventListener('click', (ev) => openHandbookModal(ev && ev.currentTarget));
  if (handbookCloseBtn) handbookCloseBtn.addEventListener('click', () => closeHandbookModal());
  if (filmProgressEl) {
    const scrubFilmAt = (clientX) => {
      if (!E.sc) return;
      const rect = filmProgressEl.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      scrubToFrac(frac, { fromUser: true });
    };
    filmProgressEl.addEventListener('pointerdown', (ev) => {
      if (ev.button && ev.button !== 0) return;
      ev.preventDefault();
      startActiveScrub(filmProgressEl);
      try { filmProgressEl.setPointerCapture(ev.pointerId); } catch (_) {}
      scrubFilmAt(ev.clientX);
    });
    filmProgressEl.addEventListener('pointermove', (ev) => {
      if (_activeScrubEl !== filmProgressEl || !E._scrubbing) return;
      scrubFilmAt(ev.clientX);
    });
    filmProgressEl.addEventListener('pointerup', endActiveScrub);
    filmProgressEl.addEventListener('pointercancel', endActiveScrub);
    filmProgressEl.addEventListener('keydown', (ev) => {
      if (!E.sc) return;
      const cur = E.tourMode ? getTourFrac() : (E.loopFrac || 0);
      if (ev.key === 'ArrowRight') { ev.preventDefault(); scrubToFrac(Math.min(1, cur + 0.05), { fromUser: true }); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); scrubToFrac(Math.max(0, cur - 0.05), { fromUser: true }); }
      else if (ev.key === 'Home') { ev.preventDefault(); scrubToFrac(0, { fromUser: true }); }
      else if (ev.key === 'End') { ev.preventDefault(); scrubToFrac(1, { fromUser: true }); }
    });
  }
  if (handbookModal) handbookModal.addEventListener('click', (e) => { if (e.target === handbookModal) closeHandbookModal(); });
  if (quizModal) quizModal.addEventListener('click', (e) => { if (e.target === quizModal) closeQuizModal({ restore: true }); });

  if (telemetryToggleBtn) {
    telemetryToggleBtn.addEventListener('click', () => {
      E.mobileDrawerOpen = !E.mobileDrawerOpen;
      $('drawer-panel').classList.toggle('open', E.mobileDrawerOpen);
      if (window.innerWidth < 860) E.showInfo = E.mobileDrawerOpen;
      syncHtmlLang();
      renderLabDock();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const activeModal = getActiveModal();
      if (activeModal) {
        const items = getFocusable(activeModal);
        const card = activeModal.querySelector('.modal-card');
        if (!items.length) {
          e.preventDefault();
          if (card) card.focus({ preventScroll: true });
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (!activeModal.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus({ preventScroll: true });
        } else if (e.shiftKey && (document.activeElement === first || document.activeElement === card)) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
        return;
      }
    }
    if (e.code === 'Escape') {
      if (E.optionsOpen) { toggleOptions(false); return; }
      if (quizModal && quizModal.classList.contains('open')) { closeQuizModal({ restore: true }); return; }
      if (handbookModal && handbookModal.classList.contains('open')) { closeHandbookModal(); return; }
      if (E.voiceOn) audioEngine.stop();
      if (E.theatreMode) { toggleTheatre(false); return; }
      if (tutor.isBubbleOpen()) {
        tutor.resetBubble();
        if (audioEngine.activeChannel === 'tutor') audioEngine.stop();
        draw();
        return;
      }
      if (E.tourMode) { toggleTour(false); return; }
      if (E.teacherMode) { toggleTeacher(false); return; }
    }
    const tag = (e.target && e.target.tagName) || '';
    const isEditable = (e.target && e.target.isContentEditable) || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (isEditable) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const anyModal = isAnyModalOpen();
    if (anyModal) return;
    if (e.code === 'Space') {
      if (tag === 'BUTTON') return;
      e.preventDefault();
      playBtn.click();
    }
    else if (e.code === 'ArrowRight') {
      if (E.tourMode) stepBeat(1);
      else setLoopFrac((E.loopFrac + 0.1) % 1);
    }
    else if (e.code === 'ArrowLeft') {
      if (E.tourMode) stepBeat(-1);
      else setLoopFrac((E.loopFrac + 0.9) % 1);
    }
    else if (e.code === 'KeyH') {
      if (E.theatreMode) return;
      if (!E.tutorEnabled) toggleTutor(true);
      tutor.cycleBubble(E.teacherMode);
      const snap = tutor.getSnapshot();
      if (E.voiceOn && snap.bubbleLevel === 1) playTutorVoice();
      else if (snap.bubbleLevel === 0 && audioEngine.activeChannel === 'tutor') audioEngine.stop();
      draw();
    }
    else if (e.code === 'KeyT') toggleTeacher();
    else if (e.code === 'KeyL') setLanguage(E.lang === 'zh' ? 'en' : 'zh');
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(1.25); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(1 / 1.25); }
    else if (e.code === 'KeyF') { e.preventDefault(); fitView(); }
    else if (e.code === 'KeyC') { e.preventDefault(); cycleConsoleMode(); }
    else if (e.code === 'Numpad0') { e.preventDefault(); resetView(); }
    else if (e.code === 'KeyR') startScene(E.sceneIdx);
    else if (/^Digit[0-9]$/.test(e.code)) {
      const idx = Number(e.code.slice(5));
      if (idx >= 0 && idx < SCENES.length) startScene(idx);
    }
  });

  /* ---------- Bootstrap + Saved Progress + Whitelisted Deep Link ---------- */
  resize();
  const scheduleResize = () => {
    if (_resizeRaf) return;
    _resizeRaf = requestAnimationFrame(() => {
      _resizeRaf = null;
      resize();
    });
  };
  if (window.ResizeObserver) new ResizeObserver(scheduleResize).observe(stageEl);
  window.addEventListener('resize', scheduleResize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (_rafId) {
        cancelAnimationFrame(_rafId);
        _rafId = null;
      }
    } else {
      audioEngine.resetMonotonicClock(performance.now());
      if (!_rafId) _rafId = requestAnimationFrame(frame);
    }
  });
  audioEngine.loadManifest('./audio/manifest.json');

  const saved = loadProgress(SCENES.map((s) => s.id), QUIZ_BANK.length);
  if (saved) {
    Object.assign(E.mastery, saved.mastery);
    E.quizAnswers = saved.quizAnswers;
  }

  const link = parseDeepLink(location.search, location.hash, SCENES.length);
  const mqlLight = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: light)') : null;
  const osPrefersLight = Boolean(mqlLight && mqlLight.matches);
  const initTheme = link.theme || (saved && saved.theme) || (osPrefersLight ? 'light' : 'dark');
  E.themeExplicit = Boolean(link.theme || (saved && saved.theme));
  applyTheme(initTheme, { persist: false, syncUrl: false, redraw: false });
  if (mqlLight && typeof mqlLight.addEventListener === 'function') {
    mqlLight.addEventListener('change', (ev) => {
      if (!E.themeExplicit) applyTheme(ev.matches ? 'light' : 'dark', { persist: false, syncUrl: false, redraw: true });
    });
  }
  E.lang = link.lang || (saved && saved.lang) || 'zh';
  if (typeof link.info === 'boolean') E.showInfo = link.info;
  syncHtmlLang();
  startScene(link.sceneIdx != null ? link.sceneIdx : 0, { syncUrl: false });
  if (link.tour) toggleTour(true);
  if (link.beatIdx != null && (link.tour || link.beatIdx > 0 || link.paused)) jumpToBeat(link.beatIdx);
  let appliedDeepLink = false;
  if (link.preset && E.sc.presets) {
    const pr = E.sc.presets.find((p) => p.id === link.preset);
    if (pr) {
      Object.assign(E.st, pr.vals);
      E.st.activePreset = pr.id;
      appliedDeepLink = true;
    }
  }
  if (Object.keys(link.stateOverrides).length > 0) {
    Object.assign(E.st, link.stateOverrides);
    if (!link.preset) E.st.activePreset = null;
    appliedDeepLink = true;
  }
  if (appliedDeepLink) {
    buildControls();
    renderLabDock();
    updateTelemetryBar();
  }
  if (link.speed) setSpeed(link.speed);
  if (link.teacher) toggleTeacher(true);
  if (link.theatre) toggleTheatre(true);
  setConsoleMode(link.consoleMode || 'full', { redraw: false });
  if (link.tutor === false) toggleTutor(false);
  else if (link.tutor === true) toggleTutor(true);
  if (link.paused) { E.playing = false; audioEngine.stop(); E.subT = 99; updatePlayBtn(); }
  if (link.subFull) E.subT = 99;
  if (link.quiz) openQuizModal();
  else if (link.handbook) openHandbookModal(null, link.handbook);

  function parseStationHash(hashStr) {
    const raw = String(hashStr || '').trim();
    const m = /^#s(\d+)(?:b(\d+))?$/i.exec(raw);
    if (!m) return null;
    const sIdx = Number(m[1]);
    if (!Number.isInteger(sIdx) || sIdx < 0 || sIdx >= SCENES.length) return null;
    const res = { sceneIdx: sIdx, beatIdx: null, paused: null };
    if (m[2] !== undefined) {
      const bIdx = Number(m[2]);
      const sc = SCENES[sIdx];
      const maxB = sc && Array.isArray(sc.beats) ? sc.beats.length - 1 : 0;
      if (Number.isInteger(bIdx) && bIdx >= 0 && bIdx <= maxB) {
        res.beatIdx = bIdx;
        res.paused = true;
      }
    }
    return res;
  }

  function applyHashNavigation({ closeModals = true, force = true } = {}) {
    const h = parseStationHash(window.location.hash);
    if (!h) return false;
    if (!force && E.sceneIdx === h.sceneIdx && (h.beatIdx == null || E.beatIdx === h.beatIdx)) {
      return false;
    }
    if (closeModals) {
      if (quizModal && quizModal.classList.contains('open')) closeQuizModal({ restore: false });
      if (handbookModal && handbookModal.classList.contains('open')) closeHandbookModal();
    }
    startScene(h.sceneIdx);
    if (h.beatIdx != null) {
      if (h.beatIdx === E.beatIdx) {
        E._useBeatSubtitle = true;
        const b = E.sc && E.sc.beats && E.sc.beats[h.beatIdx];
        if (b) setSubtitle(b.say || '');
        syncCanvasA11y({ immediate: true });
      } else {
        jumpToBeat(h.beatIdx);
      }
    }
    if (h.paused === true) {
      E.playing = false;
      audioEngine.pause();
      updatePlayBtn();
    }
    draw();
    return true;
  }

  applyHashNavigation({ closeModals: false, force: false });
  _booted = true;
  window.addEventListener('hashchange', () => applyHashNavigation({ closeModals: true, force: true }));

  /* ---------- Local Preset Applier + Public Observation API ---------- */
  function applyPreset(id) {
    if (!E.sc || !E.sc.presets) return false;
    const pr = E.sc.presets.find((p) => p.id === id);
    if (!pr) return false;
    clearErr();
    if (E.tourMode && E.waiting) {
      E.waiting = false;
      clearFeedback();
    }
    Object.assign(E.st, pr.vals);
    E.st.activePreset = id;
    E.activeSlider = null;
    if (E.sc && KINETIC_SCENE_IDS.has(E.sc.id)) {
      E.loopTime = 0;
      E.loopFrac = 0;
      syncLoopUI();
    }
    resetView({ redraw: false });
    E._explicitBeatQuiz = false;
    E._useBeatSubtitle = false;
    E.durOverride = 0;
    tutor.requestStage('auto');
    buildControls();
    renderLabDock();
    updateTelemetryBar();
    syncLabSubtitle({ force: true });
    syncCanvasA11y({ immediate: true });
    syncInternalUrl();
    draw();
    return true;
  }

  const readOnlySimApi = {
    getState: () => ({
      lang: E.lang,
      theme: E.theme,
      sceneIdx: E.sceneIdx,
      sceneId: E.sc ? E.sc.id : null,
      beatIdx: E.beatIdx,
      st: clone(E.st),
      teacherMode: E.teacherMode,
      theatreMode: E.theatreMode,
      consoleMode: E.consoleMode,
      tutorEnabled: E.tutorEnabled,
      tutorState: tutor.getSnapshot(),
      voiceOn: E.voiceOn,
      tourMode: E.tourMode,
      tourCinema: document.body.classList.contains('tour-cinema'),
      chapterCardVisible: Boolean(E.chapterCardVisible),
      showInfo: E.showInfo,
      loopFrac: E.loopFrac,
      loopCount: E.loopCount,
      audioState: audioEngine.getAudioState(),
      playing: E.playing,
      speed: E.speed,
      quizFilter: E.quizFilter,
      quizView: E.quizView,
      quizTab: E.quizTab,
      handbookOpen: Boolean(handbookModal && handbookModal.classList.contains('open')),
      handbookTab: E.handbookTab,
      optionsOpen: E.optionsOpen,
      notesOpen: Boolean(handbookModal && handbookModal.classList.contains('open')),
      mastery: { ...E.mastery },
      quizAnswers: [...E.quizAnswers],
      stackDepth: stack.stack.length,
    }),
    getPlotMetrics: () => {
      const p = E.sc && E.sc._p;
      if (!p) return { hasPlot: false };
      return {
        hasPlot: true,
        isGeometric: typeof E.sc.isGeometric === 'function' ? Boolean(E.sc.isGeometric(E.st)) : Boolean(E.sc.isGeometric),
        sx: p.sx,
        sy: p.sy,
        equalAspect: M.checkAspectEqual(p.sx, p.sy, 1e-4),
        area: { ...p.a },
        bounds: { x0: p.x0, x1: p.x1, y0: p.y0, y1: p.y1 },
        zoom: p.zoom ?? 1,
      };
    },
    getView: () => ({ ...E.view }),
    getTelemetry: () => (E.sc && typeof E.sc.getTelemetry === 'function' ? E.sc.getTelemetry(E.st, E.lang, { teacherMode: E.teacherMode }) : []),
    getTutorCue: () => (E.sc && E.st
      ? resolveTutorCue(E.sc.id, E.st, E.lang, E.sc._p || null, {
          handles: Array.isArray(E.sc._handles) ? E.sc._handles : [],
          hoverNode: E.hoverNode,
        })
      : null),
    getS6KineticState: () => ({
      active: Boolean(E.sc && E.sc.id === 's6' && E.st && E.st.kineticDemo !== false && !reducedMotion() && !E.teacherMode),
      pose: E.sc && E.sc.id === 's6' ? (E.sc._lastKineticPose || null) : null,
    }),
    getKineticState: () => ({
      sceneId: E.sc ? E.sc.id : null,
      active: Boolean(
        E.sc && KINETIC_SCENE_IDS.has(E.sc.id) && E.st &&
        E.st.kineticDemo !== false &&
        !(E.sc.id === 's2' && E.st.phase === 'q') &&
        !reducedMotion() && !E.teacherMode
      ),
      pose: E.sc ? (E.sc._lastKineticPose || null) : null,
    }),
    getActiveSlider: () => getEffectiveActiveSlider(),
    isScrubbing: () => Boolean(E._scrubbing),
    getHandles: () => (E.sc && Array.isArray(E.sc._handles))
      ? E.sc._handles.map((h) => ({ id: h.id, x: h.x, y: h.y, wx: h.wx, wy: h.wy, r: h.r }))
      : [],
    getTutorOcclusion: () => {
      const snap = tutor.getSnapshot();
      const visualRect = snap && snap.visualRect ? snap.visualRect : null;
      const avoid = Array.isArray(E._lastAvoidRects) ? E._lastAvoidRects : [];
      return {
        visualRect,
        overlap: measureAvoidOverlap(visualRect, avoid),
        avoidCount: avoid.length,
        tutor: snap,
        tourMode: Boolean(E.tourMode),
      };
    },
  };

  const isDebug = new URLSearchParams(window.location.search).get('debug') === '1';
  if (isDebug) {
    window.__sim = {
      ...readOnlySimApi,
      setView: (v = {}) => {
        E.view = normalizeView({ ...E.view, ...v });
        E._lastZoomKey = '';
        draw();
        return { ...E.view };
      },
      zoomBy: (factor, anchor = null) => {
        zoomBy(factor, anchor);
        return { ...E.view };
      },
      fitView: () => {
        fitView();
        return { ...E.view };
      },
      resetView: () => {
        resetView();
        return { ...E.view };
      },
      setLanguage: (l) => setLanguage(l),
      setTheme: (t) => applyTheme(t, { persist: true, syncUrl: true }),
      setSpeed: (s) => setSpeed(s),
      toggleVoice: (on) => toggleVoice(on),
      toggleTour: (on) => toggleTour(on),
      toggleInfo: (on) => toggleInfo(on),
      setLoopFrac: (f) => setLoopFrac(f),
      scrubToFrac: (f, fromUser = true) => scrubToFrac(f, { fromUser }),
      playTutorVoice: () => playTutorVoice(),
      toggleTutor: (on) => toggleTutor(on),
      clickTutor: () => {
        if (E.theatreMode) return tutor.getSnapshot();
        if (!E.tutorEnabled) toggleTutor(true);
        tutor.cycleBubble(E.teacherMode);
        const snap = tutor.getSnapshot();
        if (E.voiceOn && snap.bubbleLevel === 1) playTutorVoice();
        else if (snap.bubbleLevel === 0 && audioEngine.activeChannel === 'tutor') audioEngine.stop();
        draw();
        return snap;
      },
      setQuizView: (view, filter) => {
        if (view === 'question' || view === 'report') E.quizView = view;
        if (filter === 'all' || filter === 'wrong' || filter === 'todo') E.quizFilter = filter;
        renderQuizModal();
      },
      retryWrongQuiz: () => retryWrongQuiz(),
      resetProgress: () => resetProgress(),
      goTo: (si, bi = 0, overrides = null) => {
        startScene(si);
        if (bi) jumpToBeat(bi);
        if (overrides && typeof overrides === 'object') {
          if (!('activePreset' in overrides)) E.st.activePreset = null;
          Object.assign(E.st, overrides);
          buildControls();
          renderLabDock();
          updateTelemetryBar();
        }
        draw();
      },
      applyPreset,
      dragTutor: (x, y) => {
        tutor.setManualPosition(x, y, VW, VH, {
          compact: VW < 860,
          theatreMode: E.theatreMode,
          showInfo: E.showInfo,
        });
        draw();
        return tutor.getSnapshot();
      },
      resetTutorPosition: () => {
        tutor.unpinToAuto('fly-in');
        draw();
        return tutor.getSnapshot();
      },
      stepTutorMotion: (sec = 0.6) => {
        const n = Math.max(1, Math.ceil((Number(sec) || 0.6) / 0.1));
        const dt = (Number(sec) || 0.6) / n;
        for (let i = 0; i < n; i++) {
          tutor.step(dt, { speaking: audioEngine.isSpeaking() });
          draw();
        }
        return tutor.getSnapshot();
      },
      dragPointWorld: (id, wx, wy) => {
        const p = E.sc && E.sc._p;
        if (!p || !E.sc.drag) return false;
        E.sc.drag(id, p.X(wx), p.Y(wy), E.st);
        syncSlidersFromState();
        api.explore();
        checkGoal();
        draw();
        return true;
      },
      toggleTheatre: (on) => toggleTheatre(on),
      setConsoleMode: (m) => setConsoleMode(m),
      cycleConsoleMode: () => cycleConsoleMode(),
      toggleTeacher: (on) => toggleTeacher(on),
      openQuiz: () => openQuizModal(),
      closeQuiz: (restore = true) => closeQuizModal({ restore }),
      openHandbook: (tab) => openHandbookModal(null, tab),
      closeHandbook: () => closeHandbookModal(),
      toggleOptions: (force) => toggleOptions(force),
      getOptionsOpen: () => E.optionsOpen,
      openNotes: () => openNotesModal(),
      closeNotes: () => closeNotesModal(),
      openGlossary: () => openGlossaryModal(),
      closeGlossary: () => closeGlossaryModal(),
      setQuizTab: (tab) => {
        if (tab === 'mc' || tab === 'long') {
          E.quizTab = tab;
          renderQuizModal();
        }
      },
      answerQuiz: (idx) => {
        E.quizPicked[E.quizIndex] = idx;
        E.quizAnswers[E.quizIndex] = idx;
        E.quizRevealed[E.quizIndex] = true;
        E.quizStickyIdx = E.quizIndex;
        saveProgress(E.mastery, E.quizAnswers);
        renderQuizModal();
      },
    };
    window.__film = {
      E,
      api,
      startScene,
      jumpToBeat,
      checkGoal,
      stepBeat,
      toggleTour,
      toggleInfo,
      setLoopFrac,
      beatStartFrac,
      beatEndFrac,
      getTourBeatWeights,
      enterTourCue,
      finishTourStation,
      getTourTimeline,
      getTourCueAtTime,
      audioEngine,
      play() { E.playing = true; if (E.tourMode && E.voiceOn) playStationVoice({ startFrac: getTourFrac() }); updatePlayBtn(); },
      pause() { E.playing = false; audioEngine.pause(); updatePlayBtn(); },
      tick(dt) { update(dt || 0.05, dt || 0.05); },
      draw() { draw(); },
      scenes: SCENES,
    };
  } else {
    window.__sim = readOnlySimApi;
  }
  window.__ready = true;

  audioEngine.resetMonotonicClock(performance.now());
  draw();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (E.sc && E.st) draw(); });
  }
  _rafId = requestAnimationFrame(frame);
}
