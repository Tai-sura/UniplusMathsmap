/**
 * Zero-DOM Continuous Guided Tour Timeline — V5.0 (7 Pure Geometry Stations)
 * Uses monotonic clock (`audioMode: 'speech'`) with optional Web Speech API narration
 * so all 7 stations glide seamlessly without waiting/interrupt gates.
 */

export const TOUR_TIMELINES = {
  s0: {
    audioMode: 'speech',
    zh: {
      durationSec: 12,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: '一切由一點 [[A(0, 0)]] 開始，保持定距 [[PA = 3]] 掃一圈就係圓！', set: { phase: 'circle', circH: 0, circK: 0, circR: 3, kineticDemo: true } },
        { tStart: 4, tEnd: 8, subtitle: '移開圓心去 [[A(2, −1)]]：方程同步變成 [[(x − 2)² + (y + 1)² = 16]]。', set: { phase: 'shift', circH: 2, circK: -1, circR: 4, kineticDemo: true } },
        { tStart: 8, tEnd: 12, subtitle: '只要比較 [[PA]] 同半徑 [[r]]，即知點 P 在圓內、圓上定圓外。', set: { phase: 'check', circH: 1, circK: 2, circR: 3, px: 4.5, py: 4, kineticDemo: false } },
      ],
    },
    en: {
      durationSec: 12,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: 'Start at one point [[A(0, 0)]] — keeping [[PA = 3]] sweeps out a circle.', set: { phase: 'circle', circH: 0, circK: 0, circR: 3, kineticDemo: true } },
        { tStart: 4, tEnd: 8, subtitle: 'Shift centre to [[A(2, −1)]]: equation updates to [[(x − 2)² + (y + 1)² = 16]].', set: { phase: 'shift', circH: 2, circK: -1, circR: 4, kineticDemo: true } },
        { tStart: 8, tEnd: 12, subtitle: 'Compare [[PA]] with [[r]] to tell if P lies inside, on, or outside the circle.', set: { phase: 'check', circH: 1, circK: 2, circR: 3, px: 4.5, py: 4, kineticDemo: false } },
      ],
    },
  },
  s1: {
    audioMode: 'speech',
    zh: {
      durationSec: 12,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: '加多一點 B：兩點連線即得 [[距離 |AB|]] 同 [[中點 M]]。', set: { phase: 'segment', x1: -2, y1: -1, x2: 4, y2: 3 } },
        { tStart: 4, tEnd: 8, subtitle: '延伸線段就得到一般式直線方程 [[Ax + By + C = 0]]。', set: { phase: 'line', x1: -2, y1: 0, x2: 2, y2: 4 } },
        { tStart: 8, tEnd: 12, subtitle: '特別情形：垂直線 [[x = 3]] 斜率未定義，與水平線 [[y = 2]] 垂直。', set: { phase: 'hv', x0: 3, y0: 2 } },
      ],
    },
    en: {
      durationSec: 12,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: 'Add point B to measure exact [[distance |AB|]] and [[midpoint M]].', set: { phase: 'segment', x1: -2, y1: -1, x2: 4, y2: 3 } },
        { tStart: 4, tEnd: 8, subtitle: 'Extend segment AB into the general-form line [[Ax + By + C = 0]].', set: { phase: 'line', x1: -2, y1: 0, x2: 2, y2: 4 } },
        { tStart: 8, tEnd: 12, subtitle: 'Vertical [[x = 3]] (undefined slope) meets horizontal [[y = 2]] at 90°.', set: { phase: 'hv', x0: 3, y0: 2 } },
      ],
    },
  },
  s2: {
    audioMode: 'speech',
    zh: {
      durationSec: 16,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: '保持 [[PA = PB]]，動點 P 掃出 AB 嘅[[垂直平分線]]！', set: { mode: 'bisector', locusAx: -2, locusAy: 0, locusBx: 4, locusBy: 2, kineticDemo: true } },
        { tStart: 4, tEnd: 8, subtitle: '到定線距離恆為 [[d = 2]]，上下兩側合成一對平行線。', set: { mode: 'parallel', locusM: 0, locusRefK: 2, locusD: 2, kineticDemo: true } },
        { tStart: 8, tEnd: 12, subtitle: '與兩條平行線等距，軌跡係正中間嗰條[[中線]]。', set: { mode: 'midline', locusM: 1, locusC1: 4, locusC2: -2, kineticDemo: true } },
        { tStart: 12, tEnd: 16, subtitle: '與兩條相交直線等距，記得係[[一對互相垂直的角平分線]]！', set: { mode: 'angle', locusAngleDeg: 60, kineticDemo: true } },
      ],
    },
    en: {
      durationSec: 16,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: 'Keeping [[PA = PB]] sweeps the [[perpendicular bisector]] of AB.', set: { mode: 'bisector', locusAx: -2, locusAy: 0, locusBx: 4, locusBy: 2, kineticDemo: true } },
        { tStart: 4, tEnd: 8, subtitle: 'Fixed distance [[d = 2]] from a line yields a pair of parallel lines.', set: { mode: 'parallel', locusM: 0, locusRefK: 2, locusD: 2, kineticDemo: true } },
        { tStart: 8, tEnd: 12, subtitle: 'Equidistant from two parallel lines → the [[parallel midline]].', set: { mode: 'midline', locusM: 1, locusC1: 4, locusC2: -2, kineticDemo: true } },
        { tStart: 12, tEnd: 16, subtitle: 'Equidistant from two intersecting lines → [[two ⊥ angle bisectors]].', set: { mode: 'angle', locusAngleDeg: 60, kineticDemo: true } },
      ],
    },
  },
  s3: {
    audioMode: 'speech',
    zh: {
      durationSec: 14,
      cues: [
        { tStart: 0, tEnd: 3.5, subtitle: '兩條斜線斜率唔同，就會相交得[[唯一交點]]。', set: { phase: 'intersect', m1: 1, c1: 1, m2: -0.5, c2: 4, kineticDemo: false } },
        { tStart: 3.5, tEnd: 7, subtitle: '斜率相等 [[m₁ = m₂]]，兩線保持平行永不相交。', set: { phase: 'parallel', m1: 1, c1: 2, m2: 1, c2: -2, kineticDemo: false } },
        { tStart: 7, tEnd: 10.5, subtitle: '記住垂直條件係 [[m₁ · m₂ = −1]]，唔係只加負號！', set: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: true } },
        { tStart: 10.5, tEnd: 14, subtitle: '過定點 P 作垂線落 L，垂足 F 定出[[最短距離 d]]。', set: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false } },
      ],
    },
    en: {
      durationSec: 14,
      cues: [
        { tStart: 0, tEnd: 3.5, subtitle: 'Distinct slopes meet at [[one unique intersection]].', set: { phase: 'intersect', m1: 1, c1: 1, m2: -0.5, c2: 4, kineticDemo: false } },
        { tStart: 3.5, tEnd: 7, subtitle: 'Equal slopes [[m₁ = m₂]] keep two lines parallel.', set: { phase: 'parallel', m1: 1, c1: 2, m2: 1, c2: -2, kineticDemo: false } },
        { tStart: 7, tEnd: 10.5, subtitle: 'Perpendicular lines satisfy [[m₁ · m₂ = −1]] — take the negative reciprocal!', set: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: true } },
        { tStart: 10.5, tEnd: 14, subtitle: 'Dropping a perpendicular from P to L gives the [[shortest distance PF]].', set: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false } },
      ],
    },
  },
  s4: {
    audioMode: 'speech',
    zh: {
      durationSec: 14,
      cues: [
        { tStart: 0, tEnd: 3.5, subtitle: '將圓方程展開成一般式，配方可即時判定[[實圓／點圓／虛圓]]。', set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false } },
        { tStart: 3.5, tEnd: 7, subtitle: '常見陷阱：[[2x² + 2y²]] 必須先全式除以 2 先可以讀圓心！', set: { phase: 'general', D: -8, E: 12, F: -10, leadCoeff: 2, kineticDemo: false } },
        { tStart: 7, tEnd: 10.5, subtitle: '圓與斜線相交：[[Δ = 0]] 即相切，圓心距離 [[d = r]]。', set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: true } },
        { tStart: 10.5, tEnd: 14, subtitle: '垂直線 [[x = 5]] 同樣可以同圓 x² + y² = 25 相切！', set: { phase: 'line', lineKind: 'vertical', xVert: 5, kineticDemo: false } },
      ],
    },
    en: {
      durationSec: 14,
      cues: [
        { tStart: 0, tEnd: 3.5, subtitle: 'Complete the square to test [[real circle, point circle, or empty locus]].', set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false } },
        { tStart: 3.5, tEnd: 7, subtitle: 'Trap: divide [[2x² + 2y²]] by 2 before reading the centre!', set: { phase: 'general', D: -8, E: 12, F: -10, leadCoeff: 2, kineticDemo: false } },
        { tStart: 7, tEnd: 10.5, subtitle: 'Slanted line hits circle: [[Δ = 0]] means tangent ([[d = r]]).', set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: true } },
        { tStart: 10.5, tEnd: 14, subtitle: 'Vertical line [[x = 5]] is tangent to x² + y² = 25 cleanly.', set: { phase: 'line', lineKind: 'vertical', xVert: 5, kineticDemo: false } },
      ],
    },
  },
  s5: {
    audioMode: 'speech',
    zh: {
      durationSec: 16,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: '直徑 AB 對出 [[∠APB = 90°]]（Thales 圓），記住[[不含端點 A、B]]！', set: { phase: 'thales', kineticDemo: true } },
        { tStart: 4, tEnd: 8, subtitle: '圓外切線雙 [[90°]] ⇒ G, P, U, Q 四點共圓，以 [[GU]] 為直徑！', set: { phase: 'concyclic', extUx: 10, extUy: 4, kineticDemo: true } },
        { tStart: 8, tEnd: 12, subtitle: '任意弦 AB 嘅垂直平分線，必然穿過圓心 [[G(3, 4)]]。', set: { phase: 'chord', kineticDemo: true } },
        { tStart: 12, tEnd: 16, subtitle: '直角 △ 斜邊作直徑出[[外接圓]]，入面仲有[[內切圓 r = (b+c−a)/2]]！', set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false } },
      ],
    },
    en: {
      durationSec: 16,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: 'Diameter AB gives [[∠APB = 90°]] — endpoints A & B are excluded.', set: { phase: 'thales', kineticDemo: true } },
        { tStart: 4, tEnd: 8, subtitle: 'Two tangent right angles make G, P, U, Q [[concyclic on diameter GU]].', set: { phase: 'concyclic', extUx: 10, extUy: 4, kineticDemo: true } },
        { tStart: 8, tEnd: 12, subtitle: 'Perpendicular bisector of any chord always passes through centre [[G]].', set: { phase: 'chord', kineticDemo: true } },
        { tStart: 12, tEnd: 16, subtitle: 'Right △: hypotenuse = [[circumcircle diameter]], plus [[incircle r = (b+c−a)/2]].', set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false } },
      ],
    },
  },
  s6: {
    audioMode: 'speech',
    zh: {
      durationSec: 14,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: '直角三角形：外心 [[O]] 企喺斜邊中點，垂心 [[H]] 企喺直角頂點。', set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1 } },
        { tStart: 4, tEnd: 8, subtitle: '鈍角三角形：外心 [[O]] 同垂心 [[H]] 會一齊飛出三角形外部！', set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, euler: 1 } },
        { tStart: 8, tEnd: 11, subtitle: '等邊三角形：[[O = I = G = H]] 四心重合。', set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 3, cy: 3 * Math.sqrt(3), showAll: true, euler: 1 } },
        { tStart: 11, tEnd: 14, subtitle: '切換作圖模式，逐步睇清每一顆心點樣由幾何條件鎖死！', set: { phase: 'construct', ax: 0, ay: 0, bx: 6, by: 0, cx: 2, cy: 6.5, showAll: false, constrStep: 5, active: 'O' } },
      ],
    },
    en: {
      durationSec: 14,
      cues: [
        { tStart: 0, tEnd: 4, subtitle: 'Right △: [[O]] sits on the hypotenuse midpoint and [[H]] at the 90° vertex.', set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1 } },
        { tStart: 4, tEnd: 8, subtitle: 'Obtuse △: BOTH [[O & H]] move outside the triangle!', set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, euler: 1 } },
        { tStart: 8, tEnd: 11, subtitle: 'Equilateral △: [[O = I = G = H]] coincide at one point.', set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 3, cy: 3 * Math.sqrt(3), showAll: true, euler: 1 } },
        { tStart: 11, tEnd: 14, subtitle: 'Use Construction steps to see each geometric condition lock one Centre.', set: { phase: 'construct', ax: 0, ay: 0, bx: 6, by: 0, cx: 2, cy: 6.5, showAll: false, constrStep: 5, active: 'O' } },
      ],
    },
  },
};

export function getTourTimeline(sceneId, lang = 'zh') {
  const entry = TOUR_TIMELINES[sceneId] || TOUR_TIMELINES.s0;
  const lng = lang === 'en' ? 'en' : 'zh';
  const branch = entry[lng] || entry.zh;
  return { audioMode: entry.audioMode || 'speech', ...branch };
}

export function getTourCueAtTime(sceneId, lang = 'zh', timeSec = 0) {
  const tl = getTourTimeline(sceneId, lang);
  const cues = tl.cues || [];
  if (!cues.length) return { index: 0, cue: null, timeline: tl };
  const t = Math.max(0, Math.min(tl.durationSec, Number(timeSec) || 0));
  for (let i = 0; i < cues.length; i++) {
    if (t < cues[i].tEnd || i === cues.length - 1) {
      return { index: i, cue: cues[i], timeline: tl };
    }
  }
  return { index: cues.length - 1, cue: cues[cues.length - 1], timeline: tl };
}

export function getTourCueWeights(sceneId, lang = 'zh') {
  const tl = getTourTimeline(sceneId, lang);
  return (tl.cues || []).map((c) => Math.max(0.1, c.tEnd - c.tStart));
}

export function getTourCueStartFrac(sceneId, lang = 'zh', idx = 0) {
  const tl = getTourTimeline(sceneId, lang);
  const c = (tl.cues || [])[Math.max(0, Math.min((tl.cues || []).length - 1, idx))];
  return c ? c.tStart / Math.max(0.1, tl.durationSec) : 0;
}

export function getTourCueEndFrac(sceneId, lang = 'zh', idx = 0) {
  const tl = getTourTimeline(sceneId, lang);
  const c = (tl.cues || [])[Math.max(0, Math.min((tl.cues || []).length - 1, idx))];
  return c ? c.tEnd / Math.max(0.1, tl.durationSec) : 1;
}
