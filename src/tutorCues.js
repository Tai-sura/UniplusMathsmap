/**
 * Zero-DOM SSOT Tutor Cue & Concise Subtitle Resolver — V5.0 (7 Pure Geometry Stations)
 */
import * as M from './mathEngine.js';

const fmt = (v) => M.fmtNum(v, { dp: 2 });

export function resolveLabSubtitle(sceneId, st, lang = 'zh', opts = {}) {
  const en = lang === 'en';
  if (!st) return '';
  if (sceneId === 's0') {
    const h = st.circH ?? 0;
    const k = st.circK ?? 0;
    const r = st.circR ?? 3;
    const d = Math.hypot((st.px ?? h + r) - h, (st.py ?? k) - k);
    if (st.phase === 'check') {
      const rel = Math.abs(d - r) < 0.08
        ? (en ? 'on the circle ✓' : '位於圓上 ✓')
        : d < r ? (en ? 'inside the circle' : '位於圓內') : (en ? 'outside the circle' : '位於圓外');
      return en ? `Compare [[PA = ${fmt(d)}]] with [[r = ${fmt(r)}]] → P is ${rel}` : `比較 [[PA = ${fmt(d)}]] 與 [[r = ${fmt(r)}]] → P ${rel}`;
    }
    return en
      ? `Centre [[A(${fmt(h)}, ${fmt(k)})]] with fixed distance [[PA = ${fmt(r)}]] traces a circle`
      : `繞圓心 [[A(${fmt(h)}, ${fmt(k)})]] 保持定距 [[PA = ${fmt(r)}]]，軌跡就係圓`;
  }
  if (sceneId === 's1') {
    if (st.phase === 'hv') {
      return en
        ? `Vertical [[x = ${fmt(st.x0 ?? 3)}]] (slope undefined) ⊥ Horizontal [[y = ${fmt(st.y0 ?? 2)}]] (m = 0)`
        : `垂直線 [[x = ${fmt(st.x0 ?? 3)}]]（斜率未定義）⊥ 水平線 [[y = ${fmt(st.y0 ?? 2)}]]（m = 0）`;
    }
    const mx = ((st.x1 ?? -2) + (st.x2 ?? 4)) / 2;
    const my = ((st.y1 ?? -1) + (st.y2 ?? 3)) / 2;
    const dist = Math.hypot((st.x2 ?? 4) - (st.x1 ?? -2), (st.y2 ?? 3) - (st.y1 ?? -1));
    if (st.phase === 'line') {
      const L = M.lineGeneralFromPoints({ x: st.x1, y: st.y1 }, { x: st.x2, y: st.y2 });
      return L.valid
        ? (en ? `Line AB: [[${M.formatLinearGeneral(L.A, L.B, L.C)}]]` : `直線 AB 一般式：[[${M.formatLinearGeneral(L.A, L.B, L.C)}]]`)
        : (en ? 'Move B away from A to define a unique line' : '拉開 A、B 兩點先可以定一條直線');
    }
    return en
      ? `Two points define [[|AB| = ${fmt(dist)}]] and midpoint [[M(${fmt(mx)}, ${fmt(my)})]]`
      : `兩點連線即得 [[|AB| = ${fmt(dist)}]] 同中點 [[M(${fmt(mx)}, ${fmt(my)})]]`;
  }
  if (sceneId === 's2') {
    const mode = st.mode || 'bisector';
    if (mode === 'circle') {
      const ax = st.locusAx ?? 1;
      const ay = st.locusAy ?? 1;
      const r = Math.max(0.5, st.locusR ?? 3);
      const ev = M.evaluateLocus('circle', { x: st.px ?? ax + r, y: st.py ?? ay }, { A: { x: ax, y: ay }, r });
      const stdPlain = ev.stdEq || `r² = ${fmt(r * r)}`;
      return en
        ? `Fixed centre [[A(${fmt(ax)}, ${fmt(ay)})]] & distance [[PA = ${fmt(r)}]] ⇒ circle [[${stdPlain}]]`
        : `固定圓心 [[A(${fmt(ax)}, ${fmt(ay)})]]、定距 [[PA = ${fmt(r)}]] ⇒ 圓 [[${stdPlain}]]`;
    }
    if (mode === 'parabola') {
      const fx = st.locusFocusX ?? 1;
      const fy = st.locusFocusY ?? 3;
      const dk = st.locusDirK ?? -1;
      const ev = M.evaluateLocus('parabola', { x: st.px ?? 5, y: st.py ?? 3 }, { focus: { x: fx, y: fy }, dirK: dk });
      if (!ev.valid) {
        return en
          ? 'Focus lies on directrix ([[p = 0]]) — separate A.y and y = k to form a parabola!'
          : '焦點落喺準線上（[[p = 0]]）——拉開 A.y 同 y = k 先可以形成拋物線！';
      }
      return en
        ? `Keeping [[PA = d(P, L)]] traces parabola [[${ev.vertexEq}]] (vertex [[V(${fmt(ev.vertex.x)}, ${fmt(ev.vertex.y)})]], opens ${ev.opens})`
        : `保持 [[PA = d(P, L)]] ⇒ 拋物線 [[${ev.vertexEq}]]（頂點 [[V(${fmt(ev.vertex.x)}, ${fmt(ev.vertex.y)})]]，${ev.opens === 'up' ? '開口向上' : '開口向下'}）`;
    }
    if (mode === 'bisector') {
      return en
        ? 'Keeping [[PA = PB]] always traces the perpendicular bisector of AB'
        : '保持 [[PA = PB]]，動點 P 行出嚟嘅軌跡就係 AB 之垂直平分線';
    }
    if (mode === 'parallel') {
      return en
        ? `Fixed distance [[d = ${fmt(st.locusD ?? 2)}]] from a line gives a pair of parallel lines`
        : `與定線保持定距 [[d = ${fmt(st.locusD ?? 2)}]] → 一對平行線`;
    }
    if (mode === 'midline') {
      return en
        ? 'Equidistant from two parallel lines → the [[parallel midline]] halfway between them'
        : '與兩條平行線等距 → 位於正中間嘅[[中線]]';
    }
    return en
      ? 'Equidistant from two intersecting lines → a pair of [[⊥ angle bisectors]]'
      : '與兩條相交直線等距 → 一對[[互相垂直的角平分線]]';
  }
  if (sceneId === 's3') {
    if (st.phase === 'foot') {
      return en
        ? 'Drop a perpendicular from P to L: shortest distance is [[d(P, L) = PF]]'
        : '由 P 作垂線到 L：最短距離即係垂直段 [[PF]]';
    }
    if (st.phase === 'parallel') {
      return en
        ? `Equal slopes [[m₁ = m₂ = ${fmt(st.m1)}]] keep two lines parallel`
        : `斜率相同 [[m₁ = m₂ = ${fmt(st.m1)}]]，兩直線平行唔相交`;
    }
    if (st.phase === 'perp') {
      const prod = (st.m1 ?? 0.5) * (st.m2 ?? -2);
      if (Math.abs(prod + 1) < 0.06) {
        return en ? '[[m₁ · m₂ = −1]] → Lines meet at 90° ✓' : '[[m₁ · m₂ = −1]] → 兩線互相垂直（90°）✓';
      }
      if (Math.abs((st.m2 ?? 0) + (st.m1 ?? 0)) < 0.05 && Math.abs(Math.abs(st.m1 ?? 0) - 1) > 0.1) {
        return en ? 'Trap: flipping sign alone is NOT perpendicular — take the negative reciprocal!' : '陷阱：只加負號唔垂直，要取負倒數 m₂ = −1/m₁！';
      }
      return en ? `Current product [[m₁ · m₂ = ${fmt(prod)}]] — target −1` : `現時 [[m₁ · m₂ = ${fmt(prod)}]]，目標係 −1`;
    }
    const L1 = M.lineGeneralFromSlopeIntercept(st.m1, st.c1);
    const L2 = M.lineGeneralFromSlopeIntercept(st.m2, st.c2);
    const cls = M.classifyGeneralLines(L1, L2);
    if (cls.classification === 'parallel') return en ? 'Equal slopes, distinct intercepts → [[no solution]]' : '斜率相等但截距唔同 → [[平行無解]]';
    if (cls.classification === 'coincident') return en ? 'Identical lines → [[infinitely many solutions]]' : '兩線完全重合 → [[無限多個解]]';
    return cls.intersection
      ? (en
        ? `Two slanted lines meet at [[(${fmt(cls.intersection.x)}, ${fmt(cls.intersection.y)})]]`
        : `兩條斜線相交於唯一解 [[(${fmt(cls.intersection.x)}, ${fmt(cls.intersection.y)})]]`)
      : '';
  }
  if (sceneId === 's4') {
    if (st.phase === 'standard') {
      const h = st.circH ?? 3;
      const k = st.circK ?? 4;
      const r = Math.max(0.5, st.circR ?? 5);
      const ev = M.evaluateLocus('circle', { x: h + r, y: k }, { A: { x: h, y: k }, r });
      const stdPlain = ev.stdEq || `r² = ${fmt(r * r)}`;
      return en
        ? `Standard form [[${stdPlain}]] gives centre [[(${fmt(h)}, ${fmt(k)})]] and radius [[r = ${fmt(r)}]] directly`
        : `標準式 [[${stdPlain}]]：一眼讀出圓心 [[(${fmt(h)}, ${fmt(k)})]] 與半徑 [[r = ${fmt(r)}]]`;
    }
    if (st.phase === 'line') {
      return en
        ? 'Compare centre distance [[d]] vs [[r = 5]] — tangent hits at exactly 1 point (Δ = 0)'
        : '比較圓心距離 [[d]] 同半徑 [[r = 5]]：相切時 [[Δ = 0]] 且半徑 ⊥ 切線';
    }
    const cir = M.analyzeGeneralCircle(st.D, st.E, st.F, st.leadCoeff ?? 1);
    if (cir.reason === 'zero_leading_coefficient' || !cir.valid) return en ? '[[k = 0]] collapses the x² & y² terms — not a circle!' : '[[k = 0]] 令二次項消失，唔係圓方程！';
    if ((st.leadCoeff ?? 1) !== 1) return en ? `Divide every term by [[k = ${fmt(st.leadCoeff)}]] before completing the square` : `配方前記得全式先除首項係數 [[k = ${fmt(st.leadCoeff)}]]`;
    if (cir.status === 'point_circle') return en ? '[[r² = 0]] gives a single point circle' : '[[r² = 0]]：退化為單一點圓';
    if (cir.status === 'no_real_locus') return en ? '[[r² < 0]] has no real circle locus' : '[[r² < 0]]：無實數圓軌跡（虛圓）';
    return en
      ? `Centre [[(${fmt(cir.h)}, ${fmt(cir.k)})]], radius [[r = ${fmt(cir.r)}]]`
      : `配方得圓心 [[(${fmt(cir.h)}, ${fmt(cir.k)})]]、半徑 [[r = ${fmt(cir.r)}]]`;
  }
  if (sceneId === 's5') {
    if (st.phase === 'concyclic') return en ? 'Double 90° tangents make [[G, P, U, Q]] concyclic with diameter [[GU]]' : '切線雙 [[90°]] ⇒ [[G, P, U, Q]] 共圓，以 [[GU]] 為直徑';
    if (st.phase === 'chord') return en ? 'The perpendicular bisector of any chord always passes through centre [[G]]' : '任何弦嘅垂直平分線，必然穿過圓心 [[G]]';
    if (st.phase === 'incircle') {
      const rt = M.analyzeRightTriangleCircles(st.rtB ?? 6, st.rtC ?? 8);
      return rt.valid
        ? (en ? `Hypotenuse = circumcircle diameter [[R = ${fmt(rt.circumcircle.R)}]]; inradius [[r = ${fmt(rt.incircle.r)}]]` : `斜邊作直徑出外接圓 [[R = ${fmt(rt.circumcircle.R)}]]；內切圓半徑 [[r = ${fmt(rt.incircle.r)}]]`)
        : '';
    }
    return en
      ? 'Diameter [[AB]] subtends [[∠APB = 90°]] — remember endpoints A & B are excluded!'
      : '直徑 [[AB]] 對出 [[∠APB = 90°]] 圓軌跡，記住唔包端點 A、B！';
  }
  if (sceneId === 's6') {
    const t = M.analyzeTriangleCentres({ x: st.ax, y: st.ay }, { x: st.bx, y: st.by }, { x: st.cx, y: st.cy });
    const keys = ['O', 'I', 'G', 'H'];
    const hasExpPts = keys.some((k) => typeof st[`show${k}`] === 'boolean');
    const visPts = hasExpPts
      ? keys.filter((k) => Boolean(st[`show${k}`]))
      : (st.showAll ? keys : (keys.includes(st.active) ? [st.active] : []));
    const hasExpLines = keys.some((k) => typeof st[`line${k}`] === 'boolean');
    const visLines = hasExpLines
      ? keys.filter((k) => Boolean(st[`line${k}`]))
      : (st.phase === 'construct' ? visPts : []);
    if (visPts.length === 0 && visLines.length === 0) {
      return en
        ? 'No centre selected — toggle [[Pts]] or [[Lines]] below'
        : '未選擇四心 — 點選下方「[[點]]」或「[[線]]」自由配搭顯示';
    }
    if (st.phase === 'construct') {
      const step = Math.max(1, Math.min(7, Math.round(st.constrStep || 4)));
      const namesZh = { O: '外心 O（垂平線）', I: '內心 I（角平分線）', G: '重心 G（中線）', H: '垂心 H（高）' };
      const namesEn = { O: 'Circumcentre O (perp. bis.)', I: 'Incentre I (angle bis.)', G: 'Centroid G (medians)', H: 'Orthocentre H (altitudes)' };
      if (visLines.length === 0) {
        return en
          ? `Step ${step}/7 · [[${visPts.join(' · ')}]] — points only (lines hidden)`
          : `第 ${step}/7 步 · [[${visPts.join('・')}]] — 僅顯示位置（已隱藏對應線）`;
      }
      const activeK = visLines.includes(st.active) ? st.active : visLines[0];
      if (visLines.length === 1) {
        return en
          ? `Step ${step}/7 · [[${namesEn[activeK]}]] — watch all 3 lines & markers`
          : `第 ${step}/7 步 · [[${namesZh[activeK]}]] — 睇齊 3 條線同符號`;
      }
      return en
        ? `Step ${step}/7 · Comparing [[${visLines.join(' · ')}]] — 3 construction lines each`
        : `第 ${step}/7 步 · 同時比較 [[${visLines.join('・')}]] — 每組齊畫 3 條線`;
    }
    if (t.valid && t.triangleType === 'obtuse') {
      return en ? 'Obtuse △: BOTH [[O & H]] exit outside; [[I & G]] stay inside!' : '鈍角 △：外心 [[O]] 同垂心 [[H]] 一齊出界；內心 [[I]] 重心 [[G]] 永在形內！';
    }
    if (t.valid && (t.isEquilateral || !t.eulerLineValid)) {
      return en ? 'Equilateral △: [[O = I = G = H]] coincide (Euler line not unique)' : '等邊 △：[[O = I = G = H]] 四心重合（歐拉線不唯一）';
    }
    return en
      ? 'All earlier parts reunite here: [[O]] (perp. bis.), [[I]] (angle bis.), [[G]] (medians), [[H]] (altitudes)'
      : '前面學過嘅垂平線、角平分線、中點同垂線，喺呢度一次過匯聚成 [[O・I・G・H]]！';
  }
  return opts.fallback || '';
}

export function resolveTimelineNarration(sceneId, st, lang = 'zh', opts = {}) {
  return resolveLabSubtitle(sceneId, st, lang, opts);
}

export function resolveTutorCue(sceneId, st, lang = 'zh', plot = null, extra = {}) {
  const en = lang === 'en';
  const base = {
    cueId: `${sceneId}-idle`,
    mood: 'idle',
    trap: false,
    worldTarget: null,
    screenTarget: null,
    shortTip: en ? 'Drag points to explore!' : '拖動點試下變化！',
    deepTip: resolveLabSubtitle(sceneId, st, lang),
  };
  if (!st) return base;

  if (sceneId === 's0') {
    const h = st.circH ?? 0;
    const k = st.circK ?? 0;
    base.worldTarget = { x: h, y: k };
    base.shortTip = en ? 'Centre A sets (h, k)!' : '圓心 A 決定 (h, k)！';
    base.deepTip = en ? 'Equation (x−h)²+(y−k)² = r² comes directly from the distance formula PA = r.' : '圓方程其實就係距離公式 PA = r 兩邊平方！';
  } else if (sceneId === 's1') {
    base.worldTarget = { x: ((st.x1 ?? -2) + (st.x2 ?? 4)) / 2, y: ((st.y1 ?? -1) + (st.y2 ?? 3)) / 2 };
    base.shortTip = st.phase === 'hv'
      ? (en ? 'x = k has undefined slope' : '垂直線斜率未定義')
      : (en ? 'M is the exact midpoint' : 'M 係 AB 中點！');
    base.deepTip = en ? 'Midpoint M = ((x₁+x₂)/2, (y₁+y₂)/2) and slope m = (y₂−y₁)/(x₂−x₁).' : '記住中點係「座標加埋除二」，斜率係「y 差除以 x 差」。';
  } else if (sceneId === 's2') {
    if (st.mode === 'circle') {
      base.worldTarget = { x: st.locusAx ?? 1, y: st.locusAy ?? 1 };
      base.shortTip = en ? 'PA = r is a circle, NOT a line!' : 'PA = r 係圓，唔好當垂平線！';
    } else if (st.mode === 'parabola') {
      const fx = st.locusFocusX ?? 1;
      const fy = st.locusFocusY ?? 3;
      const dk = st.locusDirK ?? -1;
      const ev = M.evaluateLocus('parabola', { x: st.px ?? 5, y: st.py ?? 3 }, { focus: { x: fx, y: fy }, dirK: dk });
      base.worldTarget = { x: fx, y: fy };
      if (!ev.valid) {
        base.cueId = 's2-parabola-degen';
        base.mood = 'warn';
        base.trap = true;
        base.shortTip = en ? 'Focus cannot sit on L!' : '焦點唔可以疊喺準線上！';
      } else {
        base.shortTip = en ? 'Opens toward focus A!' : '拋物線開口向焦點 A！';
      }
    } else {
      base.worldTarget = { x: st.px ?? 0, y: st.py ?? 2 };
      base.shortTip = st.mode === 'angle'
        ? (en ? 'Always TWO ⊥ bisectors!' : '角平分線必有兩條！')
        : (en ? 'Use ⚙ to toggle snap!' : '點 ⚙ 可開吸附滑行！');
    }
    base.deepTip = resolveLabSubtitle(sceneId, st, lang);
  } else if (sceneId === 's3') {
    const prod = (st.m1 ?? 0.5) * (st.m2 ?? -2);
    const isTrap = st.phase === 'perp' && Math.abs((st.m2 ?? 0) + (st.m1 ?? 0)) < 0.05 && Math.abs(Math.abs(st.m1 ?? 0) - 1) > 0.1;
    if (isTrap) {
      base.cueId = 's3-sign-trap';
      base.mood = 'warn';
      base.trap = true;
      base.shortTip = en ? 'Sign-flip trap!' : '只加負號陷阱！';
      base.deepTip = en ? 'm₂ = −m₁ is NOT perpendicular unless m₁ = ±1. Use m₂ = −1/m₁!' : 'm₂ = −m₁ 唔會令 m₁m₂ = −1！要取負倒數 −1/m₁。';
    } else if (st.phase === 'perp' && Math.abs(prod + 1) < 0.06) {
      base.cueId = 's3-perp-ok';
      base.mood = 'eureka';
      base.shortTip = en ? '90° locked!' : '90° 垂直 ✓';
    }
  } else if (sceneId === 's4') {
    if (st.phase === 'standard') {
      base.worldTarget = { x: st.circH ?? 3, y: st.circK ?? 4 };
      base.shortTip = en ? 'Read (h, k) & r directly!' : '標準式一眼讀 (h, k) 同 r！';
    } else {
      const cir = M.analyzeGeneralCircle(st.D, st.E, st.F, st.leadCoeff ?? 1);
      if (st.phase !== 'line' && (st.leadCoeff ?? 1) !== 1) {
        base.cueId = 's4-lead-trap';
        base.mood = 'warn';
        base.trap = true;
        base.shortTip = en ? 'Divide by k first!' : '先除首項係數 k！';
        base.deepTip = en ? 'Never read (−D/2, −E/2) before dividing the whole equation by k.' : '切忌未除首項係數 k 就直接讀圓心 (−D/2, −E/2)！';
      } else if (cir.status === 'no_real_locus') {
        base.mood = 'warn';
        base.trap = true;
        base.shortTip = en ? 'r² < 0 → no real circle' : 'r² < 0 → 無實圓';
      }
    }
  } else if (sceneId === 's5') {
    if (st.phase === 'thales') {
      base.shortTip = en ? 'Exclude endpoints A, B!' : '唔包端點 A、B！';
      base.deepTip = en ? 'When P coincides with A or B, ∠APB is undefined — always draw hollow holes!' : '當 P 疊落 A 或 B 時唔成三角形，必須剔除兩點（空心圈）。';
    } else if (st.phase === 'concyclic') {
      base.shortTip = en ? '90° + 90° → concyclic GU' : '雙 90° → GU 作直徑共圓';
    } else if (st.phase === 'incircle') {
      base.shortTip = en ? 'Hypotenuse = diam. BC!' : '斜邊 BC = 外接圓直徑！';
      base.deepTip = en ? 'For any right triangle: R = a/2 and r = (b + c − a)/2.' : '直角三角形黃金公式：外接圓 R = a/2、內切圓 r = (b + c − a)/2。';
    }
  } else if (sceneId === 's6') {
    const t = M.analyzeTriangleCentres({ x: st.ax, y: st.ay }, { x: st.bx, y: st.by }, { x: st.cx, y: st.cy });
    if (t.valid && t.triangleType === 'obtuse') {
      base.mood = 'warn';
      base.trap = true;
      base.worldTarget = t.O;
      base.shortTip = en ? 'O & H exit obtuse △!' : '鈍角：O、H 走咗出界！';
    } else if (t.valid && (t.isEquilateral || !t.eulerLineValid)) {
      base.mood = 'eureka';
      base.shortTip = en ? 'All 4 coincide!' : '等邊：四心重合！';
    }
  }

  if (extra && extra.tourMode && extra.tourCue) {
    const tc = extra.tourCue;
    if (tc.tutorMood) {
      if (sceneId === 's6' && tc.tutorMood === 'warn') {
        const t = M.analyzeTriangleCentres({ x: st.ax, y: st.ay }, { x: st.bx, y: st.by }, { x: st.cx, y: st.cy });
        if (t.valid && t.triangleType === 'obtuse') base.mood = 'warn';
      } else {
        base.mood = tc.tutorMood;
      }
    }
    if (tc.spotlight && Number.isFinite(tc.spotlight.x) && Number.isFinite(tc.spotlight.y)) {
      base.worldTarget = { x: tc.spotlight.x, y: tc.spotlight.y };
    }
  }

  if (plot && base.worldTarget && typeof plot.X === 'function') {
    base.screenTarget = { x: plot.X(base.worldTarget.x), y: plot.Y(base.worldTarget.y) };
  }
  return base;
}
