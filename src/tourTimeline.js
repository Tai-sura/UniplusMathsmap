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
      zh: { kicker: '第 3 章', title: '軌跡 Locus', sub: '直接從上章延伸直線與中點 M(3,4) 轉出垂平線' },
      en: { kicker: 'Chapter 3', title: 'Locus', sub: 'Continuing straight from the extended line & midpoint M(3,4)' },
    },
    zh: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '建立 PA = PB',
          subtitle: '承接直線同中點：收回兩端延伸，只留動點 P 企喺 M 亮出等長雙臂 [[PA = PB = 5]]。',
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
          subtitle: '拉近原點 [[(0, 0)]] 睇兩條相交線：會先後長出一對互垂 [[90°]] 嘅[[角平分線]]，交棒去下一章檢驗斜率！',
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
          subtitle: 'Continuing from the line & M, retract the outer rays and balance glowing arms [[PA = PB = 5]].',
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
          subtitle: 'Shift to [[(0, 0)]]: two intersecting lines grow a [[90° ⊥ bisector pair]], handing off to slope checks next!',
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
      zh: { kicker: '第 4 章', title: '斜線與垂直', sub: '原地承接原點 (0,0) 互垂雙線，拆解 m₁m₂ = −1' },
      en: { kicker: 'Chapter 4', title: 'Slanted Lines', sub: 'From the 90° pair at (0,0) to m₁m₂ = −1 & d = 5' },
    },
    zh: {
      durationSec: 16.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '只加負號陷阱',
          subtitle: '承接剛才 [[(0, 0)]] 嘅互垂線：常見錯誤以為 [[m₁ = 1/2]] 只加負號 [[m₂ = −1/2]] 就垂直——其實 [[−0.25 ≠ −1]]！',
          set: { phase: 'perp', m1: 0.5, c1: 0, m2: -0.5, c2: 0, kineticDemo: false },
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { x: 0, y: 0, color: 'pink', badgeZh: '陷阱：m₁m₂ = −0.25 ≠ −1', badgeEn: 'Trap: m₁m₂ = −0.25 ≠ −1' },
        },
        {
          tStart: 5.5, tEnd: 11.0,
          cueLabel: '轉入 90° 鎖定',
          subtitle: '留低舊線虛影對比，慢轉去負倒數 [[m₂ = −2]]——啪一聲喺 [[(0, 0)]] 鎖定 [[90°]]（[[m₁m₂ = −1]]）！',
          set: { phase: 'perp', m1: 0.5, c1: 0, m2: -2, c2: 0, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.45,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 0, color: 'green', badgeZh: '90° · m₁m₂ = −1', badgeEn: '90° · m₁m₂ = −1' },
        },
        {
          tStart: 11.0, tEnd: 16.5,
          cueLabel: '垂落最短距離',
          subtitle: '承接返主角圓心 [[O(3, 4)]]：作垂線落 [[3x + 4y = 0]]，撞出垂足 [[F(0, 0)]] 同整數最短距離 [[d = 5]]——下一章就用呢段 d 睇切圓！',
          set: { phase: 'foot', m1: -0.75, c1: 0, px: 3, py: 4, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'gold', badgeZh: '垂足 F(0,0) · 最短 d = 5', badgeEn: 'Foot F(0,0) · Shortest d = 5' },
        },
      ],
    },
    en: {
      durationSec: 16.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: 'Sign-Flip Trap',
          subtitle: 'From the 90° pair at [[(0, 0)]]: flipping [[m₁ = 1/2]] to [[m₂ = −1/2]] is NOT 90° — product is [[−0.25 ≠ −1]]!',
          set: { phase: 'perp', m1: 0.5, c1: 0, m2: -0.5, c2: 0, kineticDemo: false },
          tutorStage: 'pop-in', tutorMood: 'warn',
          spotlight: { x: 0, y: 0, color: 'pink', badgeZh: '陷阱：m₁m₂ = −0.25 ≠ −1', badgeEn: 'Trap: m₁m₂ = −0.25 ≠ −1' },
        },
        {
          tStart: 5.5, tEnd: 11.0,
          cueLabel: 'Lock 90°',
          subtitle: 'Keep the trap dashed, then rotate slowly to [[m₂ = −2]] — locked at [[90°]] right at [[(0, 0)]]!',
          set: { phase: 'perp', m1: 0.5, c1: 0, m2: -2, c2: 0, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.45,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { x: 0, y: 0, color: 'green', badgeZh: '90° · m₁m₂ = −1', badgeEn: '90° · m₁m₂ = −1' },
        },
        {
          tStart: 11.0, tEnd: 16.5,
          cueLabel: 'Drop Foot F',
          subtitle: 'Return to hero centre [[O(3, 4)]]: drop a perpendicular to [[3x + 4y = 0]] to hit foot [[F(0, 0)]] with exact distance [[d = 5]] — ready for tangency next!',
          set: { phase: 'foot', m1: -0.75, c1: 0, px: 3, py: 4, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { x: 0, y: 0, color: 'gold', badgeZh: '垂足 F(0,0) · 最短 d = 5', badgeEn: 'Foot F(0,0) · Shortest d = 5' },
        },
      ],
    },
  },
  s4: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 5 章', title: '圓方程與相切', sub: '由剛才 d = 5 原地掃出主角圓，再證 F(0,0) 相切' },
      en: { kicker: 'Chapter 5', title: 'Circle Equation', sub: 'From d = 5 directly to Hero Circle tangency at F(0,0)' },
    },
    zh: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: '主角圓實體化',
          subtitle: '承接剛才 [[O(3, 4)]] 到 [[F(0, 0)]] 嘅 [[d = 5]]：以佢做半徑掃出一般式 [[x² + y² − 6x − 8y = 0]]，圓心 [[(3, 4)]]、半徑 [[5]]！',
          set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: '主角圓 O(3,4), r=5', badgeEn: 'Hero O(3,4), r=5' },
        },
        {
          tStart: 5.5, tEnd: 11.5,
          cueLabel: '推近鎖定相切',
          subtitle: '喺同一隻主角圓上，將 [[3x + 4y = c]] 由圓外推近至 [[F(0, 0)]]——[[d = r = 5]] 鎖定 [[90°]] 相切（[[Δ = 0]]）！',
          set: { phase: 'line', lineKind: 'slope', lineCx: 3, lineCy: 4, lineCr: 5, lineM: -0.75, lineB: 0, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { dynamic: 's4-tangent', color: 'green', badgeZh: 'd = r = 5 · 90° 相切！', badgeEn: 'd = r = 5 · 90° Tangent!' },
        },
        {
          tStart: 11.5, tEnd: 17.5,
          cueLabel: '切線變直徑',
          subtitle: '留低綠色切線虛影，繼續推進穿過圓心 [[O(3, 4)]]——切點一分為二，變成過圓心嘅[[兩交點直徑]]（[[Δ > 0]]）！',
          set: { phase: 'line', lineKind: 'slope', lineCx: 3, lineCy: 4, lineCr: 5, lineM: -0.75, lineB: 6.25, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.6,
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { dynamic: 's4-secant', color: 'gold', badgeZh: 'Δ > 0 · 割線變直徑', badgeEn: 'Δ > 0 · Secant → Diameter' },
        },
      ],
    },
    en: {
      durationSec: 17.5,
      cues: [
        {
          tStart: 0, tEnd: 5.5,
          cueLabel: 'Hero Circle Eq.',
          subtitle: 'Starting from [[O(3, 4)]] to [[F(0, 0)]] ([[d = 5]]), sweep out [[x² + y² − 6x − 8y = 0]] with centre [[(3, 4)]] and radius [[5]]!',
          set: { phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { x: 3, y: 4, color: 'gold', badgeZh: '主角圓 O(3,4), r=5', badgeEn: 'Hero O(3,4), r=5' },
        },
        {
          tStart: 5.5, tEnd: 11.5,
          cueLabel: 'Lock Tangent',
          subtitle: 'On this same hero circle, glide [[3x + 4y = c]] in from outside to [[F(0, 0)]] — [[d = r = 5]] locks a [[90°]] tangent ([[Δ = 0]])!',
          set: { phase: 'line', lineKind: 'slope', lineCx: 3, lineCy: 4, lineCr: 5, lineM: -0.75, lineB: 0, kineticDemo: false },
          heroGhost: true,
          tutorStage: 'eureka', tutorMood: 'eureka',
          spotlight: { dynamic: 's4-tangent', color: 'green', badgeZh: 'd = r = 5 · 90° 相切！', badgeEn: 'd = r = 5 · 90° Tangent!' },
        },
        {
          tStart: 11.5, tEnd: 17.5,
          cueLabel: 'Secant → Diameter',
          subtitle: 'Keep the green tangent ghost and push through [[O(3, 4)]] — the single touch splits into a 2-hit [[diameter]] ([[Δ > 0]])!',
          set: { phase: 'line', lineKind: 'slope', lineCx: 3, lineCy: 4, lineCr: 5, lineM: -0.75, lineB: 6.25, kineticDemo: false },
          tween: true, tweenDur: 2.2, tweenDelay: 0.6,
          heroGhost: true,
          tutorStage: 'hop',
          spotlight: { dynamic: 's4-secant', color: 'gold', badgeZh: 'Δ > 0 · 割線變直徑', badgeEn: 'Δ > 0 · Secant → Diameter' },
        },
      ],
    },
  },
  s5: {
    audioMode: 'speech',
    chapterCard: {
      zh: { kicker: '第 6 章', title: '直徑出內圓', sub: '原地把上章直徑轉正至 B(6,0)–C(0,8)，停落 A(0,0) 出雙圓' },
      en: { kicker: 'Chapter 6', title: 'Diameter & Incircle', sub: 'Rotate the diameter to B(6,0)–C(0,8) & dock at A(0,0)' },
    },
    zh: {
      durationSec: 18.0,
      cues: [
        {
          tStart: 0, tEnd: 6.0,
          cueLabel: '直徑對 90°',
          subtitle: '承接剛才主角圓同直徑，轉正至 [[B(6, 0)–C(0, 8)]]（空心剔除兩端）；動點 P 保持 [[90°]] 掃過並停落原點 [[A(0, 0)]]！',
          set: { phase: 'thales', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 0, py: 0, kineticDemo: true },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { dynamic: 's5-thales-p', color: 'green', badgeZh: '∠BAC = 90° · 6–8–10！', badgeEn: '∠BAC = 90° · 6–8–10!' },
        },
        {
          tStart: 6.0, tEnd: 12.0,
          cueLabel: '6-8-10 外接圓',
          subtitle: 'P 停喺 [[A(0, 0)]] 正好形成 [[6–8–10]] 直角 △：斜邊 [[BC = 10]] 就係主角[[外接圓 O(3, 4), R = 5]] 嘅直徑！',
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
          subtitle: 'On the same hero circle, align the diameter to [[B(6, 0)–C(0, 8)]] (hollow endpoints); P keeps [[90°]] and docks at [[A(0, 0)]]!',
          set: { phase: 'thales', locusAx: 6, locusAy: 0, locusBx: 0, locusBy: 8, px: 0, py: 0, kineticDemo: true },
          heroGhost: true,
          tutorStage: 'fly-in',
          spotlight: { dynamic: 's5-thales-p', color: 'green', badgeZh: '∠BAC = 90° · 6–8–10！', badgeEn: '∠BAC = 90° · 6–8–10!' },
        },
        {
          tStart: 6.0, tEnd: 12.0,
          cueLabel: '6-8-10 Circumcircle',
          subtitle: 'Docking P at [[A(0, 0)]] locks our [[6–8–10]] right △: hypotenuse [[BC = 10]] is the diameter of [[circumcircle O(3, 4), R = 5]]!',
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
      zh: { kicker: '第 7 章 · 大結局', title: '四心大匯聚', sub: '保留上章 O、I 雙圓，直接補齊 G、H 並拉遠破框' },
      en: { kicker: 'Chapter 7 · Finale', title: 'Four Centres Unite', sub: 'Keep O & I from Ch.6, add G & H, then zoom out to break out' },
    },
    zh: {
      durationSec: 19.0,
      cues: [
        {
          tStart: 0, tEnd: 6.5,
          cueLabel: '四心齊集',
          subtitle: '承接上章嘅 [[O(3, 4)]] 同 [[I(2, 2)]] 雙圓，直接補畫中線出 [[G]]、垂線出 [[H]]，四心齊集！',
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
          cueLabel: 'Unite O, I, G, H',
          subtitle: 'Keeping [[O(3, 4)]] and [[I(2, 2)]] from Chapter 6, add medians → [[G]] and altitudes → [[H]] to unite all four centres!',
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
