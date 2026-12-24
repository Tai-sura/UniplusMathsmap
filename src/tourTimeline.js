/**
 * Zero-DOM Continuous Guided Tour Timeline — V5.2 (14-Cue Cinematic Storyboard)
 * Connects all 7 pure geometry stations via one recurring protagonist:
 *   - Hero Circle: O(3, 4), R = 5 passing through A(0, 0)  [x² + y² − 6x − 8y = 0]
 *   - Hero Right △: A(0, 0), B(6, 0), C(0, 8)  [6–8–10, midpoint M(3, 4) = O, incircle I(2, 2), r = 2]
 * Uses monotonic clock (`audioMode: 'speech'`) with optional Web Speech API narration,
 * smooth numeric tweens, hero ghost overlays, spotlight rings, tutor choreography,
 * and inter-station chapter cards.
 */

export const TOUR_TIMELINES = {
  s0: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 1 章', title: '點與圓心', sub: '由一點定距生出主角圓' },
      en: { kicker: 'Chapter 1', title: 'Point & Centre', sub: 'A fixed distance creates our hero circle' },
    },
    zh: {
      durationSec: 10.5,
      cues: [
        {
          tStart: 0, tEnd: 5,
          subtitle: '一切由一點 [[A(0, 0)]] 出發：守住定距 [[PA = 3]] 掃一圈，圓就誕生！',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 3, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { x: 0, y: 0, color: 'gold', from: 0.12, to: 0.65 },
        },
        {
          tStart: 5, tEnd: 10.5,
          subtitle: '將圓心移去 [[O(3, 4)]]、半徑 [[r = 5]]（剛好過原點）——記住呢個主角圓，佢會陪我哋行到最後！',
          set: { phase: 'shift', circH: 3, circK: 4, circR: 5, px: 0, py: 0, kineticDemo: true },
          tween: true, tweenDur: 1.8,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 0, color: 'green', from: 0.45, to: 0.98, badgeZh: '剛好過原點 (0,0)！', badgeEn: 'Passes (0,0)!' },
        },
      ],
    },
    en: {
      durationSec: 10.5,
      cues: [
        {
          tStart: 0, tEnd: 5,
          subtitle: 'Everything begins at one point [[A(0, 0)]] — keeping [[PA = 3]] sweeps out a circle.',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 3, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { x: 0, y: 0, color: 'gold', from: 0.12, to: 0.65 },
        },
        {
          tStart: 5, tEnd: 10.5,
          subtitle: 'Shift to our hero circle [[O(3, 4), r = 5]] passing through (0, 0) — remember it for the finale!',
          set: { phase: 'shift', circH: 3, circK: 4, circR: 5, px: 0, py: 0, kineticDemo: true },
          tween: true, tweenDur: 1.8,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 0, color: 'green', from: 0.45, to: 0.98, badgeZh: '剛好過原點 (0,0)！', badgeEn: 'Passes (0,0)!' },
        },
      ],
    },
  },
  s1: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 2 章', title: '多一點連線', sub: '主角圓上嘅直徑與中點' },
      en: { kicker: 'Chapter 2', title: 'Two Points & Line', sub: 'A diameter chord lands on the hero centre' },
    },
    zh: {
      durationSec: 10,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: '喺同一個主角圓上擺兩點 [[(6, 0)]] 同 [[(0, 8)]]：連線長 [[10]]，中點 [[M(3, 4)]] 正正撞番第 1 站圓心！',
          set: { phase: 'segment', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 3, y: 4, color: 'gold', from: 0.46, to: 0.98, badgeZh: 'M(3,4) = 主角圓心 O！', badgeEn: 'M(3,4) = Hero Centre O!' },
        },
        {
          tStart: 5.5, tEnd: 10,
          subtitle: '將呢條直徑延伸出去，就成為一般式直線 [[4x + 3y − 24 = 0]]（斜率 −4/3）。',
          set: { phase: 'line', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 3, y: 4, color: 'cyan', from: 0.35, to: 0.9 },
        },
      ],
    },
    en: {
      durationSec: 10,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: "Place [[(6, 0)]] and [[(0, 8)]] on that same circle: length is [[10]], and midpoint [[M(3, 4)]] hits Station 1's centre!",
          set: { phase: 'segment', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 3, y: 4, color: 'gold', from: 0.46, to: 0.98, badgeZh: 'M(3,4) = 主角圓心 O！', badgeEn: 'M(3,4) = Hero Centre O!' },
        },
        {
          tStart: 5.5, tEnd: 10,
          subtitle: 'Extend this chord into the general-form line [[4x + 3y − 24 = 0]] (slope −4/3).',
          set: { phase: 'line', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 3, y: 4, color: 'cyan', from: 0.35, to: 0.9 },
        },
      ],
    },
  },
  s2: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 3 章', title: '軌跡 Locus', sub: '垂平線與角平分線' },
      en: { kicker: 'Chapter 3', title: 'Locus', sub: 'Perpendicular & angle bisectors' },
    },
    zh: {
      durationSec: 11,
      cues: [
        {
          tStart: 0, tEnd: 6,
          subtitle: '而家放動點 P 堅持 [[PA = PB]]：佢會自動掃出一條穿過中點 [[(3, 4)]] 嘅[[垂直平分線]]！',
          set: { mode: 'bisector', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 3, py: 4, trail: [], kineticDemo: true },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'green', from: 0.35, to: 0.95, badgeZh: '必過中點 M(3,4)', badgeEn: 'Passes M(3,4)' },
        },
        {
          tStart: 6, tEnd: 11,
          subtitle: '換成同兩條相交線等距，就會掃出[[一對角平分線]]——呢兩套軌跡最後會決定三角形嘅心。',
          set: { mode: 'angle', locusOx: 0, locusOy: 0, locusAngleDeg: 60, px: 3, py: 1.73, trail: [], kineticDemo: true },
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'pink', from: 0.3, to: 0.95, badgeZh: '一對互垂 90°', badgeEn: 'Two ⊥ bisectors' },
        },
      ],
    },
    en: {
      durationSec: 11,
      cues: [
        {
          tStart: 0, tEnd: 6,
          subtitle: 'Now keep moving point P at [[PA = PB]]: it sweeps the [[perpendicular bisector]] right through midpoint [[(3, 4)]]!',
          set: { mode: 'bisector', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 3, py: 4, trail: [], kineticDemo: true },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'green', from: 0.35, to: 0.95, badgeZh: '必過中點 M(3,4)', badgeEn: 'Passes M(3,4)' },
        },
        {
          tStart: 6, tEnd: 11,
          subtitle: 'Equidistant from two intersecting lines sweeps [[two ⊥ angle bisectors]] — the second key to triangle centres.',
          set: { mode: 'angle', locusOx: 0, locusOy: 0, locusAngleDeg: 60, px: 3, py: 1.73, trail: [], kineticDemo: true },
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'pink', from: 0.3, to: 0.95, badgeZh: '一對互垂 90°', badgeEn: 'Two ⊥ bisectors' },
        },
      ],
    },
  },
  s3: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 4 章', title: '斜線與垂直', sub: '90° 負倒數與最短距離' },
      en: { kicker: 'Chapter 4', title: 'Slanted Lines', sub: '90° negative reciprocals & shortest distance' },
    },
    zh: {
      durationSec: 10.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: '點解頭先條垂平線剛好 90°？因為兩條斜線垂直必滿足 [[m₁ · m₂ = −1]]（負倒數，唔係只加負號）！',
          set: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: true },
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 1, color: 'green', from: 0.5, to: 0.98, badgeZh: '90° · m₁m₂ = −1', badgeEn: '90° · m₁m₂ = −1' },
        },
        {
          tStart: 5.5, tEnd: 10.5,
          subtitle: '由定點 P 跌條垂線落直線，垂足 F 定出[[最短距離 d]]——下一站就靠佢判斷直線幾時切圓。',
          set: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false },
          tutorStage: 'hop',
          spotlight: { x: 2.8, y: 0.4, color: 'gold', from: 0.5, to: 0.98, badgeZh: '垂足 F · 最短 d', badgeEn: 'Foot F · Shortest d' },
        },
      ],
    },
    en: {
      durationSec: 10.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: 'Why did that bisector hit at 90°? Perpendicular slopes must satisfy [[m₁ · m₂ = −1]] (negative reciprocal)!',
          set: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: true },
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 1, color: 'green', from: 0.5, to: 0.98, badgeZh: '90° · m₁m₂ = −1', badgeEn: '90° · m₁m₂ = −1' },
        },
        {
          tStart: 5.5, tEnd: 10.5,
          subtitle: 'Drop a perpendicular from P to L for [[shortest distance d = PF]] — the exact test for tangency next.',
          set: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false },
          tutorStage: 'hop',
          spotlight: { x: 2.8, y: 0.4, color: 'gold', from: 0.5, to: 0.98, badgeZh: '垂足 F · 最短 d', badgeEn: 'Foot F · Shortest d' },
        },
      ],
    },
  },
  s4: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 5 章', title: '圓方程與相切', sub: '主角圓回歸代數與 d = r' },
      en: { kicker: 'Chapter 5', title: 'Circle Equation', sub: 'Hero circle in algebra & tangent d = r' },
    },
    zh: {
      durationSec: 11,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: '用代數回收第 1 站主角圓：[[x² + y² − 6x − 8y = 0]] 一配方，即現圓心 [[(3, 4)]]、半徑 [[r = 5]]！',
          set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', from: 0.48, to: 0.96, badgeZh: '主角圓 O(3,4), r=5', badgeEn: 'Hero O(3,4), r=5' },
        },
        {
          tStart: 5.5, tEnd: 11,
          subtitle: '當斜線慢慢推近，圓心距離剛好 [[d = r]]（[[Δ = 0]]）就喺 90° 緊貼相切！',
          set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: true },
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { dynamic: 's4-tangent', color: 'green', from: 0.32, to: 0.85, badgeZh: 'd = r · 90° 相切！', badgeEn: 'd = r · 90° Tangent!' },
        },
      ],
    },
    en: {
      durationSec: 11,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: "Now see Station 1's hero circle in algebra: [[x² + y² − 6x − 8y = 0]] completes to centre [[(3, 4)]], [[r = 5]]!",
          set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', from: 0.48, to: 0.96, badgeZh: '主角圓 O(3,4), r=5', badgeEn: 'Hero O(3,4), r=5' },
        },
        {
          tStart: 5.5, tEnd: 11,
          subtitle: 'As a line glides toward a circle, [[d = r]] ([[Δ = 0]]) locks an exact 90° tangent!',
          set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: true },
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { dynamic: 's4-tangent', color: 'green', from: 0.32, to: 0.85, badgeZh: 'd = r · 90° 相切！', badgeEn: 'd = r · 90° Tangent!' },
        },
      ],
    },
  },
  s5: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 6 章', title: '直徑出內圓', sub: '6–8–10 直角 △ 鎖出雙圓' },
      en: { kicker: 'Chapter 6', title: 'Diameter & Incircle', sub: '6–8–10 right △ locks both circles' },
    },
    zh: {
      durationSec: 12,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: '直徑對出 [[∠APB = 90°]]（不含端點 A、B）——一個直角三角形正式喺圓入面誕生！',
          set: { phase: 'thales', locusAx: -3, locusAy: 0, locusBx: 3, locusBy: 0, px: 0, py: 3, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { dynamic: 's5-thales-p', color: 'green', from: 0.2, to: 0.92 },
        },
        {
          tStart: 5.5, tEnd: 12,
          subtitle: '睇 [[6–8–10]] 直角 △：斜邊正係主角[[外接圓 O(3, 4), R = 5]]，三條切線仲鎖出[[內切圓 I(2, 2), r = 2]]！',
          set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 2, y: 2, color: 'green', from: 0.62, to: 0.98, badgeZh: '內切圓 I(2,2), r=2', badgeEn: 'Incircle I(2,2), r=2' },
        },
      ],
    },
    en: {
      durationSec: 12,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          subtitle: 'A diameter subtends [[∠APB = 90°]] (excluding A & B) — giving birth to a right triangle inside the circle!',
          set: { phase: 'thales', locusAx: -3, locusAy: 0, locusBx: 3, locusBy: 0, px: 0, py: 3, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { dynamic: 's5-thales-p', color: 'green', from: 0.2, to: 0.92 },
        },
        {
          tStart: 5.5, tEnd: 12,
          subtitle: 'In our [[6–8–10]] right △: the hypotenuse builds hero [[circumcircle O(3, 4), R = 5]], while 3 tangents lock [[incircle I(2, 2), r = 2]]!',
          set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 2, y: 2, color: 'green', from: 0.62, to: 0.98, badgeZh: '內切圓 I(2,2), r=2', badgeEn: 'Incircle I(2,2), r=2' },
        },
      ],
    },
  },
  s6: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 7 章 · 大結局', title: '四心大匯聚', sub: 'O・I・G・H 與鈍角出界反轉' },
      en: { kicker: 'Chapter 7 · Finale', title: 'Four Centres Unite', sub: 'O, I, G, H & the obtuse breakout twist' },
    },
    zh: {
      durationSec: 12.5,
      cues: [
        {
          tStart: 0, tEnd: 6,
          subtitle: '大結局：前 6 站嘅中點、垂平線、角平分線、垂線同雙圓，喺同一隻 [[6–8–10]] △ 匯聚成 [[O・I・G・H]]！',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1, active: 'O' },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', from: 0.15, to: 0.95 },
        },
        {
          tStart: 6, tEnd: 12.5,
          subtitle: '壓軸反轉：拉成鈍角 △，[[O 同 H]] 齊齊飛出界，但仍然同 [[G]] 排喺同一條歐拉線上！想試陷阱隨時轉自由實驗。',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, euler: 1, active: 'O' },
          tween: true, tweenDur: 2.2,
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { dynamic: 's6-obtuse-out', color: 'pink', from: 0.42, to: 0.98, badgeZh: 'O、H 飛出界外！', badgeEn: 'O & H Fly Outside!' },
        },
      ],
    },
    en: {
      durationSec: 12.5,
      cues: [
        {
          tStart: 0, tEnd: 6,
          subtitle: 'Grand finale: midpoints, bisectors, altitudes & both circles unite on the same [[6–8–10]] △ as [[O, I, G, H]]!',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1, active: 'O' },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', from: 0.15, to: 0.95 },
        },
        {
          tStart: 6, tEnd: 12.5,
          subtitle: 'Final twist: drag to an obtuse △ — [[O & H]] fly outside, yet stay aligned with [[G]] on the Euler line! Explore traps freely anytime.',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, euler: 1, active: 'O' },
          tween: true, tweenDur: 2.2,
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { dynamic: 's6-obtuse-out', color: 'pink', from: 0.42, to: 0.98, badgeZh: 'O、H 飛出界外！', badgeEn: 'O & H Fly Outside!' },
        },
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

export function getTourChapterCard(sceneId, lang = 'zh') {
  const entry = TOUR_TIMELINES[sceneId] || TOUR_TIMELINES.s0;
  const lng = lang === 'en' ? 'en' : 'zh';
  const card = (entry.chapterCard && (entry.chapterCard[lng] || entry.chapterCard.zh)) || null;
  if (card) return { kicker: card.kicker, title: card.title, sub: card.sub };
  return { kicker: '', title: '', sub: '' };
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
