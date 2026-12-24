/**
 * Zero-DOM Continuous Guided Tour Timeline — V5.3 (22-Beat Slow-Paced Atomic Storyboard)
 * Strict "One-Beat, One-Change" progression across all 7 pure geometry stations:
 *   - Hero Circle: O(3, 4), R = 5 passing through A(0, 0)  [x² + y² − 6x − 8y = 0]
 *   - Hero Right △: A(0, 0), B(6, 0), C(0, 8)  [6–8–10, midpoint M(3, 4) = O, incircle I(2, 2), r = 2]
 * Uses monotonic clock (`audioMode: 'speech'`), delayed chained tweens (`tweenDelay`),
 * hero ghost memory overlays, motion arrows, spotlight rings, tutor choreography,
 * and continuity chapter cards.
 */

export const TOUR_TIMELINES = {
  s0: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 1 章', title: '點與圓心', sub: '由一點、兩點連線，慢慢掃出主角圓' },
      en: { kicker: 'Chapter 1', title: 'Point & Centre', sub: 'From one point and a segment to our hero circle' },
    },
    zh: {
      durationSec: 19.5,
      cues: [
        {
          tStart: 0, tEnd: 5.0,
          cueLabel: '兩點連線',
          subtitle: '一切由一點 [[A(0, 0)]] 開始；再加上第二點 [[P(3, 0)]]，兩點連成一段距離 [[PA = 3]]。',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 3, px: 3, py: 0, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { x: 0, y: 0, color: 'gold' },
        },
        {
          tStart: 5.0, tEnd: 10.0,
          cueLabel: '旋轉掃圓',
          subtitle: '釘實圓心 [[A(0, 0)]] 同剛性半徑 [[PA = 3]]，逆時針轉足一圈——圓就係咁掃出嚟！',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 3, px: 3, py: 0, kineticDemo: true },
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'cyan' },
        },
        {
          tStart: 10.0, tEnd: 14.5,
          cueLabel: '放大 r = 5',
          subtitle: '先唔郁圓心，淨係將半徑由 [[3]] 拉大到 [[5]]——對比舊圓虛影，成隻圓同心放大！',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 5, px: 5, py: 0, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.4,
          tutorStage: 'hop',
          spotlight: { x: 5, y: 0, color: 'gold', badgeZh: '半徑放大 r = 5', badgeEn: 'Radius expands to 5' },
        },
        {
          tStart: 14.5, tEnd: 19.5,
          cueLabel: '平移圓心',
          subtitle: '而家鎖實 [[r = 5]]，再將圓心移去 [[O(3, 4)]]——圓周剛好貼中起點 [[(0, 0)]]，呢個主角圓會陪我哋行到最後！',
          set: { phase: 'shift', circH: 3, circK: 4, circR: 5, px: 0, py: 0, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.85,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 0, color: 'green', badgeZh: '剛好過原點 (0,0)！', badgeEn: 'Passes (0,0)!' },
        },
      ],
    },
    en: {
      durationSec: 19.5,
      cues: [
        {
          tStart: 0, tEnd: 5.0,
          cueLabel: '2 Points → Line',
          subtitle: 'Start with just one point [[A(0, 0)]]; add [[P(3, 0)]], and connect them into distance [[PA = 3]].',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 3, px: 3, py: 0, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { x: 0, y: 0, color: 'gold' },
        },
        {
          tStart: 5.0, tEnd: 10.0,
          cueLabel: 'Sweep Circle',
          subtitle: 'Pin centre [[A(0, 0)]] with fixed radius [[PA = 3]] and rotate a full turn — a circle is born!',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 3, px: 3, py: 0, kineticDemo: true },
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'cyan' },
        },
        {
          tStart: 10.0, tEnd: 14.5,
          cueLabel: 'Expand r = 5',
          subtitle: 'Keep the centre fixed and expand only the radius from [[3]] to [[5]] — compare against the dashed original!',
          set: { phase: 'circle', circH: 0, circK: 0, circR: 5, px: 5, py: 0, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.4,
          tutorStage: 'hop',
          spotlight: { x: 5, y: 0, color: 'gold', badgeZh: '半徑放大 r = 5', badgeEn: 'Radius expands to 5' },
        },
        {
          tStart: 14.5, tEnd: 19.5,
          cueLabel: 'Shift Centre',
          subtitle: 'Now lock [[r = 5]] and shift the centre to [[O(3, 4)]] — it touches [[(0, 0)]] cleanly! Remember this hero circle.',
          set: { phase: 'shift', circH: 3, circK: 4, circR: 5, px: 0, py: 0, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.85,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 0, color: 'green', badgeZh: '剛好過原點 (0,0)！', badgeEn: 'Passes (0,0)!' },
        },
      ],
    },
  },
  s1: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 2 章', title: '多一點連線', sub: '承接第 1 章主角圓 O(3,4), r=5' },
      en: { kicker: 'Chapter 2', title: 'Two Points & Line', sub: 'Continuing from Hero Circle O(3,4), r=5' },
    },
    zh: {
      durationSec: 16.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '圓上取兩點',
          subtitle: '承接主角圓：先喺圓周放 [[A(6, 0)]] 同 [[B(0, 8)]]，再連起呢條長 [[10]] 嘅弦。',
          set: { phase: 'segment', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 6, y: 0, color: 'gold' },
        },
        {
          tStart: 5.5, tEnd: 11.0,
          cueLabel: '中點撞圓心',
          subtitle: '搵出兩點嘅中點 [[M(3, 4)]]——佢正正撞中第 1 章主角圓嘅圓心 [[O(3, 4)]]！',
          set: { phase: 'segment', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: 'M(3,4) = 主角圓心 O！', badgeEn: 'M(3,4) = Hero Centre O!' },
        },
        {
          tStart: 11.0, tEnd: 16.5,
          cueLabel: '延伸成直線',
          subtitle: '將呢條直徑由兩端向外平滑延伸，就變成一般式直線 [[4x + 3y − 24 = 0]]（斜率 −4/3）。',
          set: { phase: 'line', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 3, y: 4, color: 'cyan' },
        },
      ],
    },
    en: {
      durationSec: 16.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: 'Plot 2 Points',
          subtitle: 'On the hero circle, place [[A(6, 0)]] and [[B(0, 8)]], then draw the chord of length [[10]].',
          set: { phase: 'segment', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 6, y: 0, color: 'gold' },
        },
        {
          tStart: 5.5, tEnd: 11.0,
          cueLabel: 'Midpoint = O',
          subtitle: "Find midpoint [[M(3, 4)]] — it lands squarely on Chapter 1's hero circle centre [[O(3, 4)]]!",
          set: { phase: 'segment', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: 'M(3,4) = 主角圓心 O！', badgeEn: 'M(3,4) = Hero Centre O!' },
        },
        {
          tStart: 11.0, tEnd: 16.5,
          cueLabel: 'Extend to Line',
          subtitle: 'Extend this diameter outward from both ends into [[4x + 3y − 24 = 0]] (slope −4/3).',
          set: { phase: 'line', x1: 6, y1: 0, x2: 0, y2: 8 },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 3, y: 4, color: 'cyan' },
        },
      ],
    },
  },
  s2: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 3 章', title: '軌跡 Locus', sub: '承接第 2 章 A(6,0)、B(0,8) 與中點 M' },
      en: { kicker: 'Chapter 3', title: 'Locus', sub: 'Continuing from A(6,0), B(0,8) & midpoint M' },
    },
    zh: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '建立 PA = PB',
          subtitle: '先唔畫軌跡線：只放動點 P 企喺中點，亮出等長雙臂 [[PA = PB = 5]]。',
          set: { mode: 'bisector', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 3, py: 4, trail: [], kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'green', badgeZh: 'PA = PB = 5 ✓', badgeEn: 'PA = PB = 5 ✓' },
        },
        {
          tStart: 5.5, tEnd: 11.5,
          cueLabel: '掃出垂平線',
          subtitle: '守住 [[PA = PB]] 慢慢郁動 P——佢走過嘅腳印，就畫出穿過 [[M(3, 4)]] 嘅[[垂直平分線]]！',
          set: { mode: 'bisector', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 3, py: 4, trail: [], kineticDemo: true },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 3, y: 4, color: 'green', badgeZh: '必過中點 M(3,4)', badgeEn: 'Passes M(3,4)' },
        },
        {
          tStart: 11.5, tEnd: 17.5,
          cueLabel: '雙角平分線',
          subtitle: '換成同兩條相交線等距，會先長出一條、再長出另一條互垂嘅[[角平分線]]。',
          set: { mode: 'angle', locusOx: 0, locusOy: 0, locusAngleDeg: 60, px: 3, py: 1.73, trail: [], kineticDemo: true },
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'pink', badgeZh: '一對互垂 90°', badgeEn: 'Two ⊥ bisectors' },
        },
      ],
    },
    en: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: 'Balance PA = PB',
          subtitle: 'Before drawing any locus line, place P at midpoint M with equal glowing arms [[PA = PB = 5]].',
          set: { mode: 'bisector', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 3, py: 4, trail: [], kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'green', badgeZh: 'PA = PB = 5 ✓', badgeEn: 'PA = PB = 5 ✓' },
        },
        {
          tStart: 5.5, tEnd: 11.5,
          cueLabel: 'Trace Bisector',
          subtitle: 'Slide P keeping [[PA = PB]] — its path paints the [[perpendicular bisector]] straight through [[M(3, 4)]]!',
          set: { mode: 'bisector', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 3, py: 4, trail: [], kineticDemo: true },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 3, y: 4, color: 'green', badgeZh: '必過中點 M(3,4)', badgeEn: 'Passes M(3,4)' },
        },
        {
          tStart: 11.5, tEnd: 17.5,
          cueLabel: 'Angle Bisectors',
          subtitle: 'Equidistant from two intersecting lines grows two [[mutually ⊥ angle bisectors]], one after the other.',
          set: { mode: 'angle', locusOx: 0, locusOy: 0, locusAngleDeg: 60, px: 3, py: 1.73, trail: [], kineticDemo: true },
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'pink', badgeZh: '一對互垂 90°', badgeEn: 'Two ⊥ bisectors' },
        },
      ],
    },
  },
  s3: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 4 章', title: '斜線與垂直', sub: '解構第 3 章點解垂平線剛好 90°' },
      en: { kicker: 'Chapter 4', title: 'Slanted Lines', sub: "Why Station 3's bisector hits at exactly 90°" },
    },
    zh: {
      durationSec: 16.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '只加負號陷阱',
          subtitle: '常見錯誤：[[m₁ = 1/2]] 時以為只加負號 [[m₂ = −1/2]] 就垂直——睇住乘積 [[−0.25 ≠ −1]]！',
          set: { phase: 'perp', m1: 0.5, c1: 1, m2: -0.5, c2: 1, kineticDemo: false },
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { x: 0, y: 1, color: 'pink', badgeZh: '陷阱：m₁m₂ = −0.25 ≠ −1', badgeEn: 'Trap: m₁m₂ = −0.25 ≠ −1' },
        },
        {
          tStart: 5.5, tEnd: 11.0,
          cueLabel: '轉入 90° 鎖定',
          subtitle: '留低舊線虛影對比，慢轉去負倒數 [[m₂ = −2]]——啪一聲鎖定 [[90°]]（[[m₁m₂ = −1]]）！',
          set: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.45,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 1, color: 'green', badgeZh: '90° · m₁m₂ = −1', badgeEn: '90° · m₁m₂ = −1' },
        },
        {
          tStart: 11.0, tEnd: 16.5,
          cueLabel: '垂落最短距離',
          subtitle: '由定點 P 慢慢跌條垂線落直線，撞出垂足 F 同[[最短距離 d]]——下一章就靠佢睇切圓！',
          set: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false },
          tutorStage: 'hop',
          spotlight: { x: 2.8, y: 0.4, color: 'gold', badgeZh: '垂足 F · 最短 d', badgeEn: 'Foot F · Shortest d' },
        },
      ],
    },
    en: {
      durationSec: 16.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: 'Sign-Flip Trap',
          subtitle: 'Classic trap: for [[m₁ = 1/2]], flipping sign to [[m₂ = −1/2]] is NOT 90° — product is [[−0.25 ≠ −1]]!',
          set: { phase: 'perp', m1: 0.5, c1: 1, m2: -0.5, c2: 1, kineticDemo: false },
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { x: 0, y: 1, color: 'pink', badgeZh: '陷阱：m₁m₂ = −0.25 ≠ −1', badgeEn: 'Trap: m₁m₂ = −0.25 ≠ −1' },
        },
        {
          tStart: 5.5, tEnd: 11.0,
          cueLabel: 'Lock 90°',
          subtitle: 'Keep the trap dashed, then rotate slowly to the negative reciprocal [[m₂ = −2]] — locked at [[90°]]!',
          set: { phase: 'perp', m1: 0.5, c1: 1, m2: -2, c2: 1, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.45,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 1, color: 'green', badgeZh: '90° · m₁m₂ = −1', badgeEn: '90° · m₁m₂ = −1' },
        },
        {
          tStart: 11.0, tEnd: 16.5,
          cueLabel: 'Drop Foot F',
          subtitle: 'Drop a perpendicular slowly from P to L to find foot F and [[shortest distance d]] — key to tangency next!',
          set: { phase: 'foot', m1: 0.5, c1: -1, px: 1, py: 4, kineticDemo: false },
          tutorStage: 'hop',
          spotlight: { x: 2.8, y: 0.4, color: 'gold', badgeZh: '垂足 F · 最短 d', badgeEn: 'Foot F · Shortest d' },
        },
      ],
    },
  },
  s4: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 5 章', title: '圓方程與相切', sub: '承接第 1 章主角圓與第 4 章最短距離 d' },
      en: { kicker: 'Chapter 5', title: 'Circle Equation', sub: 'Hero Circle in algebra + shortest distance d' },
    },
    zh: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '主角圓實體化',
          subtitle: '回收第 1 章主角圓：[[x² + y² − 6x − 8y = 0]] 配方先出圓心 [[(3, 4)]]、伸半徑 [[5]]、再掃實圓！',
          set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: '主角圓 O(3,4), r=5', badgeEn: 'Hero O(3,4), r=5' },
        },
        {
          tStart: 5.5, tEnd: 11.5,
          cueLabel: '推近鎖定相切',
          subtitle: '斜線由圓外（0 交點）慢慢推近，去到 [[d = r]] 就定格鎖定 [[90°]] 相切（[[Δ = 0]]）！',
          set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 5 * Math.SQRT2, kineticDemo: false },
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { dynamic: 's4-tangent', color: 'green', badgeZh: 'd = r · 90° 相切！', badgeEn: 'd = r · 90° Tangent!' },
        },
        {
          tStart: 11.5, tEnd: 17.5,
          cueLabel: '切線變割線',
          subtitle: '留低綠色切線虛影，再推進入圓內——單一切點即刻一分為二，變成兩交點割線（[[Δ > 0]]）！',
          set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: false },
          tween: true, tweenDur: 2.0, tweenDelay: 0.6,
          tutorStage: 'hop',
          spotlight: { dynamic: 's4-secant', color: 'gold', badgeZh: 'Δ > 0 · 2 個交點', badgeEn: 'Δ > 0 · 2 Intersections' },
        },
      ],
    },
    en: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: 'Hero Circle Eq.',
          subtitle: "Completing [[x² + y² − 6x − 8y = 0]] reveals centre [[(3, 4)]], radius [[5]], then sweeps our hero circle!",
          set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: '主角圓 O(3,4), r=5', badgeEn: 'Hero O(3,4), r=5' },
        },
        {
          tStart: 5.5, tEnd: 11.5,
          cueLabel: 'Lock Tangent',
          subtitle: 'Glide a line in from outside (0 hits) and pause cleanly when [[d = r]] locks a [[90°]] tangent ([[Δ = 0]])!',
          set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 5 * Math.SQRT2, kineticDemo: false },
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { dynamic: 's4-tangent', color: 'green', badgeZh: 'd = r · 90° 相切！', badgeEn: 'd = r · 90° Tangent!' },
        },
        {
          tStart: 11.5, tEnd: 17.5,
          cueLabel: 'Tangent → Secant',
          subtitle: 'Keep the tangent ghost, push deeper — the single touch splits into 2 secant points ([[Δ > 0]])!',
          set: { phase: 'line', lineKind: 'slope', lineM: 1, lineB: 3, kineticDemo: false },
          tween: true, tweenDur: 2.0, tweenDelay: 0.6,
          tutorStage: 'hop',
          spotlight: { dynamic: 's4-secant', color: 'gold', badgeZh: 'Δ > 0 · 2 個交點', badgeEn: 'Δ > 0 · 2 Intersections' },
        },
      ],
    },
  },
  s5: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 6 章', title: '直徑出內圓', sub: '由直徑 90° 過渡去主角 6–8–10 雙圓' },
      en: { kicker: 'Chapter 6', title: 'Diameter & Incircle', sub: 'From diameter 90° to the 6–8–10 dual circles' },
    },
    zh: {
      durationSec: 18.0,
      cues: [
        {
          tStart: 0, tEnd: 6.0,
          cueLabel: '直徑對 90°',
          subtitle: '先只見直徑 [[AB]]（兩端空心剔除）；動點 P 保持 [[∠APB = 90°]] 慢慢掃出完整圓周！',
          set: { phase: 'thales', locusAx: -3, locusAy: 0, locusBx: 3, locusBy: 0, px: 0, py: 3, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { dynamic: 's5-thales-p', color: 'green' },
        },
        {
          tStart: 6.0, tEnd: 12.0,
          cueLabel: '6-8-10 外接圓',
          subtitle: '換入主角 [[6–8–10]] 直角 △：斜邊作直徑，剛好掃回第 1 章[[外接圓 O(3, 4), R = 5]]！',
          set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: '主角外接圓 O(3,4), R=5', badgeEn: 'Hero Circumcircle R=5' },
        },
        {
          tStart: 12.0, tEnd: 18.0,
          cueLabel: '三切線出內圓',
          subtitle: '喺 △ 入面亮出 [[I(2, 2)]]，伸出 3 條垂直切線半徑，再將[[內切圓 r = 2]]慢慢充氣貼齊三邊！',
          set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 2, y: 2, color: 'green', badgeZh: '內切圓 I(2,2), r=2', badgeEn: 'Incircle I(2,2), r=2' },
        },
      ],
    },
    en: {
      durationSec: 18.0,
      cues: [
        {
          tStart: 0, tEnd: 6.0,
          cueLabel: 'Diameter 90°',
          subtitle: 'Start with diameter [[AB]] (hollow endpoints excluded); P keeps [[∠APB = 90°]] to sweep the circle!',
          set: { phase: 'thales', locusAx: -3, locusAy: 0, locusBx: 3, locusBy: 0, px: 0, py: 3, kineticDemo: true },
          tutorStage: 'fly-in',
          spotlight: { dynamic: 's5-thales-p', color: 'green' },
        },
        {
          tStart: 6.0, tEnd: 12.0,
          cueLabel: '6-8-10 Circumcircle',
          subtitle: "Draw our [[6–8–10]] right △: the hypotenuse sweeps back Chapter 1's [[circumcircle O(3, 4), R = 5]]!",
          set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: '主角外接圓 O(3,4), R=5', badgeEn: 'Hero Circumcircle R=5' },
        },
        {
          tStart: 12.0, tEnd: 18.0,
          cueLabel: '3 Tangents → Incircle',
          subtitle: 'Inside the △, spot [[I(2, 2)]], drop 3 perpendicular radii, and inflate [[incircle r = 2]] tangent to all 3 sides!',
          set: { phase: 'incircle', rtB: 6, rtC: 8, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 2, y: 2, color: 'green', badgeZh: '內切圓 I(2,2), r=2', badgeEn: 'Incircle I(2,2), r=2' },
        },
      ],
    },
  },
  s6: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 7 章 · 大結局', title: '四心大匯聚', sub: '承接第 6 章 6–8–10 雙圓，四心匯聚大結局' },
      en: { kicker: 'Chapter 7 · Finale', title: 'Four Centres Unite', sub: 'Uniting all 6 stations on our 6–8–10 hero △' },
    },
    zh: {
      durationSec: 19.0,
      cues: [
        {
          tStart: 0, tEnd: 6.5,
          cueLabel: '四心逐一作圖',
          subtitle: '先畫輔助線再出心：垂平線出 [[O]]、角平分線出 [[I]]、中線出 [[G]]、垂線出 [[H]]！',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1, active: 'O' },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold' },
        },
        {
          tStart: 6.5, tEnd: 12.0,
          cueLabel: '連成歐拉線',
          subtitle: '睇 [[H → G → O]]：金色光筆一筆穿過三點，連成比例 2:1 嘅[[歐拉線]]！',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1, active: 'O' },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 2, y: 8 / 3, color: 'gold', badgeZh: '歐拉線 H—G—O (2:1)', badgeEn: 'Euler Line H—G—O (2:1)' },
        },
        {
          tStart: 12.0, tEnd: 19.0,
          cueLabel: '鈍角破框反轉',
          subtitle: '慢鏡將 [[C(0, 8)]] 沿箭嘴拉去鈍角——[[O 同 H]] 齊齊飛出界外，但仍然死貼歐拉線！想試陷阱隨時轉自由實驗。',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, euler: 1, active: 'O' },
          tween: true, tweenDur: 2.8, tweenDelay: 0.9,
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { dynamic: 's6-obtuse-out', color: 'pink', badgeZh: 'O、H 飛出界外！', badgeEn: 'O & H Fly Outside!' },
        },
      ],
    },
    en: {
      durationSec: 19.0,
      cues: [
        {
          tStart: 0, tEnd: 6.5,
          cueLabel: 'Build O, I, G, H',
          subtitle: 'Lines first, centres next: perp. bisectors → [[O]], angle bisectors → [[I]], medians → [[G]], altitudes → [[H]]!',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1, active: 'O' },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold' },
        },
        {
          tStart: 6.5, tEnd: 12.0,
          cueLabel: 'Draw Euler Line',
          subtitle: 'Watch [[H → G → O]] connect in one golden stroke — the 2:1 [[Euler line]]!',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8, showAll: true, euler: 1, active: 'O' },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 2, y: 8 / 3, color: 'gold', badgeZh: '歐拉線 H—G—O (2:1)', badgeEn: 'Euler Line H—G—O (2:1)' },
        },
        {
          tStart: 12.0, tEnd: 19.0,
          cueLabel: 'Obtuse Breakout',
          subtitle: 'Pull [[C(0, 8)]] slowly along the arrow into an obtuse △ — [[O & H]] escape outside yet stay locked on the Euler line!',
          set: { phase: 'free', ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5, showAll: true, euler: 1, active: 'O' },
          tween: true, tweenDur: 2.8, tweenDelay: 0.9,
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { dynamic: 's6-obtuse-out', color: 'pink', badgeZh: 'O、H 飛出界外！', badgeEn: 'O & H Fly Outside!' },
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
