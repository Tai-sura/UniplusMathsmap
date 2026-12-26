/**
 * Uni+ Bilingual Station Derivation Notes, Exam Traps, Long Questions & Schematic SVG Figures
 * Zero-DOM pure data/template module. No private worksheet filenames or external links.
 */

export const QUESTION_FIGURE_IDS = [
  "t4-2017-p2-q27",
  "t3-2012-p1-q14",
  "t4-2016-p1-q10",
  "t4-2025-p1-q13",
  "t5-2019-p1-q17"
];

const DARK_FIG = {
  blue: '#9cc9ff',
  ink: '#f6e7cc',
  cream: '#fff1d6',
  gold: '#ffd58a',
  amber: '#e0a34a',
  green: '#8ce2b0',
  pink: '#ff9c86',
  dim: '#b9a88c',
  mid: '#dfcfb4',
  axis: 'rgba(255,220,165,.35)',
  dotStroke: '#fff',
  focusStroke: '#080c17',
  fillGold: 'rgba(255,213,138,.05)',
  fillBlueSm: 'rgba(156,201,255,.06)',
  fillBlue: 'rgba(156,201,255,.08)',
  fillGreen: 'rgba(140,226,176,.07)',
  fillPink: 'rgba(244,114,182,.06)',
};

const LIGHT_FIG = {
  blue: '#1D4ED8',
  ink: '#261C12',
  cream: '#1B130B',
  gold: '#B45309',
  amber: '#B45309',
  green: '#047857',
  pink: '#C2410C',
  dim: '#6B5B47',
  mid: '#4B3C2B',
  axis: 'rgba(92,64,34,.48)',
  dotStroke: '#FFFDF8',
  focusStroke: '#FFFDF8',
  fillGold: 'rgba(180,83,9,.08)',
  fillBlueSm: 'rgba(29,78,216,.07)',
  fillBlue: 'rgba(29,78,216,.08)',
  fillGreen: 'rgba(4,120,87,.09)',
  fillPink: 'rgba(194,65,12,.08)',
};

export function renderQuestionFigure(figureId, lang = 'zh', theme = 'dark') {
  const en = lang === 'en';
  const f = theme === 'light' ? LIGHT_FIG : DARK_FIG;
  const caption = en
    ? 'Schematic diagram (self-drawn, not to scale)'
    : '示意圖（自繪，非按比例）';

  if (figureId === 't4-2017-p2-q27') {
    const aria = en
      ? '2017 P2 Q27 diagram: perpendicular bisector of chord AB passes through circle centre G(3, 2)'
      : '2017 P2 Q27 示意圖：圓的弦 AB 垂直平分線穿過圓心 G(3, 2)';
    const note = en
      ? 'Chord AB → perp. bisector passes through G'
      : '弦 AB 之垂直平分線必穿過圓心 G';
    return {
      caption,
      svg: `<svg viewBox="0 0 360 280" role="img" aria-label="${aria}">
        <defs><clipPath id="fig-chord"><rect x="30" y="24" width="300" height="232" rx="10"/></clipPath></defs>
        <g clip-path="url(#fig-chord)">
          <circle cx="180" cy="144" r="106" fill="${f.fillGold}" stroke="${f.blue}" stroke-width="2.2"/>
          <line x1="248" y1="62" x2="155" y2="246" stroke="${f.ink}" stroke-width="2.2"/>
          <line x1="74" y1="91" x2="286" y2="197" stroke="${f.gold}" stroke-width="2.6" stroke-dasharray="6 4"/>
          <path d="M202 144 l11 5.5 l-5.5 11" fill="none" stroke="${f.gold}" stroke-width="1.8"/>
          <circle cx="180" cy="144" r="4.8" fill="${f.green}"/>
          <circle cx="202" cy="155" r="3.4" fill="${f.cream}"/>
          <circle cx="248" cy="62" r="4.5" fill="${f.blue}"/>
          <circle cx="155" cy="246" r="4.5" fill="${f.blue}"/>
        </g>
        <text x="172" y="136" fill="${f.green}" font-size="12" font-weight="700" text-anchor="end">G(3, 2)</text>
        <text x="256" y="56" fill="${f.cream}" font-size="12" font-weight="700">A</text>
        <text x="139" y="261" fill="${f.cream}" font-size="12" font-weight="700">B</text>
        <text x="210" y="172" fill="${f.mid}" font-size="11">M</text>
        <text x="252" y="220" fill="${f.gold}" font-size="12" font-weight="700" text-anchor="middle">x + 2y + k = 0</text>
        <text x="180" y="16" fill="${f.dim}" font-size="11" text-anchor="middle">${note}</text>
      </svg>`,
    };
  }

  if (figureId === 't3-2012-p1-q14') {
    const aria = en
      ? '2012 P1 Q14 diagram: parallel lines L and ell, midline Gamma passing through centre Q(6, 0) of circle C'
      : '2012 P1 Q14 示意圖：平行線 L、ℓ、中線 Γ 與圓 C 圓心 Q(6, 0)';
    const note = en ? 'Schematic (not to scale)' : '示意圖（非按比例）';
    return {
      caption,
      svg: `<svg viewBox="0 0 380 250" role="img" aria-label="${aria}">
        <defs><clipPath id="fig-par"><rect x="24" y="20" width="332" height="210" rx="8"/></clipPath></defs>
        <line x1="24" y1="136" x2="356" y2="136" stroke="${f.axis}" stroke-width="1.2"/>
        <line x1="100" y1="234" x2="100" y2="20" stroke="${f.axis}" stroke-width="1.2"/>
        <text x="356" y="129" fill="${f.dim}" font-size="12" font-style="italic" text-anchor="end">x</text>
        <text x="108" y="30" fill="${f.dim}" font-size="12" font-style="italic">y</text>
        <text x="92" y="150" fill="${f.dim}" font-size="11" text-anchor="end">O</text>
        <g clip-path="url(#fig-par)">
          <line x1="20" y1="184" x2="358" y2="62" stroke="${f.ink}" stroke-width="2" opacity=".82"/>
          <line x1="20" y1="230" x2="358" y2="108" stroke="${f.ink}" stroke-width="2" opacity=".82"/>
          <line x1="20" y1="207" x2="358" y2="85" stroke="${f.green}" stroke-width="2.8"/>
          <circle cx="220" cy="136" r="38" fill="${f.fillBlue}" stroke="${f.blue}" stroke-width="2.2"/>
          <circle cx="220" cy="136" r="4.5" fill="${f.blue}"/>
        </g>
        <text x="326" y="66" fill="${f.cream}" font-size="12" font-weight="700">L</text>
        <text x="326" y="96" fill="${f.green}" font-size="12" font-weight="700">Γ</text>
        <text x="326" y="128" fill="${f.cream}" font-size="12" font-weight="700">ℓ</text>
        <text x="228" y="128" fill="${f.blue}" font-size="12" font-weight="700">Q(6, 0)</text>
        <text x="228" y="164" fill="${f.blue}" font-size="11">C</text>
        <text x="36" y="34" fill="${f.dim}" font-size="11">${note}</text>
      </svg>`,
    };
  }

  if (figureId === 't4-2016-p1-q10') {
    const aria = en
      ? '2016 P1 Q10 diagram: locus Gamma cuts axes at H(6,0) and K(0,-8); circle C on diameter HK passes through O'
      : '2016 P1 Q10 示意圖：Γ 與坐標軸交於 H(6,0)、K(0,-8)，圓 C 以 HK 為直徑並過原點 O';
    const note = en
      ? '∠HOK = 90° ⇒ HK is diameter of C'
      : '∠HOK = 90° ⇒ HK 是圓 C 之直徑';
    return {
      caption,
      svg: `<svg viewBox="0 0 360 264" role="img" aria-label="${aria}">
        <defs><clipPath id="fig-ohk"><rect x="24" y="14" width="312" height="236" rx="8"/></clipPath></defs>
        <g clip-path="url(#fig-ohk)">
          <circle cx="170" cy="130" r="102" fill="${f.fillBlueSm}" stroke="${f.blue}" stroke-width="2.2"/>
          <line x1="232" y1="48" x2="108" y2="212" stroke="${f.gold}" stroke-width="2.8"/>
          <path d="M108 60 L120 60 L120 48" fill="none" stroke="${f.green}" stroke-width="1.6"/>
          <circle cx="170" cy="130" r="4" fill="${f.blue}"/>
          <circle cx="108" cy="48" r="4.5" fill="${f.cream}"/>
          <circle cx="232" cy="48" r="4.5" fill="${f.cream}"/>
          <circle cx="108" cy="212" r="4.5" fill="${f.cream}"/>
        </g>
        <line x1="40" y1="48" x2="334" y2="48" stroke="${f.axis}" stroke-width="1.2"/>
        <line x1="108" y1="248" x2="108" y2="20" stroke="${f.axis}" stroke-width="1.2"/>
        <text x="336" y="42" fill="${f.dim}" font-size="12" font-style="italic" text-anchor="end">x</text>
        <text x="116" y="30" fill="${f.dim}" font-size="12" font-style="italic">y</text>
        <text x="90" y="64" fill="${f.cream}" font-size="12" font-weight="700">O</text>
        <text x="240" y="42" fill="${f.cream}" font-size="12" font-weight="700">H(6, 0)</text>
        <text x="118" y="226" fill="${f.cream}" font-size="12" font-weight="700">K(0, −8)</text>
        <text x="178" y="124" fill="${f.blue}" font-size="12" font-weight="700">C</text>
        <text x="206" y="156" fill="${f.gold}" font-size="12" font-weight="700">Γ: 4x − 3y − 24 = 0</text>
        <text x="180" y="256" fill="${f.dim}" font-size="11" text-anchor="middle">${note}</text>
      </svg>`,
    };
  }

  if (figureId === 't4-2025-p1-q13') {
    const aria = en
      ? '2025 P1 Q13 diagram: right triangle OMN, midpoint Q(18,12), perpendicular bisector Gamma cutting x-axis at R(10,0)'
      : '2025 P1 Q13 示意圖：直角三角形 OMN、斜邊中點 Q(18,12)、垂平線 Γ 及 R(10,0)';
    const note = en
      ? 'Γ is perp. bisector of MN ⇒ Q is midpoint'
      : 'Γ 是 MN 垂平線 ⇒ Q 為 MN 中點';
    return {
      caption,
      svg: `<svg viewBox="0 0 380 256" role="img" aria-label="${aria}">
        <defs><clipPath id="fig-onqr"><rect x="26" y="18" width="328" height="222" rx="8"/></clipPath></defs>
        <line x1="56" y1="204" x2="352" y2="204" stroke="${f.axis}" stroke-width="1.2"/>
        <line x1="74" y1="238" x2="74" y2="26" stroke="${f.axis}" stroke-width="1.2"/>
        <text x="352" y="197" fill="${f.dim}" font-size="12" font-style="italic" text-anchor="end">x</text>
        <text x="82" y="34" fill="${f.dim}" font-size="12" font-style="italic">y</text>
        <g clip-path="url(#fig-onqr)">
          <polygon points="74,204 266,204 74,76" fill="${f.fillGreen}" stroke="${f.ink}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="127" y1="204" x2="240" y2="34" stroke="${f.green}" stroke-width="2.6"/>
        </g>
        <circle cx="74" cy="204" r="4.5" fill="${f.cream}"/>
        <circle cx="266" cy="204" r="4.5" fill="${f.cream}"/>
        <circle cx="74" cy="76" r="4.5" fill="${f.cream}"/>
        <circle cx="170" cy="140" r="5" fill="${f.green}" stroke="${f.dotStroke}" stroke-width="1.4"/>
        <circle cx="127" cy="204" r="4.5" fill="${f.green}" stroke="${f.dotStroke}" stroke-width="1.4"/>
        <text x="60" y="222" fill="${f.cream}" font-size="12" font-weight="700">O</text>
        <text x="262" y="224" fill="${f.cream}" font-size="12" font-weight="700">M(36, 0)</text>
        <text x="82" y="70" fill="${f.cream}" font-size="12" font-weight="700">N(0, 24)</text>
        <text x="179" y="136" fill="${f.green}" font-size="12" font-weight="700">Q(18, 12)</text>
        <text x="112" y="224" fill="${f.green}" font-size="12" font-weight="700">R(10, 0)</text>
        <text x="224" y="152" fill="${f.mid}" font-size="12" font-weight="700">L</text>
        <text x="224" y="74" fill="${f.green}" font-size="12.5" font-weight="700">Γ</text>
        <text x="38" y="34" fill="${f.dim}" font-size="11">${note}</text>
      </svg>`,
    };
  }

  if (figureId === 't5-2019-p1-q17') {
    const aria = en
      ? '2019 P1 Q17 diagram: triangle OHK, incentre I(8,4) with inradius r=4, and angle bisector Gamma'
      : '2019 P1 Q17 示意圖：三角形 OHK、內心 I(8,4)、內切圓半徑 r=4 及角平分線 Γ';
    const note = en
      ? 'Γ bisects ∠OHK (passes through H & incentre I)'
      : 'Γ 是 ∠OHK 角平分線（穿過 H 及內心 I）';
    return {
      caption,
      svg: `<svg viewBox="0 0 380 258" role="img" aria-label="${aria}">
        <defs><clipPath id="fig-ohk17"><rect x="14" y="12" width="352" height="234" rx="8"/></clipPath></defs>
        <g clip-path="url(#fig-ohk17)">
          <polygon points="69,218 300,218 217,24" fill="${f.fillPink}" stroke="${f.ink}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="217" y1="24" x2="192" y2="218" stroke="${f.pink}" stroke-width="2.6"/>
          <line x1="201" y1="154" x2="148.4" y2="113.9" stroke="${f.gold}" stroke-width="1.8" stroke-dasharray="5 4"/>
          <path d="M153.9 106.7 L161.1 112.2 L155.6 119.4" fill="none" stroke="${f.gold}" stroke-width="1.6"/>
          <line x1="201" y1="154" x2="201" y2="218" stroke="${f.gold}" stroke-width="1.8" stroke-dasharray="5 4"/>
          <path d="M201 208 L211 208 L211 218" fill="none" stroke="${f.gold}" stroke-width="1.6"/>
        </g>
        <circle cx="69" cy="218" r="4.5" fill="${f.cream}"/>
        <circle cx="300" cy="218" r="4.5" fill="${f.cream}"/>
        <circle cx="217" cy="24" r="4.5" fill="${f.cream}"/>
        <circle cx="201" cy="154" r="5" fill="${f.pink}" stroke="${f.dotStroke}" stroke-width="1.4"/>
        <circle cx="192" cy="218" r="3" fill="${f.pink}"/>
        <text x="54" y="236" fill="${f.cream}" font-size="12" font-weight="700">O(0, 0)</text>
        <text x="292" y="236" fill="${f.cream}" font-size="12" font-weight="700">K(14, 0)</text>
        <text x="206" y="18" fill="${f.cream}" font-size="12" font-weight="700">H(9, 12)</text>
        <text x="210" y="152" fill="${f.pink}" font-size="12" font-weight="700">I(8, 4)</text>
        <text x="212" y="190" fill="${f.gold}" font-size="11">r = 4</text>
        <text x="160" y="146" fill="${f.gold}" font-size="11">r = 4</text>
        <text x="34" y="34" fill="${f.pink}" font-size="12.5" font-weight="700">Γ: 8x − y − 60 = 0</text>
        <text x="34" y="52" fill="${f.dim}" font-size="11">${note}</text>
      </svg>`,
    };
  }

  // t6-parabola-classic
  const aria = en
    ? 'Parabola example diagram: focus A(8,3), directrix y=-1, B(0,9), C(0,-1), and perpendicular distance 8 from C to AB'
    : '拋物線範例示意圖：焦點 A(8,3)、準線 y=-1、B(0,9)、C(0,-1) 及 C 到 AB 的垂直距離 8';
  return {
    caption,
    svg: `<svg viewBox="0 0 380 244" role="img" aria-label="${aria}">
      <defs><clipPath id="fig-parab"><rect x="34" y="18" width="336" height="212" rx="8"/></clipPath></defs>
      <line x1="36" y1="194" x2="366" y2="194" stroke="${f.axis}" stroke-width="1.2"/>
      <line x1="72" y1="228" x2="72" y2="24" stroke="${f.axis}" stroke-width="1.2"/>
      <text x="364" y="188" fill="${f.dim}" font-size="12" font-style="italic" text-anchor="end">x</text>
      <text x="80" y="32" fill="${f.dim}" font-size="12" font-style="italic">y</text>
      <text x="64" y="207" fill="${f.dim}" font-size="11" text-anchor="end">O</text>
      <g clip-path="url(#fig-parab)">
        <path d="M72 42 Q208 312 344 42" fill="none" stroke="${f.amber}" stroke-width="3" stroke-linecap="round"/>
        <line x1="38" y1="211" x2="368" y2="211" stroke="${f.blue}" stroke-width="2"/>
        <line x1="72" y1="42" x2="208" y2="144" stroke="${f.ink}" stroke-width="2"/>
        <line x1="72" y1="211" x2="153.6" y2="103.2" stroke="${f.gold}" stroke-width="1.8" stroke-dasharray="5 4"/>
      </g>
      <path d="M153.6 103.2 l10.5 -1.6 l-3.8 9.8" fill="none" stroke="${f.gold}" stroke-width="1.6"/>
      <line x1="268" y1="152" x2="208" y2="144" stroke="${f.gold}" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="268" y1="152" x2="268" y2="211" stroke="${f.blue}" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="208" cy="144" r="5" fill="${f.gold}" stroke="${f.focusStroke}" stroke-width="1.4"/>
      <circle cx="208" cy="177" r="3" fill="${f.ink}"/>
      <circle cx="72" cy="42" r="4.5" fill="${f.cream}"/>
      <circle cx="72" cy="211" r="4.5" fill="${f.blue}"/>
      <circle cx="268" cy="152" r="4.5" fill="${f.amber}" stroke="${f.dotStroke}" stroke-width="1.4"/>
      <text x="80" y="38" fill="${f.cream}" font-size="12" font-weight="700">B(0, 9)</text>
      <text x="216" y="136" fill="${f.gold}" font-size="12" font-weight="700">A(8, 3)</text>
      <text x="80" y="224" fill="${f.blue}" font-size="12" font-weight="700">C(0, −1)</text>
      <text x="216" y="191" fill="${f.mid}" font-size="11">V(8, 1)</text>
      <text x="281" y="159" fill="${f.amber}" font-size="12" font-weight="700">P</text>
      <text x="304" y="205" fill="${f.blue}" font-size="12" font-weight="700">L: y = −1</text>
      <text x="108" y="162" fill="${f.gold}" font-size="12" font-weight="700">8</text>
    </svg>`,
  };
}



export const LONG_QUESTIONS = [
  {
    "id": "lq1_2012_p1_q14",
    "label": {
      "zh": "2012 HKDSE Paper 1 Q14",
      "en": "2012 HKDSE Paper 1 Q14"
    },
    "marks": 9,
    "level": "NF",
    "stationIdx": 2,
    "presetId": "g2-midline",
    "figureId": "t3-2012-p1-q14",
    "verifiedKind": "dse",
    "stem": {
      "zh": "兩條平行線 L 及 ℓ 的 y 截距分別為 −1 及 −3，而 L 的 x 截距為 3。動點 P 到 L 的垂直距離等於 P 到 ℓ 的垂直距離，記 P 的軌跡為 Γ。",
      "en": "The y-intercepts of two parallel lines L and ℓ are −1 and −3 respectively and the x-intercept of L is 3. P is a moving point such that the perpendicular distance from P to L equals that from P to ℓ. Denote the locus of P by Γ."
    },
    "parts": [
      {
        "label": "(a)(i)",
        "text": {
          "zh": "描述 Γ 與 L 之間的幾何關係。",
          "en": "Describe the geometric relationship between Γ and L."
        },
        "marks": 1
      },
      {
        "label": "(a)(ii)",
        "text": {
          "zh": "求 Γ 的方程。",
          "en": "Find the equation of Γ."
        },
        "marks": 4
      },
      {
        "label": "(b)(i)",
        "text": {
          "zh": "圓 C 方程為 (x − 6)² + y² = 4，圓心為 Q。Γ 是否穿過 Q？試解釋。",
          "en": "Circle C is (x − 6)² + y² = 4 with centre Q. Does Γ pass through Q? Explain."
        },
        "marks": 2
      },
      {
        "label": "(b)(ii)",
        "text": {
          "zh": "若 L 與 C 相交於 A, B 而 Γ 與 C 相交於 H, K，求 △AQH 與 △BQK 面積之比。",
          "en": "If L cuts C at A, B while Γ cuts C at H, K, find area △AQH : area △BQK."
        },
        "marks": 2
      }
    ],
    "hint": {
      "zh": "先由截距求出 L 及 ℓ 的斜率與方程，取正中線 Γ。第二部分留意若 Γ 過圓心 Q，HK 就是圓 C 的直徑。",
      "en": "Find the slope and equations of L and ℓ from intercepts, then average the constants for Γ. In (b), check whether HK is a diameter."
    },
    "answerSummary": {
      "zh": "(a)(i) Γ 平行於 L。　(a)(ii) x − 3y − 6 = 0\n(b)(i) 是，Γ 穿過 Q(6, 0)。　(b)(ii) 1 : 1",
      "en": "(a)(i) Γ is parallel to L.  (a)(ii) x − 3y − 6 = 0\n(b)(i) Yes, Γ passes through Q(6, 0).  (b)(ii) 1 : 1"
    },
    "markingPoints": {
      "zh": [
        "(a)(i) 1A: Γ 平行於 L",
        "(a)(ii) 1M: 由截距求得 L 斜率 1/3 · 1M: 寫出 L 及 ℓ 方程 · 1M: 中線截距 [(−1)+(−3)]/2 = −2 · 1A: x − 3y − 6 = 0",
        "(b)(i) 1M: 代圓心 Q(6, 0) 入 Γ 得 6 − 3(0) − 6 = 0 · 1A: 是，Γ 穿過 Q",
        "(b)(ii) 1M: HK 為直徑（QH = QK）且 L ∥ Γ 等高 · 1A: 面積比 1 : 1"
      ],
      "en": [
        "(a)(i) 1A: Γ is parallel to L",
        "(a)(ii) 1M: Slope of L = 1/3 · 1M: Equations of L and ℓ · 1M: Midline y-intercept −2 · 1A: x − 3y − 6 = 0",
        "(b)(i) 1M: Substitute Q(6, 0) into Γ giving 0 · 1A: Yes, Γ passes through Q",
        "(b)(ii) 1M: HK is a diameter (QH = QK) & L ∥ Γ gives equal heights · 1A: Ratio 1 : 1"
      ]
    },
    "steps": {
      "zh": [
        "(a)(i) P 到兩條平行線 L, ℓ 等距 ⇒ Γ 是兩線正中間的平行線，故 Γ ∥ L。",
        "(a)(ii) L 過 (0, −1) 及 (3, 0)，斜率 m = 1/3，L: y = x/3 − 1；ℓ: y = x/3 − 3。",
        "中線 y 截距 = [(−1) + (−3)] / 2 = −2 ⇒ Γ: y = x/3 − 2 ⇒ x − 3y − 6 = 0。",
        "(b)(i) 圓心 Q(6, 0) 代入 Γ：6 − 3(0) − 6 = 0，故 Γ 穿過 Q。",
        "(b)(ii) HK 為圓 C 之直徑，故 QH = QK = 2（半徑）；又 L ∥ Γ，故 A, B 到 Γ 的高相等。同底等高 ⇒ 面積比 = 1 : 1。"
      ],
      "en": [
        "(a)(i) P is equidistant from parallel lines L and ℓ ⇒ Γ is the parallel midline, so Γ ∥ L.",
        "(a)(ii) L passes through (0, −1) and (3, 0): slope m = 1/3, L: y = x/3 − 1; ℓ: y = x/3 − 3.",
        "Midline y-intercept = [(−1) + (−3)] / 2 = −2 ⇒ Γ: y = x/3 − 2 ⇒ x − 3y − 6 = 0.",
        "(b)(i) Substitute centre Q(6, 0) into Γ: 6 − 3(0) − 6 = 0 ⇒ Yes, Γ passes through Q.",
        "(b)(ii) HK is a diameter so QH = QK = 2. Since L ∥ Γ, A and B share equal perpendicular height to Γ. Equal bases & heights ⇒ ratio = 1 : 1."
      ]
    },
    "proofParts": {
      "zh": [
        {
          "part": "(a)(i)",
          "rows": [
            {
              "op": "∵",
              "expr": "P 到平行線 L, ℓ 的垂直距離相等",
              "reason": "已知",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ 平行於 L",
              "reason": "平行線中線性質",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(a)(ii)",
          "rows": [
            {
              "op": "∵",
              "expr": "L 過 (0, −1) 及 (3, 0)",
              "reason": "已知"
            },
            {
              "op": "∴",
              "expr": "m_{L} = \\frac{0 − (−1)}{3 − 0} = \\frac{1}{3}",
              "reason": "斜率公式",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "L: y = \\frac{1}{3}x − 1 ,  ℓ: y = \\frac{1}{3}x − 3",
              "mark": "1M"
            },
            {
              "op": "∵",
              "expr": "Γ 位於 L 與 ℓ 正中間",
              "reason": "由 (a)(i)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ 之 y 截距 = \\frac{−1 + (−3)}{2} = −2",
              "mark": "1M"
            },
            {
              "op": "i.e.",
              "expr": "y = \\frac{1}{3}x − 2"
            },
            {
              "op": "∴",
              "expr": "Γ: x − 3y − 6 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(i)",
          "rows": [
            {
              "op": "∵",
              "expr": "C: (x − 6)^{2} + y^{2} = 4 ⇒ Q = (6, 0)",
              "reason": "圓心"
            },
            {
              "op": "代",
              "expr": "Q(6, 0) 入 Γ: 6 − 3(0) − 6 = 0",
              "mark": "1M",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "是，Γ 穿過圓心 Q",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(ii)",
          "rows": [
            {
              "op": "∵",
              "expr": "Γ 過圓心 Q ⇒ HK 為直徑，QH = QK = 2",
              "reason": "由 (b)(i)"
            },
            {
              "op": "又",
              "expr": "L ∥ Γ ⇒ A, B 到 Γ 的垂直距離相等",
              "reason": "等高",
              "dashAfter": true,
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "面積 △AQH : 面積 △BQK = 1 : 1",
              "reason": "同底等高",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ],
      "en": [
        {
          "part": "(a)(i)",
          "rows": [
            {
              "op": "∵",
              "expr": "P is equidistant from parallel lines L & ℓ",
              "reason": "given",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ is parallel to L",
              "reason": "parallel midline",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(a)(ii)",
          "rows": [
            {
              "op": "∵",
              "expr": "L passes through (0, −1) and (3, 0)",
              "reason": "given"
            },
            {
              "op": "∴",
              "expr": "m_{L} = \\frac{0 − (−1)}{3 − 0} = \\frac{1}{3}",
              "reason": "slope formula",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "L: y = \\frac{1}{3}x − 1 ,  ℓ: y = \\frac{1}{3}x − 3",
              "mark": "1M"
            },
            {
              "op": "∵",
              "expr": "Γ lies midway between L and ℓ",
              "reason": "by (a)(i)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "y-int. of Γ = \\frac{−1 + (−3)}{2} = −2",
              "mark": "1M"
            },
            {
              "op": "i.e.",
              "expr": "y = \\frac{1}{3}x − 2"
            },
            {
              "op": "∴",
              "expr": "Γ: x − 3y − 6 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(i)",
          "rows": [
            {
              "op": "∵",
              "expr": "C: (x − 6)^{2} + y^{2} = 4 ⇒ Q = (6, 0)",
              "reason": "centre"
            },
            {
              "op": "Sub",
              "expr": "Q(6, 0) into Γ: 6 − 3(0) − 6 = 0",
              "mark": "1M",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Yes, Γ passes through centre Q",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(ii)",
          "rows": [
            {
              "op": "∵",
              "expr": "Γ passes through Q ⇒ HK is a diameter, QH = QK = 2",
              "reason": "by (b)(i)"
            },
            {
              "op": "And",
              "expr": "L ∥ Γ ⇒ A, B share equal heights to Γ",
              "reason": "equal height",
              "dashAfter": true,
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "Area △AQH : Area △BQK = 1 : 1",
              "reason": "equal bases & heights",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ]
    }
  },
  {
    "id": "lq2_2016_p1_q10",
    "label": {
      "zh": "2016 HKDSE Paper 1 Q10",
      "en": "2016 HKDSE Paper 1 Q10"
    },
    "marks": 5,
    "level": "NF",
    "stationIdx": 2,
    "presetId": "g2-bisector",
    "figureId": "t4-2016-p1-q10",
    "verifiedKind": "dse",
    "stem": {
      "zh": "點 A(5, 7) 及 B(13, 1)。動點 P 與 A, B 等距，記 P 的軌跡為 Γ。",
      "en": "The coordinates of A and B are (5, 7) and (13, 1) respectively. Moving point P is equidistant from A and B. Denote the locus of P by Γ."
    },
    "parts": [
      {
        "label": "(a)",
        "text": {
          "zh": "求 Γ 的方程。",
          "en": "Find the equation of Γ."
        },
        "marks": 2
      },
      {
        "label": "(b)",
        "text": {
          "zh": "Γ 與 x 軸、y 軸分別交於 H, K，圓 C 過 O, H, K。有人聲稱 C 的圓周超過 30，是否正確？試解釋。",
          "en": "Γ cuts the x- and y-axes at H and K; circle C passes through O, H, K. Someone claims the circumference of C exceeds 30. Is the claim correct?"
        },
        "marks": 3
      }
    ],
    "hint": {
      "zh": "(a) 可用距離公式，亦可用「中點 + 負倒數斜率」。(b) ∠HOK = 90° 代表 HK 就是圓 C 的直徑！",
      "en": "(a) Use distance formula or midpoint + negative-reciprocal slope. (b) ∠HOK = 90° implies HK is a diameter of C."
    },
    "answerSummary": {
      "zh": "(a) Γ: 4x − 3y − 24 = 0\n(b) 聲稱正確。H(6, 0), K(0, −8)，HK = 10 為直徑，圓周 10π ≈ 31.4 > 30。",
      "en": "(a) Γ: 4x − 3y − 24 = 0\n(b) Claim is correct. H(6, 0), K(0, −8), diameter HK = 10, circumference 10π ≈ 31.4 > 30."
    },
    "markingPoints": {
      "zh": [
        "(a) 1M: 列距離等式或中點 (9, 4) 及負倒數斜率 4/3 · 1A: 4x − 3y − 24 = 0",
        "(b) 1M: 求得 H(6, 0) 及 K(0, −8) · 1M: 認出 ∠HOK = 90° 故 HK = 10 為直徑，圓周 10π ≈ 31.4 · 1A: 同意聲稱"
      ],
      "en": [
        "(a) 1M: Equate distances or midpoint (9, 4) with ⊥ slope 4/3 · 1A: 4x − 3y − 24 = 0",
        "(b) 1M: Find H(6, 0) & K(0, −8) · 1M: ∠HOK = 90° ⇒ diameter HK = 10, circumference 10π ≈ 31.4 · 1A: Claim is correct"
      ]
    },
    "steps": {
      "zh": [
        "(a) 方法一（中點＋負倒數）：AB 中點 M = (9, 4)；m_{AB} = (1 − 7)/(13 − 5) = −3/4 ⇒ m_{Γ} = 4/3。",
        "點斜式：y − 4 = (4/3)(x − 9) ⇒ 3y − 12 = 4x − 36 ⇒ 4x − 3y − 24 = 0。",
        "(a) 方法二（距離式）：(x − 5)² + (y − 7)² = (x − 13)² + (y − 1)² ⇒ 16x − 12y − 96 = 0 ⇒ 4x − 3y − 24 = 0。",
        "(b) 設 y = 0 得 H(6, 0)；設 x = 0 得 K(0, −8)。",
        "因 ∠HOK = 90°，HK 為圓 C 之直徑 ⇒ HK = √(6² + 8²) = 10 ⇒ 圓周 = 10π ≈ 31.4 > 30，故聲稱正確。"
      ],
      "en": [
        "(a) Method 1 (Midpoint + ⊥ slope): M = (9, 4), m_{AB} = (1 − 7)/(13 − 5) = −3/4 ⇒ m_{Γ} = 4/3.",
        "Point-slope: y − 4 = (4/3)(x − 9) ⇒ 3y − 12 = 4x − 36 ⇒ 4x − 3y − 24 = 0.",
        "(a) Method 2 (Distance): (x − 5)² + (y − 7)² = (x − 13)² + (y − 1)² ⇒ 16x − 12y − 96 = 0 ⇒ 4x − 3y − 24 = 0.",
        "(b) Setting y = 0 gives H(6, 0); setting x = 0 gives K(0, −8).",
        "Since ∠HOK = 90°, HK is a diameter of C ⇒ HK = √(6² + 8²) = 10 ⇒ circumference = 10π ≈ 31.4 > 30. The claim is correct."
      ]
    },
    "proofParts": {
      "zh": [
        {
          "part": "(a)",
          "rows": [
            {
              "op": "∵",
              "expr": "AP = BP",
              "reason": "已知"
            },
            {
              "op": "∴",
              "expr": "Γ 為線段 AB 的垂直平分線",
              "reason": "軌跡定義",
              "dashAfter": true
            },
            {
              "op": "設",
              "expr": "M 為 AB 中點，則 M = (\\frac{5 + 13}{2}, \\frac{7 + 1}{2}) = (9, 4)",
              "reason": "中點公式"
            },
            {
              "op": "∵",
              "expr": "m_{AB} = \\frac{1 − 7}{13 − 5} = −\\frac{3}{4}",
              "reason": "斜率公式"
            },
            {
              "op": "∴",
              "expr": "m_{Γ} = \\frac{4}{3}",
              "reason": "m_{AB} · m_{Γ} = −1",
              "dashAfter": true,
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "y − 4 = \\frac{4}{3}(x − 9)",
              "reason": "點斜式"
            },
            {
              "op": "i.e.",
              "expr": "3y − 12 = 4x − 36"
            },
            {
              "op": "∴",
              "expr": "Γ: 4x − 3y − 24 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)",
          "rows": [
            {
              "op": "代",
              "expr": "y = 0 入 Γ ⇒ H = (6, 0)",
              "reason": "x 截距"
            },
            {
              "op": "代",
              "expr": "x = 0 入 Γ ⇒ K = (0, −8)",
              "reason": "y 截距",
              "mark": "1M"
            },
            {
              "op": "∵",
              "expr": "∠HOK = 90°",
              "reason": "坐標軸互相垂直",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "HK 為圓 C 之直徑",
              "reason": "半圓上的圓周角逆定理"
            },
            {
              "op": "∴",
              "expr": "HK = \\sqrt{6^{2} + (−8)^{2}} = 10",
              "reason": "兩點距離"
            },
            {
              "op": "∴",
              "expr": "圓周 = 10π ≈ 31.4 > 30",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "該聲稱正確",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ],
      "en": [
        {
          "part": "(a)",
          "rows": [
            {
              "op": "∵",
              "expr": "AP = BP",
              "reason": "given"
            },
            {
              "op": "∴",
              "expr": "Γ is the ⊥ bisector of AB",
              "reason": "def. of locus",
              "dashAfter": true
            },
            {
              "op": "Let",
              "expr": "M = (\\frac{5 + 13}{2}, \\frac{7 + 1}{2}) = (9, 4)",
              "reason": "mid-pt. formula"
            },
            {
              "op": "∵",
              "expr": "m_{AB} = \\frac{1 − 7}{13 − 5} = −\\frac{3}{4}",
              "reason": "slope formula"
            },
            {
              "op": "∴",
              "expr": "m_{Γ} = \\frac{4}{3}",
              "reason": "m_{AB} · m_{Γ} = −1",
              "dashAfter": true,
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "y − 4 = \\frac{4}{3}(x − 9)",
              "reason": "point-slope form"
            },
            {
              "op": "i.e.",
              "expr": "3y − 12 = 4x − 36"
            },
            {
              "op": "∴",
              "expr": "Γ: 4x − 3y − 24 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)",
          "rows": [
            {
              "op": "Sub",
              "expr": "y = 0 into Γ ⇒ H = (6, 0)",
              "reason": "x-intercept"
            },
            {
              "op": "Sub",
              "expr": "x = 0 into Γ ⇒ K = (0, −8)",
              "reason": "y-intercept",
              "mark": "1M"
            },
            {
              "op": "∵",
              "expr": "∠HOK = 90°",
              "reason": "axes are ⊥",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "HK is a diameter of circle C",
              "reason": "converse of ∠ in semi-circle"
            },
            {
              "op": "∴",
              "expr": "HK = \\sqrt{6^{2} + (−8)^{2}} = 10",
              "reason": "distance formula"
            },
            {
              "op": "∴",
              "expr": "Circumference = 10π ≈ 31.4 > 30",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "The claim is correct",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ]
    }
  },
  {
    "id": "lq3_2025_p1_q13",
    "label": {
      "zh": "2025 HKDSE Paper 1 Q13",
      "en": "2025 HKDSE Paper 1 Q13"
    },
    "marks": 7,
    "level": "NF",
    "stationIdx": 2,
    "presetId": "g2-bisector",
    "figureId": "t4-2025-p1-q13",
    "verifiedKind": "dse",
    "stem": {
      "zh": "直線 L 與正 x 軸、正 y 軸分別交於 M, N。動點 P 滿足 MP = NP，其軌跡 Γ 之方程為 3x − 2y − 30 = 0。",
      "en": "Straight line L cuts the positive x- and y-axes at M and N respectively. Moving point P satisfies MP = NP, and its locus Γ is 3x − 2y − 30 = 0."
    },
    "parts": [
      {
        "label": "(a)",
        "text": {
          "zh": "描述 Γ 與 MN 的幾何關係。",
          "en": "Describe the geometric relationship between Γ and MN."
        },
        "marks": 1
      },
      {
        "label": "(b)",
        "text": {
          "zh": "求 L 的方程。",
          "en": "Find the equation of L."
        },
        "marks": 3
      },
      {
        "label": "(c)",
        "text": {
          "zh": "若 Γ 與 L、x 軸分別交於 Q, R，求四邊形 ONQR 的面積。",
          "en": "If Γ cuts L and the x-axis at Q and R respectively, find the area of quadrilateral ONQR."
        },
        "marks": 3
      }
    ],
    "hint": {
      "zh": "(b) 設 L 的 y 截距為 c，利用 m_{L} = −2/3 寫出 M(3c/2, 0) 及 N(0, c)，再將中點代入 Γ。(c) 用 △OMN − △MQR。",
      "en": "(b) Let y-intercept of L be c; use m_{L} = −2/3 to express M(3c/2, 0) and N(0, c), then put midpoint into Γ. (c) Area △OMN − △MQR."
    },
    "answerSummary": {
      "zh": "(a) Γ 是 MN 的垂直平分線。\n(b) L: 2x + 3y − 72 = 0（y = −2x/3 + 24）\n(c) Q(18, 12), R(10, 0)；面積 = 276。",
      "en": "(a) Γ is the perpendicular bisector of MN.\n(b) L: 2x + 3y − 72 = 0 (y = −2x/3 + 24)\n(c) Q(18, 12), R(10, 0); area = 276."
    },
    "markingPoints": {
      "zh": [
        "(a) 1A: Γ 是線段 MN 的垂直平分線",
        "(b) 1M: 由 Γ 斜率 3/2 得 m_{L} = −2/3 · 1M: 寫出 M(3c/2, 0), N(0, c) 並代中點入 Γ 求得 c = 24 · 1A: 2x + 3y − 72 = 0",
        "(c) 1M: 求得 Q(18, 12) 及 R(10, 0) · 1M: 面積 = △OMN − △MQR = ½(36)(24) − ½(26)(12) · 1A: 276"
      ],
      "en": [
        "(a) 1A: Γ is the perpendicular bisector of segment MN",
        "(b) 1M: m_{Γ} = 3/2 ⇒ m_{L} = −2/3 · 1M: Put midpoint of M(3c/2, 0), N(0, c) into Γ to get c = 24 · 1A: 2x + 3y − 72 = 0",
        "(c) 1M: Find Q(18, 12) & R(10, 0) · 1M: Area = △OMN − △MQR = ½(36)(24) − ½(26)(12) · 1A: 276"
      ]
    },
    "steps": {
      "zh": [
        "(a) MP = NP ⇒ Γ 是線段 MN 的垂直平分線。",
        "(b) Γ 斜率 = 3/2 ⇒ L 斜率 = −2/3。設 L: y = (−2/3)x + c，則 M(3c/2, 0)、N(0, c)。",
        "MN 中點 (3c/4, c/2) 位於 Γ 上：3(3c/4) − 2(c/2) − 30 = 0 ⇒ 5c/4 = 30 ⇒ c = 24 ⇒ L: 2x + 3y − 72 = 0。",
        "(c) M(36, 0)、N(0, 24)；Q 為 MN 中點 = (18, 12)；令 y = 0 代入 Γ 得 R(10, 0)。",
        "ONQR 面積 = △OMN − △MQR = ½(36)(24) − ½(36 − 10)(12) = 432 − 156 = 276。"
      ],
      "en": [
        "(a) MP = NP ⇒ Γ is the perpendicular bisector of segment MN.",
        "(b) Slope of Γ = 3/2 ⇒ slope of L = −2/3. Let L: y = (−2/3)x + c, giving M(3c/2, 0) and N(0, c).",
        "Midpoint (3c/4, c/2) lies on Γ: 3(3c/4) − 2(c/2) − 30 = 0 ⇒ 5c/4 = 30 ⇒ c = 24 ⇒ L: 2x + 3y − 72 = 0.",
        "(c) M(36, 0), N(0, 24); Q is midpoint of MN = (18, 12); y = 0 in Γ gives R(10, 0).",
        "Area ONQR = △OMN − △MQR = ½(36)(24) − ½(36 − 10)(12) = 432 − 156 = 276."
      ]
    },
    "proofParts": {
      "zh": [
        {
          "part": "(a)",
          "rows": [
            {
              "op": "∵",
              "expr": "MP = NP",
              "reason": "已知",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ 是線段 MN 的垂直平分線",
              "reason": "軌跡定義",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)",
          "rows": [
            {
              "op": "∵",
              "expr": "Γ: 3x − 2y − 30 = 0",
              "reason": "已知"
            },
            {
              "op": "∴",
              "expr": "m_{Γ} = \\frac{3}{2}"
            },
            {
              "op": "∵",
              "expr": "L ⊥ Γ",
              "reason": "由 (a)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "m_{L} = −\\frac{2}{3}",
              "reason": "m_{L} · m_{Γ} = −1",
              "mark": "1M"
            },
            {
              "op": "設",
              "expr": "L: y = −\\frac{2}{3}x + c，則 M(\\frac{3c}{2}, 0)、N(0, c)"
            },
            {
              "op": "∴",
              "expr": "MN 中點 = (\\frac{3c}{4}, \\frac{c}{2})",
              "reason": "中點公式"
            },
            {
              "op": "∵",
              "expr": "MN 中點位於 Γ 上",
              "reason": "由 (a)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "3(\\frac{3c}{4}) − 2(\\frac{c}{2}) − 30 = 0",
              "reason": "代入 Γ",
              "mark": "1M"
            },
            {
              "op": "i.e.",
              "expr": "\\frac{5c}{4} = 30"
            },
            {
              "op": "∴",
              "expr": "c = 24"
            },
            {
              "op": "∴",
              "expr": "L: 2x + 3y − 72 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(c)",
          "rows": [
            {
              "op": "∵",
              "expr": "c = 24 ⇒ M(36, 0)、N(0, 24)"
            },
            {
              "op": "∴",
              "expr": "Q = (18, 12)",
              "reason": "MN 中點"
            },
            {
              "op": "代",
              "expr": "y = 0 入 Γ ⇒ 3x − 30 = 0 ⇒ R = (10, 0)",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "四邊形 ONQR 面積 = △OMN − △MQR"
            },
            {
              "op": "=",
              "expr": "\\frac{1}{2}(36)(24) − \\frac{1}{2}(36 − 10)(12)",
              "mark": "1M"
            },
            {
              "op": "=",
              "expr": "432 − 156"
            },
            {
              "op": "=",
              "expr": "276",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ],
      "en": [
        {
          "part": "(a)",
          "rows": [
            {
              "op": "∵",
              "expr": "MP = NP",
              "reason": "given",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ is the ⊥ bisector of MN",
              "reason": "def. of locus",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)",
          "rows": [
            {
              "op": "∵",
              "expr": "Γ: 3x − 2y − 30 = 0",
              "reason": "given"
            },
            {
              "op": "∴",
              "expr": "m_{Γ} = \\frac{3}{2}"
            },
            {
              "op": "∵",
              "expr": "L ⊥ Γ",
              "reason": "by (a)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "m_{L} = −\\frac{2}{3}",
              "reason": "m_{L} · m_{Γ} = −1",
              "mark": "1M"
            },
            {
              "op": "Let",
              "expr": "L: y = −\\frac{2}{3}x + c ⇒ M(\\frac{3c}{2}, 0), N(0, c)"
            },
            {
              "op": "∴",
              "expr": "Mid-pt. of MN = (\\frac{3c}{4}, \\frac{c}{2})",
              "reason": "mid-pt. formula"
            },
            {
              "op": "∵",
              "expr": "Mid-pt. of MN lies on Γ",
              "reason": "by (a)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "3(\\frac{3c}{4}) − 2(\\frac{c}{2}) − 30 = 0",
              "reason": "sub into Γ",
              "mark": "1M"
            },
            {
              "op": "i.e.",
              "expr": "\\frac{5c}{4} = 30"
            },
            {
              "op": "∴",
              "expr": "c = 24"
            },
            {
              "op": "∴",
              "expr": "L: 2x + 3y − 72 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(c)",
          "rows": [
            {
              "op": "∵",
              "expr": "c = 24 ⇒ M(36, 0), N(0, 24)"
            },
            {
              "op": "∴",
              "expr": "Q = (18, 12)",
              "reason": "mid-pt. of MN"
            },
            {
              "op": "Sub",
              "expr": "y = 0 into Γ ⇒ 3x − 30 = 0 ⇒ R = (10, 0)",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "Area ONQR = △OMN − △MQR"
            },
            {
              "op": "=",
              "expr": "\\frac{1}{2}(36)(24) − \\frac{1}{2}(36 − 10)(12)",
              "mark": "1M"
            },
            {
              "op": "=",
              "expr": "432 − 156"
            },
            {
              "op": "=",
              "expr": "276",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ]
    }
  },
  {
    "id": "lq4_2019_p1_q17",
    "label": {
      "zh": "2019 HKDSE Paper 1 Q17",
      "en": "2019 HKDSE Paper 1 Q17"
    },
    "marks": 7,
    "level": "NF",
    "stationIdx": 6,
    "presetId": "g6-right",
    "figureId": "t5-2019-p1-q17",
    "verifiedKind": "dse",
    "stem": {
      "zh": "綜合角平分線與三角形內心公式之長題目。",
      "en": "Structured question linking angle bisector locus with the incentre area formula."
    },
    "parts": [
      {
        "label": "(a)",
        "text": {
          "zh": "設 △CDE 面積為 a、周界為 p、內切圓半徑為 r，證明 pr = 2a。",
          "en": "Let a, p, and r be the area, perimeter, and inradius of △CDE. Prove that pr = 2a."
        },
        "marks": 2
      },
      {
        "label": "(b)(i)",
        "text": {
          "zh": "H(9, 12)、K(14, 0)。P 到 OH 與 HK 等距，記軌跡為 Γ。描述 Γ 與 ∠OHK 的關係。（補充說明：O 為原點 O(0, 0)；此句為補充，並非原題字眼。）",
          "en": "H(9, 12), K(14, 0). P is equidistant from OH and HK. Describe Γ relative to ∠OHK. (Clarifying note: O is the origin O(0, 0); this note is added and is not the original wording.)"
        },
        "marks": 1
      },
      {
        "label": "(b)(ii)",
        "text": {
          "zh": "利用 (a)，求 Γ 的方程。",
          "en": "Using (a), find the equation of Γ."
        },
        "marks": 4
      }
    ],
    "hint": {
      "zh": "(a) 由內心 I 連接三頂點，拆成三個高皆為 r 的小三角形。(b) 計三邊長 → 周界與面積 → r = 4 → I(h, 4) → 兩點式求 HI。",
      "en": "(a) Split △CDE at incentre I into 3 sub-triangles of height r. (b) Find sides → p, a → r = 4 → I(h, 4) → line through H & I."
    },
    "answerSummary": {
      "zh": "(a) 拆三角形得 a = ½pr ⇒ pr = 2a。\n(b)(i) Γ 是 ∠OHK 的角平分線。\n(b)(ii) r = 4, I(8, 4) ⇒ 8x − y − 60 = 0。",
      "en": "(a) Split at I ⇒ a = ½pr ⇒ pr = 2a.\n(b)(i) Γ is the angle bisector of ∠OHK.\n(b)(ii) r = 4, I(8, 4) ⇒ 8x − y − 60 = 0."
    },
    "markingPoints": {
      "zh": [
        "(a) 1M: 由內心 I 拆 △CDE 為三個高為 r 之小三角形 · 1A: a = ½pr ⇒ pr = 2a",
        "(b)(i) 1A: Γ 為 ∠OHK 的角平分線",
        "(b)(ii) 1M: 三邊 15, 13, 14 得 p = 42, a = 84 · 1M: 由 pr = 2a 得 r = 4 · 1M: 設 I(h, 4) 用點線距求得 h = 8 · 1A: 8x − y − 60 = 0"
      ],
      "en": [
        "(a) 1M: Split △CDE at incentre I into 3 triangles of height r · 1A: a = ½pr ⇒ pr = 2a",
        "(b)(i) 1A: Γ is the angle bisector of ∠OHK",
        "(b)(ii) 1M: Sides 15, 13, 14 ⇒ p = 42, a = 84 · 1M: pr = 2a ⇒ r = 4 · 1M: I(h, 4) via point-line dist ⇒ h = 8 · 1A: 8x − y − 60 = 0"
      ]
    },
    "steps": {
      "zh": [
        "(a) 設內心 I，到三邊距離皆為 r ⇒ a = ½r·CD + ½r·DE + ½r·EC = ½pr ⇒ pr = 2a。",
        "(b)(i) P 到 OH 與 HK 等距且指 ∠OHK 之內角 ⇒ Γ 為 ∠OHK 的角平分線。",
        "(b)(ii) OH = √(9²+12²) = 15，HK = √(5²+12²) = 13，OK = 14；周界 p = 42，面積 a = ½(14)(12) = 84。",
        "由 pr = 2a ⇒ 42r = 168 ⇒ r = 4。設內心 I(h, 4)，I 到 OH(4x − 3y = 0) 距離 = |4h − 12|/5 = 4 ⇒ h = 8（捨 −2）⇒ I(8, 4)。",
        "Γ 過 H(9, 12) 及 I(8, 4)，斜率 m = 8 ⇒ y − 12 = 8(x − 9) ⇒ 8x − y − 60 = 0。"
      ],
      "en": [
        "(a) Incentre I lies at distance r from all 3 sides ⇒ a = ½r(CD + DE + EC) = ½pr ⇒ pr = 2a.",
        "(b)(i) P equidistant from OH and HK for ∠OHK ⇒ Γ is the angle bisector of ∠OHK.",
        "(b)(ii) OH = 15, HK = 13, OK = 14 ⇒ perimeter p = 42, area a = ½(14)(12) = 84.",
        "From pr = 2a ⇒ 42r = 168 ⇒ r = 4. Let I(h, 4); dist to OH (4x − 3y = 0) is |4h − 12|/5 = 4 ⇒ h = 8 (reject −2) ⇒ I(8, 4).",
        "Line HI through (9, 12) and (8, 4) has slope 8 ⇒ y − 12 = 8(x − 9) ⇒ 8x − y − 60 = 0."
      ]
    },
    "proofParts": {
      "zh": [
        {
          "part": "(a)",
          "rows": [
            {
              "op": "設",
              "expr": "I 為 △CDE 的內心，r 為內切圓半徑"
            },
            {
              "op": "∵",
              "expr": "I 到 CD, DE, EC 的垂直距離皆等於 r",
              "reason": "內心性質",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "a = \\frac{1}{2}r·CD + \\frac{1}{2}r·DE + \\frac{1}{2}r·EC"
            },
            {
              "op": "=",
              "expr": "\\frac{1}{2}r(CD + DE + EC) = \\frac{1}{2}pr",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "pr = 2a",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(i)",
          "rows": [
            {
              "op": "∵",
              "expr": "P 到直線 OH 與 HK 等距",
              "reason": "已知",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ 為 ∠OHK 的角平分線",
              "reason": "軌跡定義",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(ii)",
          "rows": [
            {
              "op": "∵",
              "expr": "OH = \\sqrt{9^{2} + 12^{2}} = 15 ,  HK = \\sqrt{5^{2} + 12^{2}} = 13 ,  OK = 14"
            },
            {
              "op": "∴",
              "expr": "p = 15 + 13 + 14 = 42 ,  a = \\frac{1}{2}(14)(12) = 84",
              "mark": "1M"
            },
            {
              "op": "∵",
              "expr": "pr = 2a",
              "reason": "由 (a)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "42r = 168 ⇒ r = 4",
              "mark": "1M"
            },
            {
              "op": "設",
              "expr": "內心 I = (h, 4) ，OH: 4x − 3y = 0"
            },
            {
              "op": "∴",
              "expr": "\\frac{|4h − 3(4)|}{\\sqrt{4^{2} + (−3)^{2}}} = 4",
              "reason": "點線距離 = r"
            },
            {
              "op": "i.e.",
              "expr": "|4h − 12| = 20 ⇒ h = 8  (捨 h = −2)"
            },
            {
              "op": "∴",
              "expr": "I = (8, 4)",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "m_{HI} = \\frac{12 − 4}{9 − 8} = 8 ⇒ y − 12 = 8(x − 9)"
            },
            {
              "op": "∴",
              "expr": "Γ: 8x − y − 60 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ],
      "en": [
        {
          "part": "(a)",
          "rows": [
            {
              "op": "Let",
              "expr": "I be the incentre of △CDE with inradius r"
            },
            {
              "op": "∵",
              "expr": "⊥ dist. from I to CD, DE, EC each equals r",
              "reason": "incentre prop.",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "a = \\frac{1}{2}r·CD + \\frac{1}{2}r·DE + \\frac{1}{2}r·EC"
            },
            {
              "op": "=",
              "expr": "\\frac{1}{2}r(CD + DE + EC) = \\frac{1}{2}pr",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "pr = 2a",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(i)",
          "rows": [
            {
              "op": "∵",
              "expr": "P is equidistant from OH and HK",
              "reason": "given",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "Γ is the angle bisector of ∠OHK",
              "reason": "def. of locus",
              "mark": "1A",
              "final": true
            }
          ]
        },
        {
          "part": "(b)(ii)",
          "rows": [
            {
              "op": "∵",
              "expr": "OH = \\sqrt{9^{2} + 12^{2}} = 15 ,  HK = \\sqrt{5^{2} + 12^{2}} = 13 ,  OK = 14"
            },
            {
              "op": "∴",
              "expr": "p = 15 + 13 + 14 = 42 ,  a = \\frac{1}{2}(14)(12) = 84",
              "mark": "1M"
            },
            {
              "op": "∵",
              "expr": "pr = 2a",
              "reason": "by (a)",
              "dashAfter": true
            },
            {
              "op": "∴",
              "expr": "42r = 168 ⇒ r = 4",
              "mark": "1M"
            },
            {
              "op": "Let",
              "expr": "I = (h, 4) ,  OH: 4x − 3y = 0"
            },
            {
              "op": "∴",
              "expr": "\\frac{|4h − 3(4)|}{\\sqrt{4^{2} + (−3)^{2}}} = 4",
              "reason": "pt.-to-line dist."
            },
            {
              "op": "i.e.",
              "expr": "|4h − 12| = 20 ⇒ h = 8  (reject h = −2)"
            },
            {
              "op": "∴",
              "expr": "I = (8, 4)",
              "mark": "1M"
            },
            {
              "op": "∴",
              "expr": "m_{HI} = \\frac{12 − 4}{9 − 8} = 8 ⇒ y − 12 = 8(x − 9)"
            },
            {
              "op": "∴",
              "expr": "Γ: 8x − y − 60 = 0",
              "mark": "1A",
              "final": true
            }
          ]
        }
      ]
    }
  }
];

export const STATION_NOTES = {
  "s0": {
    "title": {
      "zh": "第 1 站筆記：點、距離公式與圓標準式起點",
      "en": "Station 1 Notes: Point, Distance Formula & Standard Form"
    },
    "condition": {
      "zh": "由單點圓心 A(h, k) 與半徑 r > 0 出發，運用距離公式比較 PA 與 r（完整圓軌跡分類見第 3 站 Locus）。",
      "en": "Start from point A(h, k) and distance r > 0 via the distance formula (full PA = r locus taxonomy lives in Station 3 Locus)."
    },
    "result": {
      "zh": "距離平方即導出標準式 (x − h)² + (y − k)² = r²；比較 PA 與 r 可判斷圓內／圓上／圓外。",
      "en": "Squaring the distance formula gives standard form (x − h)² + (y − k)² = r²; compare PA vs r for inside/on/outside."
    },
    "formulas": [
      {
        "label": {
          "zh": "距離公式",
          "en": "Distance"
        },
        "expr": "PA = \\sqrt{(x − h)^{2} + (y − k)^{2}}"
      },
      {
        "label": {
          "zh": "標準圓方程",
          "en": "Standard Circle"
        },
        "expr": "(x − h)^{2} + (y − k)^{2} = r^{2}"
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. 由距離出發",
          "en": "1. Start with distance"
        },
        "body": {
          "zh": "設動點 P(x, y)，寫出 PA = r。",
          "en": "Let P(x, y) and write PA = r."
        },
        "formula": "\\sqrt{(x − h)^{2} + (y − k)^{2}} = r"
      },
      {
        "h": {
          "zh": "2. 兩邊平方消去根號",
          "en": "2. Square both sides"
        },
        "body": {
          "zh": "因為 PA 與 r 皆非負，平方後即得圓的標準式；6 大軌跡於第 3 站統一比較。",
          "en": "Squaring removes the square root directly; compare all 6 loci together in Station 3."
        },
        "formula": "(x − h)^{2} + (y − k)^{2} = r^{2}"
      }
    ],
    "examTips": {
      "zh": [
        "右邊係 r² 唔係 r，寫半徑記得開方。"
      ],
      "en": [
        "The RHS is r², not r — always take the square root for the radius."
      ]
    },
    "traps": {
      "zh": [
        "(x + 2)² 的圓心 x 坐標係 −2，唔係 +2。"
      ],
      "en": [
        "(x + 2)² has centre x = −2, not +2."
      ]
    }
  },
  "s1": {
    "title": {
      "zh": "第 2 站筆記：兩點連線、距離與中點",
      "en": "Station 2 Notes: Two Points, Midpoint & Line"
    },
    "condition": {
      "zh": "平面上兩個不同定點 A(x₁, y₁) 與 B(x₂, y₂)。",
      "en": "Two distinct fixed points A(x₁, y₁) and B(x₂, y₂)."
    },
    "result": {
      "zh": "即時鎖定距離 |AB|、中點 M、斜率 m 及一般式直線 Ax + By + C = 0。",
      "en": "Defines exact |AB|, midpoint M, slope m, and general line Ax + By + C = 0."
    },
    "formulas": [
      {
        "label": {
          "zh": "中點公式",
          "en": "Midpoint"
        },
        "expr": "M = (\\frac{x_{1} + x_{2}}{2}, \\frac{y_{1} + y_{2}}{2})"
      },
      {
        "label": {
          "zh": "斜率公式",
          "en": "Slope"
        },
        "expr": "m = \\frac{y_{2} − y_{1}}{x_{2} − x_{1}}"
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. 求斜率",
          "en": "1. Compute slope"
        },
        "body": {
          "zh": "注意分母 x₂ − x₁ = 0 時為垂直線 x = k（斜率未定義）。",
          "en": "When x₂ = x₁, the line is vertical x = k (slope undefined)."
        }
      },
      {
        "h": {
          "zh": "2. 寫一般式",
          "en": "2. General form"
        },
        "body": {
          "zh": "通分清走分數，統一整理成 Ax + By + C = 0（A ≥ 0）。",
          "en": "Clear fractions into Ax + By + C = 0 with A ≥ 0."
        }
      }
    ],
    "examTips": {
      "zh": [
        "分數斜率用精簡分數保留精度。"
      ],
      "en": [
        "Keep slopes as exact reduced fractions."
      ]
    },
    "traps": {
      "zh": [
        "計斜率分子分母順序必須一致，切忌上下倒轉。"
      ],
      "en": [
        "Keep coordinate subtraction order consistent between numerator and denominator."
      ]
    }
  },
  "s2": {
    "title": {
      "zh": "第 3 站筆記：6 大 HKDSE 核心軌跡（含圓與拋物線）",
      "en": "Station 3 Notes: 6 Core HKDSE Loci (incl. Circle & Parabola)"
    },
    "condition": {
      "zh": "動點 P 滿足距離或等距條件：PA = r（圓）、PA = PB（垂平線）、定距 d、兩平行線等距、兩相交線等距、或 PA = d(P, L)（拋物線）。",
      "en": "Moving point P obeys PA = r (circle), PA = PB (bisector), fixed d, parallel lines, intersecting lines, or PA = d(P, L) (parabola)."
    },
    "result": {
      "zh": "分別得出圓、垂直平分線、一對平行線、平行中線、一對互相垂直的角平分線、或拋物線。",
      "en": "Produces circle, perp. bisector, 2 parallel lines, midline, a pair of ⊥ angle bisectors, or a parabola."
    },
    "formulas": [
      {
        "label": {
          "zh": "圓／垂平線條件",
          "en": "Circle / Bisector"
        },
        "expr": {
          "zh": "PA = r  |  PA = PB ⇒ Γ 為 AB 的垂直平分線（Γ ⊥ AB 且過中點 M）；當 AB 既非水平亦非垂直時，m_{Γ} · m_{AB} = −1",
          "en": "PA = r  |  PA = PB ⇒ Γ is the perpendicular bisector of AB (Γ ⊥ AB and passes through midpoint M); when AB is neither horizontal nor vertical, m_{Γ} · m_{AB} = −1"
        }
      },
      {
        "label": {
          "zh": "拋物線條件",
          "en": "Parabola"
        },
        "expr": {
          "zh": "PA = d(P, L)；當準線 L 為水平線 y = k 時，d(P, L) = |y − k|",
          "en": "PA = d(P, L); when the directrix L is the horizontal line y = k, d(P, L) = |y − k|"
        }
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. 先辨認條件類型",
          "en": "1. Classify condition"
        },
        "body": {
          "zh": "睇清係「一定點定距 (圓)」、「兩定點 (垂平線)」、「一定線」、「兩平行線」、「兩相交線」定「一點＋一線 (拋物線)」。",
          "en": "Distinguish 1 pt (circle), 2 pts (bisector), 1 line, 2 parallel, 2 intersecting, or 1 pt + 1 line (parabola)."
        }
      },
      {
        "h": {
          "zh": "2. 幾何快法 vs 距離平方",
          "en": "2. Geometry vs Algebra"
        },
        "body": {
          "zh": "垂直平分線優先用「中點 + 負倒數斜率」；拋物線用兩邊平方消去根號，頂點位於焦點 A 與準線 L 正中間。",
          "en": "Use midpoint + negative reciprocal for bisectors; square PA = |y − k| for parabolas (vertex midway between A & L)."
        }
      }
    ],
    "examTips": {
      "zh": [
        "與兩相交線等距必答「一對互相垂直的角平分線」（兩條！）。"
      ],
      "en": [
        "Always report BOTH perpendicular angle bisectors for intersecting lines."
      ]
    },
    "traps": {
      "zh": [
        "誤將 PA = PB（垂平線）當作 PA = r（圓）；或令拋物線焦點 A 落喺準線 L 上（p = 0）。"
      ],
      "en": [
        "Confusing PA = PB (line) with PA = r (circle), or placing focus A on directrix L (p = 0)."
      ]
    }
  },
  "s3": {
    "title": {
      "zh": "第 4 站筆記：斜線關係與垂足",
      "en": "Station 4 Notes: Slanted Lines & Foot of Perp."
    },
    "condition": {
      "zh": "比較兩條直線斜率 m₁, m₂ 與截距 c₁, c₂，或求點 P 到直線 L 之最短距離。",
      "en": "Compare slopes m₁, m₂ and intercepts, or drop a perpendicular from P to L."
    },
    "result": {
      "zh": "區分相交 (1 解)、平行 (0 解)、重合 (∞ 解) 及垂直 m₁ · m₂ = −1。",
      "en": "Distinguishes intersect (1), parallel (0), coincident (∞), and perp. m₁·m₂ = −1."
    },
    "formulas": [
      {
        "label": {
          "zh": "垂直條件",
          "en": "Perpendicular"
        },
        "expr": "m_{1} · m_{2} = −1"
      },
      {
        "label": {
          "zh": "垂直線斜率",
          "en": "Neg. Reciprocal"
        },
        "expr": "m_{⊥} = −\\frac{1}{m}"
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. 先驗平行與重合",
          "en": "1. Check parallel/coincident"
        },
        "body": {
          "zh": "斜率相等但常數唔同 ⇒ 平行無解；三個比例都相等 ⇒ 重合無限解。",
          "en": "Equal slope + different intercept = parallel; all ratios equal = coincident."
        }
      },
      {
        "h": {
          "zh": "2. 求垂直線與垂足",
          "en": "2. Find foot of perp."
        },
        "body": {
          "zh": "設垂線斜率 −1/m 過點 P，再與原線聯立即得垂足 F。",
          "en": "Write line through P with slope −1/m and intersect with L."
        }
      }
    ],
    "examTips": {
      "zh": [
        "求「點到線最短距離」一定沿垂直方向。"
      ],
      "en": [
        "Shortest distance from a point to a line is always perpendicular."
      ]
    },
    "traps": {
      "zh": [
        "只加負號 (m₂ = −m₁) 唔係垂直（除非 m₁ = ±1）！"
      ],
      "en": [
        "Negating slope alone (−m₁) is NOT perpendicular unless m₁ = ±1."
      ]
    }
  },
  "s4": {
    "title": {
      "zh": "第 5 站筆記：圓方程標準式、一般式三態與切線判別式",
      "en": "Station 5 Notes: Standard Form, General Form & Tangency"
    },
    "condition": {
      "zh": "標準式 (x − h)² + (y − k)² = r²、一般式 k(x² + y²) + Dx + Ey + F = 0 及直線與圓位置關係。",
      "en": "Standard form (x − h)² + (y − k)² = r², general form k(x² + y²) + Dx + Ey + F = 0, and line–circle intersection."
    },
    "result": {
      "zh": "標準式一眼讀圓心 (h, k) 與半徑 r；一般式先除首項係數 k，再判別 r² > 0 (實圓)、= 0 (點圓)、< 0 (虛圓) 與 Δ。",
      "en": "Standard form reads (h, k) and r directly; general form divides by k first, then checks r² > 0 / = 0 / < 0 and Δ."
    },
    "formulas": [
      {
        "label": {
          "zh": "標準圓方程",
          "en": "Standard Form"
        },
        "expr": "(x − h)^{2} + (y − k)^{2} = r^{2}"
      },
      {
        "label": {
          "zh": "圓心與半徑（先除 k）",
          "en": "General → Centre & r"
        },
        "expr": "C = (−\\frac{D}{2}, −\\frac{E}{2}),  r = \\sqrt{\\frac{D^{2}+E^{2}}{4} − F}"
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. 優先化為標準式",
          "en": "1. Prefer Standard Form"
        },
        "body": {
          "zh": "由標準式 (x − h)² + (y − k)² = r² 可直接讀圓心 (h, k) 與半徑 r；若屬一般式 2x² + 2y²，必須先除 2。",
          "en": "Standard form shows (h, k) and r immediately; for general form like 2x² + 2y², divide every term by k first."
        }
      },
      {
        "h": {
          "zh": "2. 幾何法 d vs r 最快",
          "en": "2. Prefer d vs r"
        },
        "body": {
          "zh": "切線判斷用圓心距離 d = r（等價於 Δ = 0），比代入消元更快更少錯。",
          "en": "Checking d = r (equivalent to Δ = 0) is faster and less error-prone than expanding Δ."
        }
      }
    ],
    "examTips": {
      "zh": [
        "切線必垂直於過切點之半徑。"
      ],
      "en": [
        "A tangent is always perpendicular to the radius at the point of contact."
      ]
    },
    "traps": {
      "zh": [
        "漏除首項係數 k 或誤把 r² < 0 當作「負半徑的圓」。"
      ],
      "en": [
        "Forgetting to divide by k, or treating r² < 0 as a real circle."
      ]
    }
  },
  "s5": {
    "title": {
      "zh": "第 6 站筆記：直徑出圓／內圓",
      "en": "Station 6 Notes: Diameter Circle & Incircle"
    },
    "condition": {
      "zh": "見到 90°（直徑圓周角、圓外切線、直角三角形），立刻連繫直徑與圓。",
      "en": "Whenever a 90° angle appears, immediately link it to a diameter circle."
    },
    "result": {
      "zh": "涵蓋 Thales 直徑圓（除端點）、切線共圓 GU、弦垂平線過圓心、及直角 △ 雙圓。",
      "en": "Unifies Thales circle, concyclic GU, chord perp. bisector, and right △ circum/incircle."
    },
    "formulas": [
      {
        "label": {
          "zh": "直角 △ 內切圓半徑",
          "en": "Right △ Inradius"
        },
        "expr": "r = \\frac{b + c − a}{2}"
      },
      {
        "label": {
          "zh": "直角 △ 外接圓半徑",
          "en": "Right △ Circumradius"
        },
        "expr": "R = \\frac{a}{2}"
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. Thales 圓必須除端點",
          "en": "1. Exclude A, B on Thales"
        },
        "body": {
          "zh": "當 P 疊落直徑端點 A 或 B 時，∠APB 無定義。",
          "en": "∠APB is undefined when P coincides with A or B."
        }
      },
      {
        "h": {
          "zh": "2. 雙 90° 出共圓 GU",
          "en": "2. Double 90° → Concyclic"
        },
        "body": {
          "zh": "∠GPU = ∠GQU = 90° ⇒ G, P, U, Q 四點共圓，直徑正是 GU。",
          "en": "Right angles at P and Q put G, P, U, Q on diameter GU."
        }
      }
    ],
    "examTips": {
      "zh": [
        "2024 P1 Q17 直接用「GU 作直徑」求四點共圓面積 π(GU/2)²！"
      ],
      "en": [
        "Find concyclic area directly via π(GU/2)² without finding P or Q!"
      ]
    },
    "traps": {
      "zh": [
        "漏寫「不包括 A 及 B 兩點」會失分。"
      ],
      "en": [
        "Forgetting to state \"excluding endpoints A and B\" loses marks."
      ]
    }
  },
  "s6": {
    "title": {
      "zh": "第 7 站筆記：三角形四心與歐拉線",
      "en": "Station 7 Notes: Four Centres & Euler Line"
    },
    "condition": {
      "zh": "整合中點、垂平線、角平分線與高線，鎖定 △ABC 之 O、I、G、H。",
      "en": "Combines midpoints, bisectors, and altitudes to locate O, I, G, H."
    },
    "result": {
      "zh": "銳角四心全內；鈍角 O & H 出界；等邊四心重合；非等邊滿足 H = 3G − 2O。",
      "en": "Acute: all inside; Obtuse: O & H outside; Equilateral: coincide; Euler: H = 3G − 2O."
    },
    "formulas": [
      {
        "label": {
          "zh": "重心坐標",
          "en": "Centroid G"
        },
        "expr": "G = (\\frac{x_{A}+x_{B}+x_{C}}{3}, \\frac{y_{A}+y_{B}+y_{C}}{3})"
      },
      {
        "label": {
          "zh": "歐拉線比例",
          "en": "Euler Line"
        },
        "expr": "OG : GH = 1 : 2"
      }
    ],
    "steps": [
      {
        "h": {
          "zh": "1. 先辨認四心定義",
          "en": "1. Match each definition"
        },
        "body": {
          "zh": "O 垂平線 (頂點等距)、I 角平分線 (邊等距)、G 中線 (2:1)、H 高線。",
          "en": "O: perp. bis., I: angle bis., G: medians 2:1, H: altitudes."
        }
      },
      {
        "h": {
          "zh": "2. 直角與鈍角快捷判斷",
          "en": "2. Right & obtuse shortcuts"
        },
        "body": {
          "zh": "直角 △ 唔使計：O 在斜邊中點，H 在直角頂點！",
          "en": "In a right △: O is hypotenuse midpoint, H is at the 90° vertex!"
        }
      }
    ],
    "examTips": {
      "zh": [
        "求內切圓半徑善用 面積 = ½ × 周界 × r。"
      ],
      "en": [
        "Use Area = ½ × perimeter × r to find inradius quickly."
      ]
    },
    "traps": {
      "zh": [
        "誤以為外心 O 與垂心 H 永遠留在三角形內部。"
      ],
      "en": [
        "Assuming O and H always remain inside △ABC."
      ]
    }
  }
};

export const TEACHER_HANDBOOK = {
  "s0": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "由單點圓心 A(h, k) 與半徑 r > 0 出發，運用距離公式比較 PA 與 r（完整圓軌跡分類見第 3 站 Locus）。",
          "en": "Start from point A(h, k) and distance r > 0 via the distance formula (full PA = r locus taxonomy lives in Station 3 Locus)."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "距離平方即導出標準式 (x − h)² + (y − k)² = r²；比較 PA 與 r 可判斷圓內／圓上／圓外。",
          "en": "Squaring the distance formula gives standard form (x − h)² + (y − k)² = r²; compare PA vs r for inside/on/outside."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "右邊係 r² 唔係 r，寫半徑記得開方。",
          "en": "The RHS is r², not r — always take the square root for the radius."
        }
      }
    ],
    "board": "第 1 站筆記：點、距離公式與圓標準式起點\n由單點圓心 A(h, k) 與半徑 r > 0 出發，運用距離公式比較 PA 與 r。\n⇒ 距離平方即得標準式 (x − h)² + (y − k)² = r²（完整圓軌跡分類見第 3 站 Locus）。",
    "traps": {
      "zh": [
        "(x + 2)² 的圓心 x 坐標係 −2，唔係 +2。"
      ],
      "en": [
        "(x + 2)² has centre x = −2, not +2."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "給定圓心 A(h, k) 與半徑 r > 0，動點 P 滿足 PA = r。",
          "en": "Given centre A(h, k) and radius r > 0, moving point P satisfies PA = r."
        },
        "ans": {
          "zh": "軌跡為圓 (x − h)² + (y − k)² = r²。比較 PA 與 r 即知圓內／圓上／圓外。",
          "en": "Locus is circle (x − h)² + (y − k)² = r². Compare PA vs r for inside/on/outside."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "(x + 2)² 的圓心 x 坐標係 −2，唔係 +2。",
          "en": "(x + 2)² has centre x = −2, not +2."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "右邊係 r² 唔係 r，寫半徑記得開方。",
          "en": "The RHS is r², not r — always take the square root for the radius."
        }
      }
    ]
  },
  "s1": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "平面上兩個不同定點 A(x₁, y₁) 與 B(x₂, y₂)。",
          "en": "Two distinct fixed points A(x₁, y₁) and B(x₂, y₂)."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "即時鎖定距離 |AB|、中點 M、斜率 m 及一般式直線 Ax + By + C = 0。",
          "en": "Defines exact |AB|, midpoint M, slope m, and general line Ax + By + C = 0."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "分數斜率用精簡分數保留精度。",
          "en": "Keep slopes as exact reduced fractions."
        }
      }
    ],
    "board": "第 2 站筆記：兩點連線、距離與中點\n平面上兩個不同定點 A(x₁, y₁) 與 B(x₂, y₂)。\n⇒ 即時鎖定距離 |AB|、中點 M、斜率 m 及一般式直線 Ax + By + C = 0。",
    "traps": {
      "zh": [
        "計斜率分子分母順序必須一致，切忌上下倒轉。"
      ],
      "en": [
        "Keep coordinate subtraction order consistent between numerator and denominator."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "平面上兩個不同定點 A(x₁, y₁) 與 B(x₂, y₂)。",
          "en": "Two distinct fixed points A(x₁, y₁) and B(x₂, y₂)."
        },
        "ans": {
          "zh": "即時鎖定距離 |AB|、中點 M、斜率 m 及一般式直線 Ax + By + C = 0。",
          "en": "Defines exact |AB|, midpoint M, slope m, and general line Ax + By + C = 0."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "計斜率分子分母順序必須一致，切忌上下倒轉。",
          "en": "Keep coordinate subtraction order consistent between numerator and denominator."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "分數斜率用精簡分數保留精度。",
          "en": "Keep slopes as exact reduced fractions."
        }
      }
    ]
  },
  "s2": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "動點 P 滿足距離或等距條件：PA = r（圓）、PA = PB（垂平線）、定距 d、兩平行線等距、兩相交線等距、或 PA = d(P, L)（拋物線）。",
          "en": "Moving point P obeys PA = r (circle), PA = PB (bisector), fixed d, parallel lines, intersecting lines, or PA = d(P, L) (parabola)."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "分別得出圓、垂直平分線、一對平行線、平行中線、一對互相垂直的角平分線、或拋物線。",
          "en": "Produces circle, perp. bisector, 2 parallel lines, midline, a pair of ⊥ angle bisectors, or a parabola."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "與兩相交線等距必答「一對互相垂直的角平分線」（兩條！）。",
          "en": "Always report BOTH perpendicular angle bisectors for intersecting lines."
        }
      }
    ],
    "board": "第 3 站筆記：6 大 HKDSE 核心軌跡（含圓與拋物線）\n動點 P 滿足：PA = r（圓）、PA = PB（垂平線）、定距 d、平行中線、雙角平分線、或 PA = d(P, L)（拋物線）。\n⇒ 統一比較 6 類幾何軌跡與方程形式。",
    "traps": {
      "zh": [
        "誤將 PA = PB（垂平線）當作 PA = r（圓）；或令拋物線焦點 A 落喺準線 L 上（p = 0）。"
      ],
      "en": [
        "Confusing PA = PB (line) with PA = r (circle), or placing focus A on directrix L (p = 0)."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "動點 P 滿足 PA = d(P, L)（定點 A 與定線 L 等距）時，軌跡係乜形狀？",
          "en": "What is the locus when PA = d(P, L) for fixed focus A and directrix L?"
        },
        "ans": {
          "zh": "拋物線（頂點位於 A 與 L 正中間，開口向焦點 A）。",
          "en": "A parabola with vertex midway between A & L, opening toward focus A."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "誤將 PA = PB（垂平線）當作 PA = r（圓）。",
          "en": "Confusing PA = PB (line) with PA = r (circle)."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "與兩相交線等距必答「一對互相垂直的角平分線」（兩條！）。",
          "en": "Always report BOTH perpendicular angle bisectors for intersecting lines."
        }
      }
    ]
  },
  "s3": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "比較兩條直線斜率 m₁, m₂ 與截距 c₁, c₂，或求點 P 到直線 L 之最短距離。",
          "en": "Compare slopes m₁, m₂ and intercepts, or drop a perpendicular from P to L."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "區分相交 (1 解)、平行 (0 解)、重合 (∞ 解) 及垂直 m₁ · m₂ = −1。",
          "en": "Distinguishes intersect (1), parallel (0), coincident (∞), and perp. m₁·m₂ = −1."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "求「點到線最短距離」一定沿垂直方向。",
          "en": "Shortest distance from a point to a line is always perpendicular."
        }
      }
    ],
    "board": "第 4 站筆記：斜線關係與垂足\n比較兩條直線斜率 m₁, m₂ 與截距 c₁, c₂，或求點 P 到直線 L 之最短距離。\n⇒ 區分相交 (1 解)、平行 (0 解)、重合 (∞ 解) 及垂直 m₁ · m₂ = −1。",
    "traps": {
      "zh": [
        "只加負號 (m₂ = −m₁) 唔係垂直（除非 m₁ = ±1）！"
      ],
      "en": [
        "Negating slope alone (−m₁) is NOT perpendicular unless m₁ = ±1."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "比較兩條直線斜率 m₁, m₂ 與截距 c₁, c₂，或求點 P 到直線 L 之最短距離。",
          "en": "Compare slopes m₁, m₂ and intercepts, or drop a perpendicular from P to L."
        },
        "ans": {
          "zh": "區分相交 (1 解)、平行 (0 解)、重合 (∞ 解) 及垂直 m₁ · m₂ = −1。",
          "en": "Distinguishes intersect (1), parallel (0), coincident (∞), and perp. m₁·m₂ = −1."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "只加負號 (m₂ = −m₁) 唔係垂直（除非 m₁ = ±1）！",
          "en": "Negating slope alone (−m₁) is NOT perpendicular unless m₁ = ±1."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "求「點到線最短距離」一定沿垂直方向。",
          "en": "Shortest distance from a point to a line is always perpendicular."
        }
      }
    ]
  },
  "s4": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "先用標準式 (x − h)² + (y − k)² = r² 直讀圓心與半徑，再對照一般式 k(x² + y²) + Dx + Ey + F = 0。",
          "en": "Start with standard form (x − h)² + (y − k)² = r² to read centre & radius directly, then compare with general form."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "拖動標準式圓心 O／半徑 R；一般式先除以首項係數 k，再判別 r² > 0 (實圓)、= 0 (點圓)、< 0 (虛圓) 與 Δ。",
          "en": "Drag standard-form O/R; in general form divide by k first, then classify r² > 0 / = 0 / < 0 and Δ."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "切線必垂直於過切點之半徑。",
          "en": "A tangent is always perpendicular to the radius at the point of contact."
        }
      }
    ],
    "board": "第 5 站筆記：圓方程標準式、一般式三態與切線判別式\n標準式 (x − h)² + (y − k)² = r² ⇔ 一般式 k(x² + y²) + Dx + Ey + F = 0。\n⇒ 一般式先除首項係數 k，再判別 r² > 0 (實圓)、= 0 (點圓)、< 0 (虛圓) 與 Δ。",
    "traps": {
      "zh": [
        "漏除首項係數 k 或誤把 r² < 0 當作「負半徑的圓」。"
      ],
      "en": [
        "Forgetting to divide by k, or treating r² < 0 as a real circle."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "如何最快由標準式讀出圓心與半徑？",
          "en": "How do you read centre and radius directly from standard form?"
        },
        "ans": {
          "zh": "(x − h)² + (y − k)² = r² ⇒ 圓心 (h, k)、半徑 r；一般式必先除 k。",
          "en": "(x − h)² + (y − k)² = r² gives centre (h, k) & radius r; divide general form by k first."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "漏除首項係數 k 或誤把 r² < 0 當作「負半徑的圓」。",
          "en": "Forgetting to divide by k, or treating r² < 0 as a real circle."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "切線必垂直於過切點之半徑。",
          "en": "A tangent is always perpendicular to the radius at the point of contact."
        }
      }
    ]
  },
  "s5": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "見到 90°（直徑圓周角、圓外切線、直角三角形），立刻連繫直徑與圓。",
          "en": "Whenever a 90° angle appears, immediately link it to a diameter circle."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "涵蓋 Thales 直徑圓（除端點）、切線共圓 GU、弦垂平線過圓心、及直角 △ 雙圓。",
          "en": "Unifies Thales circle, concyclic GU, chord perp. bisector, and right △ circum/incircle."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "2024 P1 Q17 直接用「GU 作直徑」求四點共圓面積 π(GU/2)²！",
          "en": "Find concyclic area directly via π(GU/2)² without finding P or Q!"
        }
      }
    ],
    "board": "第 6 站筆記：直徑出圓／內圓\n見到 90°（直徑圓周角、圓外切線、直角三角形），立刻連繫直徑與圓。\n⇒ 涵蓋 Thales 直徑圓（除端點）、切線共圓 GU、弦垂平線過圓心、及直角 △ 雙圓。",
    "traps": {
      "zh": [
        "漏寫「不包括 A 及 B 兩點」會失分。"
      ],
      "en": [
        "Forgetting to state \"excluding endpoints A and B\" loses marks."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "見到 90°（直徑圓周角、圓外切線、直角三角形），立刻連繫直徑與圓。",
          "en": "Whenever a 90° angle appears, immediately link it to a diameter circle."
        },
        "ans": {
          "zh": "涵蓋 Thales 直徑圓（除端點）、切線共圓 GU、弦垂平線過圓心、及直角 △ 雙圓。",
          "en": "Unifies Thales circle, concyclic GU, chord perp. bisector, and right △ circum/incircle."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "漏寫「不包括 A 及 B 兩點」會失分。",
          "en": "Forgetting to state \"excluding endpoints A and B\" loses marks."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "2024 P1 Q17 直接用「GU 作直徑」求四點共圓面積 π(GU/2)²！",
          "en": "Find concyclic area directly via π(GU/2)² without finding P or Q!"
        }
      }
    ]
  },
  "s6": {
    "flow": [
      {
        "t": "0–10 min",
        "h": {
          "zh": "幾何直覺引入",
          "en": "Visual Hook"
        },
        "p": {
          "zh": "整合中點、垂平線、角平分線與高線，鎖定 △ABC 之 O、I、G、H。",
          "en": "Combines midpoints, bisectors, and altitudes to locate O, I, G, H."
        }
      },
      {
        "t": "10–30 min",
        "h": {
          "zh": "互動拖點驗證",
          "en": "Live Manipulation"
        },
        "p": {
          "zh": "銳角四心全內；鈍角 O & H 出界；等邊四心重合；非等邊滿足 H = 3G − 2O。",
          "en": "Acute: all inside; Obtuse: O & H outside; Equilateral: coincide; Euler: H = 3G − 2O."
        }
      },
      {
        "t": "30–45 min",
        "h": {
          "zh": "真題步驟講評",
          "en": "Exam Synthesis"
        },
        "p": {
          "zh": "求內切圓半徑善用 面積 = ½ × 周界 × r。",
          "en": "Use Area = ½ × perimeter × r to find inradius quickly."
        }
      }
    ],
    "board": "第 7 站筆記：三角形四心與歐拉線\n整合中點、垂平線、角平分線與高線，鎖定 △ABC 之 O、I、G、H。\n⇒ 銳角四心全內；鈍角 O & H 出界；等邊四心重合；非等邊滿足 H = 3G − 2O。",
    "traps": {
      "zh": [
        "誤以為外心 O 與垂心 H 永遠留在三角形內部。"
      ],
      "en": [
        "Assuming O and H always remain inside △ABC."
      ]
    },
    "exits": [
      {
        "q": "Q1",
        "body": {
          "zh": "整合中點、垂平線、角平分線與高線，鎖定 △ABC 之 O、I、G、H。",
          "en": "Combines midpoints, bisectors, and altitudes to locate O, I, G, H."
        },
        "ans": {
          "zh": "銳角四心全內；鈍角 O & H 出界；等邊四心重合；非等邊滿足 H = 3G − 2O。",
          "en": "Acute: all inside; Obtuse: O & H outside; Equilateral: coincide; Euler: H = 3G − 2O."
        }
      },
      {
        "q": "Q2",
        "body": {
          "zh": "最常見失分位係乜？",
          "en": "What is the most common trap?"
        },
        "ans": {
          "zh": "誤以為外心 O 與垂心 H 永遠留在三角形內部。",
          "en": "Assuming O and H always remain inside △ABC."
        }
      },
      {
        "q": "Q3",
        "body": {
          "zh": "試用核心公式做一次即時口頭驗算。",
          "en": "Do a quick mental check with the key formula."
        },
        "ans": {
          "zh": "求內切圓半徑善用 面積 = ½ × 周界 × r。",
          "en": "Use Area = ½ × perimeter × r to find inradius quickly."
        }
      }
    ]
  }
};

export function getTeacherCue(sceneId, beatIdx = 0, st = {}, lang = 'zh') {
  const en = lang === 'en';
  if (sceneId === 's2' && st && st.mode === 'bisector') {
    return en
      ? 'Ask students why PA = PB traces a straight line (perp. bisector), NOT a circle on diameter AB!'
      : '先問學生：點解 PA = PB 係一條直線（垂平線），而唔係以 AB 為直徑嘅圓？';
  }
  if (sceneId === 's5' && st && st.phase === 'thales') {
    return en
      ? 'Drag P right onto A or B and ask why ∠APB is undefined (endpoints excluded).'
      : '將 P 拖去端點 A 或 B，問學生點解呢兩點必須畫空心排除！';
  }
  const hb = TEACHER_HANDBOOK[sceneId] || TEACHER_HANDBOOK.s0;
  const seg = hb.flow[Math.min(hb.flow.length - 1, Math.max(0, beatIdx % hb.flow.length))];
  return seg ? (seg.p[en ? 'en' : 'zh'] || seg.p.zh) : '';
}
