#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as MathEngineNS from '../src/mathEngine.js';
import {
  PRECISION_POLICY,
  cleanZero,
  fmtNum,
  fmtFraction,
  fmtDecimal,
  fmtSigFig,
  formatFractionSlope,
  formatLinearGeneral,
  formatSlopeIntercept,
  formatQuadraticVertex,
  formatGeneralCircle,
  solvePlans,
  lineGeneralFromPoints,
  lineGeneralFromSlopeIntercept,
  verticalLine,
  perpendicularThroughPoint,
  classifyGeneralLines,
  analyzeGarden,
  analyzeParabola,
  solveQuadraticHorizontal,
  evalFunctionFamily,
  evalTransformedFamily,
  transformPoint,
  seqOrderTransforms,
  validateLogPoint,
  analyzeLogDataset,
  sampleLogCurvePoint,
  parseMathRuns,
  parseRichMathRuns,
  toPlainMathText,
  formatPowerTerm,
  formatLogBase,
  evaluateLocus,
  sampleLocusKineticPose,
  samplePerpKineticPose,
  sampleCircleKineticPose,
  sampleCentresKineticPose,
  analyzeGeneralCircle,
  intersectCircleGeneralLine,
  solveCircleLineTangent,
  solveExternalTangents,
  analyzeTriangleCentres,
  analyzeRightTriangleCircles,
  footOfPerpendicular,
  checkAspectEqual,
  reduceLinearCoeffs,
} from '../src/mathEngine.js';

import { DSE_LOCUS_CARDS, GLOSSARY, LOCUS_QUICK_REF, PAST_PAPER_SLOTS, QUIZ_BANK, ROUTES, UI_TEXT } from '../src/mathmapBridge.js';
import { LONG_QUESTIONS, QUESTION_FIGURE_IDS, STATION_NOTES, TEACHER_HANDBOOK, getTeacherCue, renderQuestionFigure } from '../src/stationNotes.js';
import {
  STORAGE_KEY,
  STORAGE_SCHEMA_VERSION,
  buildDeepLink,
  clearProgress,
  loadProgress,
  parseDeepLink,
  saveProgress,
} from '../src/stateManager.js';
import { TOUR_TIMELINES, getTourChapterCard, getTourCueAtTime, getTourTimeline } from '../src/tourTimeline.js';
import {
  solveTwoBoneArm,
  gestureEnvelope,
  computeHeadAngle,
  computeSmartDodge,
  clampTutorPosition,
  chooseOptimalTutorSpot,
  getTutorVisualRect,
  measureAvoidOverlap,
  computeTutorMotion,
  computeBubblePlacement,
  TutorController,
} from '../src/tutorEngine.js';
import {
  resolveLabSubtitle,
  resolveTutorCue,
  resolveTimelineNarration,
} from '../src/tutorCues.js';
import { SCENES } from '../src/scenes.js';
import {
  PAL,
  DARK_PAL,
  LIGHT_PAL,
  getPlotTheme,
  isLightTheme,
  setPlotTheme,
  Plot,
  drawConditionPill,
  VIEW_MIN_ZOOM,
  VIEW_MAX_ZOOM,
  normalizeView,
  computeBaseViewport,
  applyViewportTransform,
  zoomViewAtPoint,
  computeFitView,
  isContentClipped,
} from '../src/plotEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_PATH = path.resolve(__dirname, '../src/mathEngine.js');

const tests = [];
function defineTest(id, name, fn) {
  tests.push({ id, name, fn });
}

function approx(actual, expected, tol = 1e-9, msg = '') {
  assert.ok(
    typeof actual === 'number' && Number.isFinite(actual) && Math.abs(actual - expected) <= tol,
    `${msg ? msg + ': ' : ''}expected ${expected} (±${tol}), got ${actual}`
  );
}

// MAT-001: PRECISION_POLICY completeness & zero-DOM / zero-window purity
defineTest('MAT-001', 'PRECISION_POLICY enum & zero-DOM pure module check', () => {
  const requiredPolicies = [
    'EXACT',
    'FRACTION',
    'SURD',
    'SYMBOLIC',
    'DECIMAL_PLACES',
    'SIGNIFICANT_FIGURES',
    'QUESTION_DEFINED',
  ];
  for (const key of requiredPolicies) {
    assert.equal(PRECISION_POLICY[key], key, `Missing PRECISION_POLICY.${key}`);
  }
  assert.ok(Object.isFrozen(PRECISION_POLICY), 'PRECISION_POLICY should be frozen');

  for (const rel of ['../src/mathEngine.js', '../src/tutorEngine.js', '../src/tutorCues.js']) {
    const filePath = path.resolve(__dirname, rel);
    const src = fs.readFileSync(filePath, 'utf8');
    // Strip comments before checking for DOM/browser identifiers
    const codeOnly = src
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    for (const forbidden of ['window', 'document', 'HTMLElement', 'localStorage', 'navigator']) {
      assert.ok(!new RegExp(`\\b${forbidden}\\b`).test(codeOnly), `${rel}: forbidden DOM reference found: ${forbidden}`);
    }
  }
});

// MAT-002: Numeric formatters (fmtNum, fmtDecimal, fmtSigFig, fmtFraction)
defineTest('MAT-002', 'Numeric display formatters & -0 / IEEE-754 cleanup', () => {
  assert.equal(fmtNum(-0), '0');
  assert.equal(fmtNum(1e-15), '0');
  assert.equal(fmtNum(0.1 + 0.2), '0.3');
  assert.equal(fmtNum(10, 2), '10');
  assert.equal(fmtNum(1 / 3, { policy: PRECISION_POLICY.FRACTION }), '1/3');
  assert.equal(fmtNum(9.8, { policy: PRECISION_POLICY.SIGNIFICANT_FIGURES, sigFigs: 3 }), '9.80');
  assert.equal(fmtNum(5, { policy: PRECISION_POLICY.EXACT }), '5');

  assert.equal(fmtDecimal(-0, 2), '0.00');
  assert.equal(fmtDecimal(-1e-14, 2), '0.00');
  assert.equal(fmtDecimal(1.005, 2), '1.01');
  assert.equal(fmtDecimal(3.1, 2), '3.10');

  assert.equal(fmtSigFig(1234, 3), '1230');
  assert.equal(fmtSigFig(0.004567, 3), '0.00457');
  assert.equal(fmtSigFig(-9.8, 3), '-9.80');
  assert.equal(fmtSigFig(0, 3), '0');

  assert.equal(fmtFraction(0.125), '1/8');
  assert.equal(fmtFraction(-2 / 3), '-2/3');
  assert.equal(fmtFraction(1.5), '3/2');
  assert.equal(fmtFraction(-4), '-4');
  assert.equal(fmtFraction(Math.SQRT2), '1.4142');
});

// MAT-003: Equation formatters & degenerate a = 0 display
defineTest('MAT-003', 'Equation formatters (general line, slope-intercept, quadratic vertex)', () => {
  assert.equal(formatLinearGeneral(2, -1, 3), '2x − y + 3 = 0');
  assert.equal(formatLinearGeneral(1, -1, 0), 'x − y = 0');
  assert.equal(formatLinearGeneral(1, 0, -3), 'x − 3 = 0');
  assert.equal(formatLinearGeneral(0, 1, -5), 'y − 5 = 0');
  assert.equal(formatLinearGeneral(0, 0, 4), 'invalid');

  assert.equal(formatSlopeIntercept(1, 2), 'y = x + 2');
  assert.equal(formatSlopeIntercept(-1, -3), 'y = −x − 3');
  assert.equal(formatSlopeIntercept(0, 5), 'y = 5');
  assert.equal(formatSlopeIntercept(null, null, { x0: 3 }), 'x = 3');

  assert.equal(formatQuadraticVertex(2, 3, -2), 'y = 2(x − 3)² − 2');
  assert.equal(formatQuadraticVertex(-2, -3, 7), 'y = −2(x + 3)² + 7');
  assert.equal(formatQuadraticVertex(1, 0, 0), 'y = x²');
  assert.equal(formatQuadraticVertex(0, 2, 5), 'y = 5');
});

// MAT-004: solvePlans practical intersection & cheaper plan comparisons
defineTest('MAT-004', 'solvePlans default tariff plans & valid practical intersection', () => {
  const at5 = solvePlans(100, 400, 60, 5);
  assert.equal(at5.yA, 500);
  assert.equal(at5.yB, 700);
  assert.equal(at5.diff, -200);
  assert.equal(at5.cheaper, 'A');
  assert.equal(at5.domainValid, true);
  assert.equal(at5.intersection.x, 10);
  assert.equal(at5.intersection.y, 1000);
  assert.equal(at5.intersection.classification, 'valid_practical');

  const at10 = solvePlans(100, 400, 60, 10);
  assert.equal(at10.yA, 1000);
  assert.equal(at10.yB, 1000);
  assert.equal(at10.diff, 0);
  assert.equal(at10.cheaper, 'tie');

  const at15 = solvePlans(100, 400, 60, 15);
  assert.equal(at15.cheaper, 'B');
  assert.equal(at15.diff, 200);
});

// MAT-005: solvePlans negative practical domain & algebraic-only intersection
defineTest('MAT-005', 'solvePlans practical domain x >= 0 vs negative algebraic intersection', () => {
  const negUsage = solvePlans(100, 400, 60, -2);
  assert.equal(negUsage.domainValid, false);
  assert.equal(negUsage.yA, -200);
  assert.equal(negUsage.yB, 280);

  // 60x = 400 + 100x -> x = -10, y = -600 (negative algebraic only)
  const negIx = solvePlans(60, 400, 100, 5);
  assert.equal(negIx.domainValid, true);
  assert.equal(negIx.intersection.x, -10);
  assert.equal(negIx.intersection.y, -600);
  assert.equal(negIx.intersection.classification, 'negative_algebraic_only');
});

// MAT-006: solvePlans parallel & coincident tariffs
defineTest('MAT-006', 'solvePlans parallel and coincident lines', () => {
  const par = solvePlans(100, 400, 100, 3);
  assert.equal(par.cheaper, 'A');
  assert.equal(par.intersection.x, null);
  assert.equal(par.intersection.y, null);
  assert.equal(par.intersection.classification, 'parallel');

  const co = solvePlans(100, 0, 100, 3);
  assert.equal(co.cheaper, 'tie');
  assert.equal(co.intersection.x, null);
  assert.equal(co.intersection.y, null);
  assert.equal(co.intersection.classification, 'coincident');
});

// MAT-007: General-form lines from points, slope-intercept, and verticalLine
defineTest('MAT-007', 'lineGeneralFromPoints, verticalLine, coincident & horizontal guards', () => {
  const same = lineGeneralFromPoints({ x: 2, y: 3 }, { x: 2, y: 3 });
  assert.equal(same.valid, false);

  const vert = lineGeneralFromPoints({ x: 3, y: -2 }, { x: 3, y: 5 });
  assert.equal(vert.valid, true);
  assert.equal(vert.B, 0);
  assert.equal(vert.slope, null);
  assert.equal(vert.isVertical, true);
  assert.equal(vert.xIntercept, 3);

  const v2 = verticalLine(-4);
  assert.equal(v2.valid, true);
  assert.equal(v2.A, 1);
  assert.equal(v2.B, 0);
  assert.equal(v2.C, 4);
  assert.equal(v2.slope, null);

  const horiz = lineGeneralFromPoints({ x: -1, y: 4 }, { x: 5, y: 4 });
  assert.equal(horiz.valid, true);
  assert.equal(horiz.A, 0);
  assert.equal(horiz.slope, 0);
  assert.equal(horiz.isHorizontal, true);
  assert.equal(horiz.yIntercept, 4);

  const si = lineGeneralFromSlopeIntercept(0.5, 1);
  assert.equal(si.valid, true);
  approx(si.slope, 0.5);
  approx(si.yIntercept, 1);
});

// MAT-008: classifyGeneralLines unique intersection & perpendicularity (incl. vertical ⊥ horizontal)
defineTest('MAT-008', 'classifyGeneralLines unique intersection & perpendicularity (A1*A2+B1*B2===0)', () => {
  const L1 = lineGeneralFromSlopeIntercept(0.5, 1);
  const L2 = lineGeneralFromSlopeIntercept(-2, 4);
  const res = classifyGeneralLines(L1, L2);
  assert.equal(res.classification, 'unique');
  assert.equal(res.solutionCount, 1);
  assert.equal(res.perpendicular, true);
  // 0.5x + 1 = -2x + 4 => 2.5x = 3 => x = 1.2, y = 1.6
  approx(res.intersection.x, 1.2);
  approx(res.intersection.y, 1.6);

  // Horizontal y = -2 perpendicular to vertical x = 3
  const H = lineGeneralFromSlopeIntercept(0, -2);
  const V = verticalLine(3);
  const hv = classifyGeneralLines(H, V);
  assert.equal(hv.classification, 'unique');
  assert.equal(hv.solutionCount, 1);
  assert.equal(hv.perpendicular, true);
  approx(hv.intersection.x, 3);
  approx(hv.intersection.y, -2);

  // Misconception check: m1 = 0.5, m2 = -0.5 is NOT perpendicular
  const L3 = lineGeneralFromSlopeIntercept(-0.5, 1);
  const nonPerp = classifyGeneralLines(L1, L3);
  assert.equal(nonPerp.classification, 'unique');
  assert.equal(nonPerp.perpendicular, false);
});

// MAT-009: classifyGeneralLines parallel vs coincident (incl. vertical & scaled equations)
defineTest('MAT-009', 'classifyGeneralLines parallel vs coincident classification', () => {
  const co = classifyGeneralLines(
    { A: 2, B: 3, C: -6 },
    { A: 4, B: 6, C: -12 }
  );
  assert.equal(co.classification, 'coincident');
  assert.equal(co.solutionCount, 'infinite');
  assert.equal(co.intersection, null);
  assert.equal(co.perpendicular, false);

  const par = classifyGeneralLines(
    { A: 2, B: 3, C: -5 },
    { A: 4, B: 6, C: -12 }
  );
  assert.equal(par.classification, 'parallel');
  assert.equal(par.solutionCount, 0);
  assert.equal(par.intersection, null);

  const parVert = classifyGeneralLines(verticalLine(2), verticalLine(5));
  assert.equal(parVert.classification, 'parallel');
  assert.equal(parVert.solutionCount, 0);
});

// MAT-010: analyzeGarden practical domain vs boundary vs algebraic extension
defineTest('MAT-010', 'analyzeGarden domainStatus, dimensions, and completing-the-square', () => {
  const opt = analyzeGarden(24, 6);
  assert.equal(opt.width, 6);
  assert.equal(opt.length, 12);
  assert.equal(opt.area, 72);
  assert.equal(opt.domainStatus, 'valid');
  assert.deepEqual(opt.vertex, { x: 6, y: 72 });
  assert.deepEqual(opt.completedSquare, { a: -2, h: 6, k: 72 });

  const b0 = analyzeGarden(24, 0);
  assert.equal(b0.domainStatus, 'boundary_zero');
  assert.equal(b0.area, 0);

  const b12 = analyzeGarden(24, 12);
  assert.equal(b12.domainStatus, 'boundary_zero');
  assert.equal(b12.area, 0);

  const neg = analyzeGarden(24, -1);
  assert.equal(neg.domainStatus, 'out_of_domain');
  assert.equal(neg.area, -26);

  const over = analyzeGarden(24, 13);
  assert.equal(over.domainStatus, 'out_of_domain');
  assert.equal(over.area, -26);
});

// MAT-011: analyzeParabola & degenerate a = 0 guard (V1 Bug #3)
defineTest('MAT-011', 'analyzeParabola standard & degenerate a = 0 linear guard', () => {
  const p = analyzeParabola(-2, 2, 3);
  assert.equal(p.isQuadratic, true);
  assert.deepEqual(p.vertex, { x: 2, y: 3 });
  assert.equal(p.axisX, 2);
  assert.equal(p.opens, 'down');

  const up = analyzeParabola(0.5, -1, -4);
  assert.equal(up.isQuadratic, true);
  assert.equal(up.opens, 'up');

  const deg0 = analyzeParabola(0, 2, 3);
  assert.deepEqual(
    {
      isQuadratic: deg0.isQuadratic,
      kind: deg0.kind,
      yConst: deg0.yConst,
      vertex: deg0.vertex,
      axisX: deg0.axisX,
    },
    {
      isQuadratic: false,
      kind: 'linear_degenerate',
      yConst: 3,
      vertex: null,
      axisX: null,
    }
  );

  const degTiny = analyzeParabola(1e-12, 2, -5);
  assert.equal(degTiny.isQuadratic, false);
  assert.equal(degTiny.kind, 'linear_degenerate');
  assert.equal(degTiny.yConst, -5);
  assert.equal(degTiny.vertex, null);
  assert.equal(degTiny.axisX, null);
});

// MAT-012: solveQuadraticHorizontal discriminant & sorted roots
defineTest('MAT-012', 'solveQuadraticHorizontal discriminant cases (two, tangent, none) & precision', () => {
  const two = solveQuadraticHorizontal(1, -4, 3, 0);
  assert.equal(two.discriminant, 4);
  assert.equal(two.classification, 'two');
  assert.deepEqual(two.roots, [1, 3]);

  const tan = solveQuadraticHorizontal(1, -4, 3, -1);
  assert.equal(tan.discriminant, 0);
  assert.equal(tan.classification, 'tangent');
  assert.deepEqual(tan.roots, [2]);

  const none = solveQuadraticHorizontal(1, -4, 3, -2);
  assert.equal(none.discriminant, -4);
  assert.equal(none.classification, 'none');
  assert.deepEqual(none.roots, []);

  // Negative leading coefficient (garden A = -2x^2 + 24x, L = 64 -> x = 4, 8)
  const gardenCut = solveQuadraticHorizontal(-2, 24, 0, 64);
  assert.equal(gardenCut.classification, 'two');
  assert.deepEqual(gardenCut.roots, [4, 8]);

  // Near-tangent must NOT prematurely snap to tangent
  const nearTan = solveQuadraticHorizontal(1, -4, 3, -1 + 1e-5);
  assert.equal(nearTan.classification, 'two');
  assert.equal(nearTan.roots.length, 2);
});

// MAT-013: evalFunctionFamily supporting quad, abs, cubic, and asymmetric piecewise
defineTest('MAT-013', 'evalFunctionFamily quad, abs, cubic, and continuous asymmetric family', () => {
  assert.equal(evalFunctionFamily('quad', -3), 9);
  assert.equal(evalFunctionFamily('abs', -3), 3);
  assert.equal(evalFunctionFamily('cubic', -2), -2);
  assert.equal(evalFunctionFamily('cubic', 2), 2);

  for (const x of [-10, -3, -1, -0.25, 0, 0.25, 1, 4, 9]) {
    const val = evalFunctionFamily('asym', x);
    assert.ok(Number.isFinite(val), `asym(${x}) must be finite`);
  }
  // Exact values & continuity at sharp corner x = 0
  assert.equal(evalFunctionFamily('asym', -3), 0);
  assert.equal(evalFunctionFamily('asym', 0), 1.5);
  assert.equal(evalFunctionFamily('asym', 1), 3);
  assert.equal(evalFunctionFamily('asym', 4), 4.5);
  approx(evalFunctionFamily('asym', -1e-14), evalFunctionFamily('asym', 0), 1e-9, 'left continuity at 0');
  approx(evalFunctionFamily('asym', 1e-14), evalFunctionFamily('asym', 0), 1e-6, 'right continuity at 0');

  // Strict asymmetry: f(-x) != f(x) and f(-x) != -f(x)
  for (const x of [1, 2, 4]) {
    const fx = evalFunctionFamily('asym', x);
    const fnx = evalFunctionFamily('asym', -x);
    assert.ok(Math.abs(fnx - fx) > 1e-3, `asym must not be even at x=${x}`);
    assert.ok(Math.abs(fnx + fx) > 1e-3, `asym must not be odd at x=${x}`);
  }
});

// MAT-014: transformPoint P(x0, y0) -> P'(h + x0/b, a*y0 + k) & b = 0 guard (V1 Bug #6)
defineTest('MAT-014', 'transformPoint mapping P->P\', reflections, and b=0 guard', () => {
  const mapped = transformPoint(4, 3, { a: -2, b: 2, h: 1, k: 5 });
  assert.equal(mapped.valid, true);
  assert.equal(mapped.x, 3);
  assert.equal(mapped.y, -1);
  assert.equal(mapped.reflectX, true);
  assert.equal(mapped.reflectY, false);
  assert.equal(mapped.horizFactor, 0.5);

  // Verify mapped point lies on transformed asymmetric curve y = a*f(b*(x-h)) + k
  const x0 = 4;
  const y0 = evalFunctionFamily('asym', x0);
  const pPrime = transformPoint(x0, y0, { a: 1.5, b: -0.5, h: 2, k: -1 });
  assert.equal(pPrime.valid, true);
  assert.equal(pPrime.reflectX, false);
  assert.equal(pPrime.reflectY, true);
  assert.equal(pPrime.horizFactor, 2);
  approx(evalTransformedFamily('asym', pPrime.x, { a: 1.5, b: -0.5, h: 2, k: -1 }), pPrime.y);

  const zeroB = transformPoint(4, 3, { a: 2, b: 0, h: 1, k: 5 });
  assert.equal(zeroB.valid, false);
  assert.equal(zeroB.reason, 'zero_horizontal_scale');
});

// MAT-015: seqOrderTransforms transformation sequence non-commutativity
defineTest('MAT-015', 'seqOrderTransforms card-ordering puzzle non-commutativity', () => {
  const good1 = seqOrderTransforms(['r2', 'str2', 'up3']);
  assert.deepEqual({ a: good1.a, h: good1.h, k: good1.k }, { a: 2, h: 2, k: 3 });
  assert.equal(good1.matchesTarget223, true);

  const good2 = seqOrderTransforms(['str2', 'r2', 'up3']);
  assert.deepEqual({ a: good2.a, h: good2.h, k: good2.k }, { a: 2, h: 2, k: 3 });
  assert.equal(good2.matchesTarget223, true);

  const wrong = seqOrderTransforms(['r2', 'up3', 'str2']);
  assert.deepEqual({ a: wrong.a, h: wrong.h, k: wrong.k }, { a: 2, h: 2, k: 6 });
  assert.equal(wrong.matchesTarget223, false);
});

// MAT-016: validateLogPoint valid log-log and semi-log conversions
defineTest('MAT-016', 'validateLogPoint valid loglog & semilog points (bases 10 and 2)', () => {
  const p1 = validateLogPoint(9, 162, 10, 'loglog');
  assert.equal(p1.valid, true);
  approx(p1.u, Math.log10(9), 1e-12);
  approx(p1.v, Math.log10(162), 1e-12);

  // Check slope of log(2x^2) between x=1 and x=9 equals 2
  const p0 = validateLogPoint(1, 2, 10, 'loglog');
  const slope = (p1.v - p0.v) / (p1.u - p0.u);
  approx(slope, 2, 1e-12);

  // Base 2 exact values
  const b2 = validateLogPoint(8, 2048, 2, 'loglog');
  assert.equal(b2.valid, true);
  assert.equal(b2.u, 3);
  assert.equal(b2.v, 11);

  // Semi-log permits x <= 0 as long as y > 0
  const semi = validateLogPoint(-2, 100, 10, 'semilog');
  assert.equal(semi.valid, true);
  assert.equal(semi.u, -2);
  assert.equal(semi.v, 2);
});

// MAT-017: validateLogPoint domain rejections (never coerce invalid log to 0)
defineTest('MAT-017', 'validateLogPoint domain guards (base<=0, base=1, y<=0, x<=0)', () => {
  const badCases = [
    validateLogPoint(2, 4, 0, 'loglog'),
    validateLogPoint(2, 4, -2, 'semilog'),
    validateLogPoint(2, 4, 1, 'loglog'),
    validateLogPoint(2, 0, 10, 'semilog'),
    validateLogPoint(2, -5, 10, 'loglog'),
    validateLogPoint(0, 4, 10, 'loglog'),
    validateLogPoint(-3, 4, 10, 'loglog'),
  ];
  for (const res of badCases) {
    assert.equal(res.valid, false, `Expected invalid for reason ${res.reason}`);
    assert.equal(res.u, null, 'Must never coerce invalid u to 0');
    assert.equal(res.v, null, 'Must never coerce invalid v to 0');
    assert.ok(typeof res.reason === 'string' && res.reason.length > 0);
  }
});

// MAT-018: evaluateLocus('bisector', ...) free dragging & coincident guard (V1 Bug #2)
defineTest('MAT-018', 'evaluateLocus bisector free point exploration & coincident A=B guard', () => {
  const A = { x: 0, y: 0 };
  const B = { x: 6, y: 0 };

  const on = evaluateLocus('bisector', { x: 3, y: 4 }, { A, B });
  assert.equal(on.valid, true);
  assert.equal(on.wholePlane, false);
  approx(on.PA, 5);
  approx(on.PB, 5);
  approx(on.diff, 0);
  assert.equal(on.onLocus, true);
  assert.equal(on.line.A, 1);
  assert.equal(on.line.B, 0);
  assert.equal(on.line.C, -3);

  // Off-locus point proves P is NOT locked onto x = 3
  const off = evaluateLocus('bisector', { x: 1, y: 4 }, { A, B });
  assert.equal(off.valid, true);
  approx(off.PA, Math.hypot(1, 4));
  approx(off.PB, Math.hypot(5, 4));
  assert.ok(off.diff > 2);
  assert.equal(off.onLocus, false);

  // Diagonal bisector check: A=(0,0), B=(4,4) -> x + y - 4 = 0
  const diag = evaluateLocus('bisector', { x: 1, y: 3 }, { A: { x: 0, y: 0 }, B: { x: 4, y: 4 } });
  assert.equal(diag.valid, true);
  assert.equal(diag.onLocus, true);
  approx(diag.line.A * 1 + diag.line.B * 3 + diag.line.C, 0);

  // Coincident A = B guard
  const coin = evaluateLocus('bisector', { x: 2, y: 5 }, { A: { x: 2, y: 2 }, B: { x: 2, y: 2 } });
  assert.equal(coin.valid, false);
  assert.equal(coin.wholePlane, true);
  assert.equal(coin.reason, 'coincident_fixed_points');
});

// MAT-019: evaluateLocus('circle') & evaluateLocus('angle') BOTH perpendicular bisectors (V1 Bug #2)
defineTest('MAT-019', 'evaluateLocus circle & BOTH perpendicular angle bisectors', () => {
  const cOn = evaluateLocus('circle', { x: 0, y: 3 }, { A: { x: 0, y: 0 }, r: 3 });
  assert.equal(cOn.valid, true);
  assert.equal(cOn.onLocus, true);
  approx(cOn.PA, 3);
  approx(cOn.diff, 0);

  const cOff = evaluateLocus('circle', { x: 4, y: 3 }, { A: { x: 0, y: 0 }, r: 3 });
  assert.equal(cOff.onLocus, false);
  approx(cOff.PA, 5);
  approx(cOff.diff, 2);

  const cBad = evaluateLocus('circle', { x: 0, y: 0 }, { A: { x: 0, y: 0 }, r: 0 });
  assert.equal(cBad.valid, false);

  const ang1 = evaluateLocus('angle', { x: 3, y: 3 });
  assert.equal(ang1.valid, true);
  assert.equal(ang1.lines.length, 2, 'Must return BOTH angle bisectors');
  assert.equal(ang1.lines[0].A, 1);
  assert.equal(ang1.lines[0].B, -1);
  assert.equal(ang1.lines[0].C, 0);
  assert.equal(ang1.lines[0].label, 'y = x');
  approx(Math.hypot(ang1.lines[0].dir.x, ang1.lines[0].dir.y), 1, 1e-9);
  assert.equal(ang1.lines[1].A, 1);
  assert.equal(ang1.lines[1].B, 1);
  assert.equal(ang1.lines[1].C, 0);
  assert.equal(ang1.lines[1].label, 'y = -x');
  approx(Math.hypot(ang1.lines[1].dir.x, ang1.lines[1].dir.y), 1, 1e-9);
  const perpCheck = classifyGeneralLines(ang1.lines[0], ang1.lines[1]);
  assert.equal(perpCheck.perpendicular, true);
  assert.equal(ang1.onLocus, true);

  // Point on second bisector y = -x MUST also satisfy |x| = |y|
  const ang2 = evaluateLocus('angle', { x: -3, y: 3 });
  assert.equal(ang2.d1, 3);
  assert.equal(ang2.d2, 3);
  assert.equal(ang2.diff, 0);
  assert.equal(ang2.onLocus, true);

  const angOff = evaluateLocus('angle', { x: 1, y: 4 });
  assert.equal(angOff.diff, 3);
  assert.equal(angOff.onLocus, false);

  // Generalized intersecting lines (3x - 4y = 0 and 4x + 3y = 0) -> bisectors 7x - y = 0 and x + 7y = 0
  const genAng1 = evaluateLocus('angle', { x: 7, y: -1 }, {
    L1: { A: 3, B: -4, C: 0 },
    L2: { A: 4, B: 3, C: 0 },
    tol: 1e-9,
  });
  assert.equal(genAng1.lines.length, 2);
  assert.equal(classifyGeneralLines(genAng1.lines[0], genAng1.lines[1]).perpendicular, true);
  assert.equal(genAng1.onLocus, true);
  approx(genAng1.d1, 5);
  approx(genAng1.d2, 5);

  const genAng2 = evaluateLocus('angle', { x: 1, y: 7 }, {
    L1: { A: 3, B: -4, C: 0 },
    L2: { A: 4, B: 3, C: 0 },
    tol: 1e-9,
  });
  assert.equal(genAng2.onLocus, true);
  approx(genAng2.d1, 5);
  approx(genAng2.d2, 5);
});

// MAT-020: analyzeGeneralCircle leading coefficient k != 1 & k = 0 guard
defineTest('MAT-020', 'analyzeGeneralCircle divides leading coeff k & guards k = 0', () => {
  // 2x^2 + 2y^2 - 8x + 12y - 10 = 0 => (x - 2)^2 + (y + 3)^2 = 18
  const c = analyzeGeneralCircle(-8, 12, -10, 2);
  assert.equal(c.valid, true);
  assert.equal(c.d, -4);
  assert.equal(c.e, 6);
  assert.equal(c.f, -5);
  assert.deepEqual(c.center, { x: 2, y: -3 });
  assert.equal(c.q, 18);
  assert.equal(c.status, 'real_circle');
  approx(c.r, Math.sqrt(18));

  const badK = analyzeGeneralCircle(-8, 12, -10, 0);
  assert.equal(badK.valid, false);
  assert.equal(badK.reason, 'zero_leading_coefficient');
});

// MAT-021: analyzeGeneralCircle 3-state r^2 > 0 vs r^2 = 0 vs r^2 < 0 (V1 Bug #4)
defineTest('MAT-021', 'analyzeGeneralCircle separates real_circle, point_circle (r^2=0), no_real_locus (r^2<0)', () => {
  // (x - 3)^2 + (y - 4)^2 = 25 - F => x^2 + y^2 - 6x - 8y + F = 0
  const realC = analyzeGeneralCircle(-6, -8, 0, 1);
  assert.equal(realC.status, 'real_circle');
  assert.equal(realC.q, 25);
  assert.equal(realC.r, 5);
  assert.deepEqual(realC.center, { x: 3, y: 4 });

  const pointC = analyzeGeneralCircle(-6, -8, 25, 1);
  assert.equal(pointC.status, 'point_circle');
  assert.equal(pointC.q, 0);
  assert.equal(pointC.r, 0);
  assert.deepEqual(pointC.center, { x: 3, y: 4 });

  const emptyC = analyzeGeneralCircle(-6, -8, 30, 1);
  assert.equal(emptyC.status, 'no_real_locus');
  assert.equal(emptyC.q, -5);
  assert.equal(emptyC.r, null);
});

// MAT-022: intersectCircleGeneralLine secant, tangent, exterior & d vs discriminant agreement
defineTest('MAT-022', 'intersectCircleGeneralLine secant, tangent, exterior & d/discriminant agreement', () => {
  const circle = { h: 0, k: 0, r: 5 };

  // Secant: y = x + 1 -> x - y + 1 = 0 -> (-4, -3) and (3, 4)
  const sec = intersectCircleGeneralLine(circle, lineGeneralFromSlopeIntercept(1, 1));
  assert.equal(sec.relation, 'secant');
  assert.equal(sec.distanceAgreement, true);
  assert.ok(sec.d < 5 && sec.discriminant > 0);
  assert.equal(sec.points.length, 2);
  approx(sec.points[0].x, -4);
  approx(sec.points[0].y, -3);
  approx(sec.points[1].x, 3);
  approx(sec.points[1].y, 4);

  // Tangent: y = x + sqrt(50)
  const tan = intersectCircleGeneralLine(circle, lineGeneralFromSlopeIntercept(1, Math.sqrt(50)));
  assert.equal(tan.relation, 'tangent');
  assert.equal(tan.distanceAgreement, true);
  approx(tan.d, 5);
  assert.equal(tan.discriminant, 0);
  assert.equal(tan.points.length, 1);
  approx(tan.points[0].x, -5 / Math.SQRT2);
  approx(tan.points[0].y, 5 / Math.SQRT2);

  // Exterior: y = x + 8
  const ext = intersectCircleGeneralLine(circle, lineGeneralFromSlopeIntercept(1, 8));
  assert.equal(ext.relation, 'exterior');
  assert.equal(ext.distanceAgreement, true);
  assert.ok(ext.d > 5 && ext.discriminant < 0);
  assert.equal(ext.points.length, 0);
});

// MAT-023: intersectCircleGeneralLine vertical (B=0) & horizontal (A=0) tangents/secants
defineTest('MAT-023', 'intersectCircleGeneralLine vertical (B=0) and horizontal (A=0) lines', () => {
  const circle = { h: 0, k: 0, r: 5 };

  const vTan = intersectCircleGeneralLine(circle, verticalLine(5));
  assert.equal(vTan.relation, 'tangent');
  assert.equal(vTan.distanceAgreement, true);
  assert.equal(vTan.points.length, 1);
  approx(vTan.points[0].x, 5);
  approx(vTan.points[0].y, 0);

  const vSec = intersectCircleGeneralLine(circle, verticalLine(3));
  assert.equal(vSec.relation, 'secant');
  assert.equal(vSec.distanceAgreement, true);
  assert.equal(vSec.points.length, 2);
  approx(vSec.points[0].x, 3);
  approx(vSec.points[0].y, -4);
  approx(vSec.points[1].x, 3);
  approx(vSec.points[1].y, 4);

  const hTan = intersectCircleGeneralLine(circle, lineGeneralFromSlopeIntercept(0, -5));
  assert.equal(hTan.relation, 'tangent');
  assert.equal(hTan.distanceAgreement, true);
  assert.equal(hTan.points.length, 1);
  approx(hTan.points[0].x, 0);
  approx(hTan.points[0].y, -5);

  const hExt = intersectCircleGeneralLine(circle, lineGeneralFromSlopeIntercept(0, 6));
  assert.equal(hExt.relation, 'exterior');
  assert.equal(hExt.distanceAgreement, true);
  assert.equal(hExt.points.length, 0);

  // Off-center circle (x - 3)^2 + (y - 4)^2 = 25 with vertical tangent x = 8 & horizontal tangent y = -1
  const offC = { h: 3, k: 4, r: 5 };
  const ovTan = intersectCircleGeneralLine(offC, verticalLine(8));
  assert.equal(ovTan.relation, 'tangent');
  assert.equal(ovTan.distanceAgreement, true);
  approx(ovTan.points[0].x, 8);
  approx(ovTan.points[0].y, 4);

  const ohTan = intersectCircleGeneralLine(offC, lineGeneralFromSlopeIntercept(0, -1));
  assert.equal(ohTan.relation, 'tangent');
  assert.equal(ohTan.distanceAgreement, true);
  approx(ohTan.points[0].x, 3);
  approx(ohTan.points[0].y, -1);
});

// MAT-024: analyzeTriangleCentres 6-8-10 right triangle exact O, I, G, H, R, r
defineTest('MAT-024', 'analyzeTriangleCentres exact O, I, G, H, R, r on 6-8-10 right triangle', () => {
  const res = analyzeTriangleCentres({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 8 });
  assert.equal(res.valid, true);
  assert.equal(res.triangleType, 'right');
  approx(res.O.x, 3);
  approx(res.O.y, 4);
  approx(res.R, 5);
  approx(res.H.x, 0);
  approx(res.H.y, 0);
  approx(res.G.x, 2);
  approx(res.G.y, 8 / 3);
  approx(res.I.x, 2);
  approx(res.I.y, 2);
  approx(res.r, 2);
  assert.deepEqual(res.outside, { O: false, H: false, I: false, G: false });
  assert.equal(res.onBoundary.O, true);
  assert.equal(res.onBoundary.H, true);
});

// MAT-025: analyzeTriangleCentres obtuse triangle pushes BOTH O & H outside (V1 Bug #5)
defineTest('MAT-025', 'analyzeTriangleCentres obtuse triangle marks BOTH O and H outside, I and G inside', () => {
  const obtuseCases = [
    [{ x: 0, y: 0 }, { x: 6, y: 0 }, { x: -2, y: 2 }],
    [{ x: 0, y: 0 }, { x: 8, y: 0 }, { x: 1, y: 2 }],
    [{ x: -3, y: 0 }, { x: 3, y: 0 }, { x: 0.2, y: 1.5 }],
  ];
  for (const [A, B, C] of obtuseCases) {
    const res = analyzeTriangleCentres(A, B, C);
    assert.equal(res.valid, true);
    assert.equal(res.triangleType, 'obtuse');
    assert.equal(res.outside.O, true, 'Circumcentre O MUST be outside obtuse triangle');
    assert.equal(res.outside.H, true, 'Orthocentre H MUST be outside obtuse triangle');
    assert.equal(res.outside.I, false, 'Incentre I MUST stay inside');
    assert.equal(res.outside.G, false, 'Centroid G MUST stay inside');
  }
});

// MAT-026: analyzeTriangleCentres Euler line OG:GH = 1:2 & equilateral collapse (V1 Bug #5)
defineTest('MAT-026', 'analyzeTriangleCentres Euler line (H=3G-2O, 1:2) vs equilateral collapse', () => {
  const scalene = analyzeTriangleCentres({ x: 0, y: 0 }, { x: 7, y: 0 }, { x: 2, y: 5 });
  assert.equal(scalene.valid, true);
  assert.equal(scalene.isEquilateral, false);
  assert.equal(scalene.eulerLineValid, true);
  assert.equal(scalene.ogToGhRatio, '1:2');
  approx(scalene.H.x, 3 * scalene.G.x - 2 * scalene.O.x, 1e-12);
  approx(scalene.H.y, 3 * scalene.G.y - 2 * scalene.O.y, 1e-12);
  const og = Math.hypot(scalene.G.x - scalene.O.x, scalene.G.y - scalene.O.y);
  const gh = Math.hypot(scalene.H.x - scalene.G.x, scalene.H.y - scalene.G.y);
  approx(og / gh, 0.5, 1e-12, 'OG / GH ratio must equal 0.5');

  const eq = analyzeTriangleCentres({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 3 * Math.sqrt(3) });
  assert.equal(eq.valid, true);
  assert.equal(eq.triangleType, 'acute');
  assert.equal(eq.isEquilateral, true);
  assert.equal(eq.eulerLineValid, false);
  assert.equal(eq.ogToGhRatio, null);
  approx(eq.O.x, eq.H.x, 1e-9);
  approx(eq.O.y, eq.H.y, 1e-9);
  approx(eq.O.x, eq.I.x, 1e-9);
  approx(eq.O.y, eq.G.y, 1e-9);
});

// MAT-027: analyzeTriangleCentres collinear & near-collinear detection
defineTest('MAT-027', 'analyzeTriangleCentres collinear & near-collinear flags', () => {
  const col = analyzeTriangleCentres({ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 5, y: 5 });
  assert.equal(col.valid, false);
  assert.equal(col.reason, 'collinear');

  const near = analyzeTriangleCentres({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 5, y: 0.05 });
  assert.equal(near.valid, true);
  assert.equal(near.nearCollinear, true);
  assert.ok(near.angles.minAngleDeg < 2 || near.angles.maxAngleDeg > 176);
});

// MAT-028: Full internal precision invariant (no premature rounding)
defineTest('MAT-028', 'Full internal IEEE-754 precision preserved across circle & quadratic solvers', () => {
  const circle = { h: 1.234567, k: -0.987654, r: 5.5 };
  const line = lineGeneralFromSlopeIntercept(0.75, 1.111111);
  const res = intersectCircleGeneralLine(circle, line);
  assert.equal(res.relation, 'secant');
  for (const pt of res.points) {
    const circleErr = Math.abs(Math.hypot(pt.x - circle.h, pt.y - circle.k) - circle.r);
    const lineErr = Math.abs(line.A * pt.x + line.B * pt.y + line.C) / Math.hypot(line.A, line.B);
    assert.ok(circleErr < 1e-12, `Premature rounding detected in circle residual: ${circleErr}`);
    assert.ok(lineErr < 1e-12, `Premature rounding detected in line residual: ${lineErr}`);
  }
});

// MAT-029: checkAspectEqual equal-aspect geometric plot guard (MAT-029)
defineTest('MAT-029', 'checkAspectEqual equal-aspect sx === sy enforcement', () => {
  assert.equal(checkAspectEqual(50, 50), true);
  assert.equal(checkAspectEqual(42.5, 42.5 + 1e-8), true);
  assert.equal(checkAspectEqual(50, 62), false);
  assert.equal(checkAspectEqual(0, 0), false);
  assert.equal(checkAspectEqual(-50, -50), false);
  assert.equal(checkAspectEqual(NaN, 50), false);
});

// MAT-030: Cross-module SSOT consistency with QUIZ_BANK in mathmapBridge.js
defineTest('MAT-030', 'SSOT engine answers pure-geometry QUIZ_BANK items consistently without hardcoding', () => {
  assert.equal(QUIZ_BANK.length, 20);
  const q1 = classifyGeneralLines({ A: 2, B: -1, C: 3 }, { A: 1, B: 2, C: -4 });
  assert.equal(q1.perpendicular, true);
  assert.equal(classifyGeneralLines({ A: 2, B: -1, C: 3 }, { A: 2, B: 1, C: -1 }).perpendicular, false);
  assert.equal(classifyGeneralLines({ A: 2, B: 3, C: -6 }, { A: 4, B: 6, C: -12 }).classification, 'coincident');
  assert.equal(classifyGeneralLines({ A: 1, B: 3, C: -6 }, { A: 4, B: 6, C: -12 }).classification, 'unique');
  const q7 = analyzeGeneralCircle(-8, 12, -10, 2);
  assert.deepEqual(q7.center, { x: 2, y: -3 });
  const q11 = evaluateLocus('circle', { x: 6, y: 8 }, { A: { x: 5, y: 7 }, r: Math.SQRT2, tol: 1e-9 });
  assert.equal(q11.onLocus, true);
  assert.ok(QUIZ_BANK.some((q) => q.id === 'q25_thales_excl'), 'Expected V5.0 Thales excluded-endpoint quiz item');
});

// MAT-031: formatGeneralCircle formatting & leading coefficient preservation
defineTest('MAT-031', 'formatGeneralCircle formats k=1 and k=2 equations cleanly without double signs', () => {
  assert.equal(formatGeneralCircle(1, -6, -8, 0), 'x² + y² − 6x − 8y = 0');
  assert.equal(formatGeneralCircle(2, -8, 12, -10), '2x² + 2y² − 8x + 12y − 10 = 0');
  assert.equal(formatGeneralCircle(1, 0, -4, 4), 'x² + y² − 4y + 4 = 0');
});

// MAT-032: perpendicularThroughPoint oblique, horizontal, vertical & invalid guards
defineTest('MAT-032', 'perpendicularThroughPoint handles oblique, horizontal, vertical lines cleanly', () => {
  const ob = perpendicularThroughPoint({ A: 2, B: -1, C: 3, valid: true }, { x: 1, y: 5 });
  assert.equal(ob.valid, true);
  assert.equal(classifyGeneralLines({ A: 2, B: -1, C: 3 }, ob).perpendicular, true);
  approx(ob.A * 1 + ob.B * 5 + ob.C, 0);

  const hv = perpendicularThroughPoint({ A: 0, B: 1, C: -2, valid: true }, { x: 3, y: 4 });
  assert.equal(hv.isVertical, true);
  approx(hv.xIntercept, 3);

  const vv = perpendicularThroughPoint({ A: 1, B: 0, C: -3, valid: true }, { x: 3, y: 4 });
  assert.equal(vv.isHorizontal, true);
  approx(vv.yIntercept, 4);

  const inv = perpendicularThroughPoint({ A: 0, B: 0, C: 1 }, { x: 0, y: 0 });
  assert.equal(inv.valid, false);
});

// MAT-033: evaluateLocus('parallel', ...) pair of parallel lines & non-positive distance guard
defineTest('MAT-033', 'evaluateLocus parallel produces pair of equidistant parallel lines and rejects d<=0', () => {
  const bad = evaluateLocus('parallel', { x: 2, y: 4 }, { L: { A: 0, B: 1, C: -2 }, d: 0 });
  assert.equal(bad.valid, false);
  assert.equal(bad.reason, 'nonpositive_distance');

  const onUpper = evaluateLocus('parallel', { x: 1, y: 4 }, { L: { A: 0, B: 1, C: -2 }, d: 2, tol: 0.1 });
  assert.equal(onUpper.valid, true);
  assert.equal(onUpper.lines.length, 2);
  assert.equal(onUpper.onLocus, true);
  approx(onUpper.dist, 2);

  const labels = onUpper.lines.map((l) => l.label).sort();
  assert.deepEqual(labels, ['y = 0', 'y = 4']);

  const onLower = evaluateLocus('parallel', { x: 5, y: 0 }, { L: { A: 0, B: 1, C: -2 }, d: 2, tol: 0.1 });
  assert.equal(onLower.onLocus, true);
});

// MAT-034: analyzeLogDataset power vs exponential & x=0 guard on log-log
defineTest('MAT-034', 'analyzeLogDataset verifies semi-log vs log-log linearization and x=0 domain guard', () => {
  const expSemi = analyzeLogDataset('exp', 10, 'lin', 'log');
  assert.equal(expSemi.isLinearized, true);
  assert.equal(expSemi.validPoints.length, 4);
  assert.equal(expSemi.invalidPoints.length, 0);
  approx(expSemi.expectedSlope, Math.log10(2), 1e-12);
  approx(expSemi.expectedIntercept, Math.log10(3), 1e-12);

  const expLogLog = analyzeLogDataset('exp', 10, 'log', 'log');
  assert.equal(expLogLog.isLinearized, false);
  assert.equal(expLogLog.validPoints.length, 3);
  assert.equal(expLogLog.invalidPoints.length, 1);
  assert.equal(expLogLog.invalidPoints[0].x, 0);
  assert.equal(expLogLog.invalidPoints[0].reason, 'nonpositive_x');

  const powBase2 = analyzeLogDataset('power', 2, 'log', 'log');
  assert.equal(powBase2.isLinearized, true);
  approx(powBase2.expectedSlope, 2, 1e-12);
  approx(powBase2.expectedIntercept, 1, 1e-12);
});

// MAT-035: SSOT verification for new HKDSE Quiz questions q12-q15
defineTest('MAT-035', 'SSOT engine verifies HKDSE quiz items q12-q15 without hardcoding', () => {
  // Q12: 60x = 200 + 100x => x = -5 < 0 (negative algebraic only)
  const q12 = solvePlans(60, 200, 100, 5);
  assert.equal(q12.intersection.classification, 'negative_algebraic_only');
  approx(q12.intersection.x, -5);

  // Q13: y = 3 * 2^x on log10 y vs x
  const q13 = analyzeLogDataset('exp', 10, 'lin', 'log');
  assert.equal(q13.isLinearized, true);
  approx(q13.expectedSlope, Math.log10(2));
  approx(q13.expectedIntercept, Math.log10(3));

  // Q14: distance 2 from y = 2
  const q14 = evaluateLocus('parallel', { x: 0, y: 0 }, { L: { A: 0, B: 1, C: -2 }, d: 2, tol: 1e-9 });
  assert.equal(q14.onLocus, true);
  assert.equal(q14.lines.length, 2);

  // Q15: x^2 + y^2 = 25 tangent to x = 5 at (5, 0)
  const q15 = intersectCircleGeneralLine({ h: 0, k: 0, r: 5 }, verticalLine(5));
  assert.equal(q15.relation, 'tangent');
  assert.equal(q15.points.length, 1);
  approx(q15.points[0].x, 5);
  approx(q15.points[0].y, 0);
});

// MAT-036: footOfPerpendicular oblique, horizontal, obtuse extension & degenerate guards
defineTest('MAT-036', 'footOfPerpendicular computes exact perpendicular feet and onSegment flags', () => {
  const f1 = footOfPerpendicular({ x: 3, y: 4 }, { x: 0, y: 0 }, { x: 6, y: 0 });
  assert.equal(f1.valid, true);
  approx(f1.x, 3);
  approx(f1.y, 0);
  approx(f1.dist, 4);
  assert.equal(f1.onSegment, true);

  // Oblique segment AB from (0,0) to (4,4): foot of (4,0) is (2,2)
  const f2 = footOfPerpendicular({ x: 4, y: 0 }, { x: 0, y: 0 }, { x: 4, y: 4 });
  assert.equal(f2.valid, true);
  approx(f2.x, 2);
  approx(f2.y, 2);
  assert.equal(f2.onSegment, true);

  // Obtuse extension: C(-2.5, 5) onto AB (0,0)->(6,0) drops outside segment at x = -2.5
  const fOut = footOfPerpendicular({ x: -2.5, y: 5 }, { x: 0, y: 0 }, { x: 6, y: 0 });
  assert.equal(fOut.valid, true);
  approx(fOut.x, -2.5);
  approx(fOut.y, 0);
  assert.equal(fOut.onSegment, false);

  const fDeg = footOfPerpendicular({ x: 1, y: 1 }, { x: 2, y: 3 }, { x: 2, y: 3 });
  assert.equal(fDeg.valid, false);
  assert.equal(fDeg.reason, 'degenerate_segment');
});

// MAT-037: Triangle four centres verified with footOfPerpendicular (I equal dist r, H altitudes perpendicular)
defineTest('MAT-037', 'Triangle centres match footOfPerpendicular distances (I) and orthogonality (H)', () => {
  const A = { x: 0, y: 0 }, B = { x: 6, y: 0 }, C = { x: -2.5, y: 5 };
  const t = analyzeTriangleCentres(A, B, C);
  assert.equal(t.valid, true);
  assert.equal(t.triangleType, 'obtuse');

  for (const [P, Q] of [[A, B], [B, C], [C, A]]) {
    const fi = footOfPerpendicular(t.I, P, Q);
    assert.equal(fi.valid, true);
    approx(fi.dist, t.r, 1e-8, 'Incentre distance to side equals r');
    assert.equal(fi.onSegment, true);
  }

  const fA = footOfPerpendicular(A, B, C);
  const fB = footOfPerpendicular(B, A, C);
  const dotHA = (t.H.x - fA.x) * (C.x - B.x) + (t.H.y - fA.y) * (C.y - B.y);
  const dotHB = (t.H.x - fB.x) * (C.x - A.x) + (t.H.y - fB.y) * (C.y - A.y);
  approx(dotHA, 0, 1e-7, 'Altitude through A orthogonal to BC');
  approx(dotHB, 0, 1e-7, 'Altitude through B orthogonal to AC');
});

// MAT-038: buildDeepLink -> parseDeepLink lossless round-trip for V2.3 params
defineTest('MAT-038', 'buildDeepLink and parseDeepLink preserve preset, base, construct, selected, euler & speed', () => {
  const built = buildDeepLink({
    origin: 'https://www.unipluseducation.com',
    pathname: '/mathsmap/',
    sceneIdx: 8,
    beatIdx: 0,
    lang: 'en',
    teacher: true,
    theatre: false,
    paused: true,
    speed: 1.5,
    st: {
      activePreset: 's8-obtuse',
      phase: 'construct',
      active: 'H',
      constrStep: 4,
      euler: 0,
      selected: 3,
      base: 2,
    },
  });
  const url = new URL(built);
  const parsed = parseDeepLink(url.search, '', 10);
  assert.equal(parsed.sceneIdx, 8);
  assert.equal(parsed.beatIdx, 0);
  assert.equal(parsed.lang, 'en');
  assert.equal(parsed.preset, 's8-obtuse');
  assert.equal(parsed.teacher, true);
  assert.equal(parsed.paused, true);
  assert.equal(parsed.speed, 1.5);
  assert.equal(parsed.stateOverrides.phase, 'construct');
  assert.equal(parsed.stateOverrides.active, 'H');
  assert.equal(parsed.stateOverrides.constrStep, 4);
  assert.equal(parsed.stateOverrides.euler, 0);
  assert.equal(parsed.stateOverrides.selected, 3);
  assert.equal(parsed.stateOverrides.base, 2);

  // Invalid base like 7 coerces cleanly to 10; invalid speed ignored
  const badParsed = parseDeepLink('?base=7&speed=9&euler=2', '', 10);
  assert.equal(badParsed.stateOverrides.base, 10);
  assert.equal(badParsed.stateOverrides.euler, 1);
  assert.equal(badParsed.speed, null);
});

// MAT-039: QUIZ_BANK V3.1 HKDSE marking metadata completeness
defineTest('MAT-039', 'All 20 QUIZ_BANK items include F/NF level, marks, and bilingual markingPoints', () => {
  assert.equal(QUIZ_BANK.length, 20);
  for (const item of QUIZ_BANK) {
    assert.ok(item.level === 'F' || item.level === 'NF', `${item.id} invalid level`);
    assert.ok(typeof item.marks === 'string' && item.marks.length > 0, `${item.id} missing marks`);
    assert.ok(Array.isArray(item.markingPoints?.zh) && item.markingPoints.zh.length >= 1, `${item.id} missing zh markingPoints`);
    assert.ok(Array.isArray(item.markingPoints?.en) && item.markingPoints.en.length >= 1, `${item.id} missing en markingPoints`);
  }
});

// MAT-040: Tutor 2-Bone Planar IK geometry, reachability & outsideElbow side discipline
defineTest('MAT-040', 'solveTwoBoneArm conserves segment lengths, resolves exact targets, and clamps over-reach cleanly', () => {
  const sh = { x: 40, y: 200 };
  const target = { x: 56, y: 190 };
  const resR = solveTwoBoneArm(sh, target, 13, 13, 1);
  const resL = solveTwoBoneArm(sh, target, 13, 13, -1);
  assert.equal(resR.clamped, false);
  approx(Math.hypot(resR.elbow.x - sh.x, resR.elbow.y - sh.y), 13, 1e-6, 'upper bone length');
  approx(Math.hypot(resR.hand.x - resR.elbow.x, resR.hand.y - resR.elbow.y), 13, 1e-6, 'forearm length');
  approx(resR.hand.x, target.x, 1e-5, 'reached target x');
  approx(resR.hand.y, target.y, 1e-5, 'reached target y');
  assert.ok(resR.elbow.x >= resL.elbow.x, 'bendDir=1 keeps elbow outward/right compared to bendDir=-1');

  const far = solveTwoBoneArm(sh, { x: 250, y: 200 }, 13, 13, 1);
  assert.equal(far.clamped, true);
  assert.ok(Math.hypot(far.hand.x - sh.x, far.hand.y - sh.y) < 26.001, 'clamped within total limb reach');
});

// MAT-041: 4-stage gestureEnvelope & clamped rate-limited computeHeadAngle
defineTest('MAT-041', 'gestureEnvelope emits smooth anticipation->attack->hold->release->rest and head tracking stays clamped', () => {
  const gAnt = gestureEnvelope(0.05);
  assert.equal(gAnt.phase, 'anticipation');
  assert.equal(gAnt.weight, 0);
  assert.ok(gAnt.pullBack > 0);

  const gAtk1 = gestureEnvelope(0.13);
  const gAtk2 = gestureEnvelope(0.19);
  assert.equal(gAtk1.phase, 'attack');
  assert.ok(gAtk2.weight > gAtk1.weight, 'attack weight strictly rises');

  const gHold = gestureEnvelope(0.8);
  assert.equal(gHold.phase, 'hold');
  assert.equal(gHold.weight, 1);

  const gRel = gestureEnvelope(2.15);
  assert.equal(gRel.phase, 'release');
  assert.ok(gRel.weight > 0 && gRel.weight < 1);

  const gRest = gestureEnvelope(3.0);
  assert.equal(gRest.phase, 'rest');
  assert.equal(gRest.weight, 0);

  const gSust = gestureEnvelope(5.0, { sustained: true });
  assert.equal(gSust.phase, 'hold');
  assert.equal(gSust.weight, 1);

  const angClamped = computeHeadAngle({ x: 40, y: 200 }, { x: 45, y: 600 }, 0, 1.0, { maxDeg: 18, maxDegPerSec: 140 });
  assert.ok(Math.abs(angClamped) <= 18 + 1e-9, 'head angle stays inside ±18 deg');
  const angStep = computeHeadAngle({ x: 40, y: 200 }, { x: 400, y: 50 }, 0, 0.01, { maxDeg: 18, maxDegPerSec: 140 });
  assert.ok(Math.abs(angStep) <= 1.40001, 'rate limiter prevents snapping in single short frame');
});

// MAT-042: computeSmartDodge reacts smoothly to nearby handles / pointer drag
defineTest('MAT-042', 'computeSmartDodge steps aside and lowers opacity near bottom-left handles', () => {
  const base = { x: 46, y: 316 }; // head/torso ~ (46, 280)
  const far = computeSmartDodge(base, [{ x: 300, y: 120 }], null, { radius: 78 });
  assert.equal(far.offsetX, 0);
  assert.equal(far.opacity, 1);

  const near = computeSmartDodge(base, [{ x: 52, y: 284 }], null, { radius: 78 });
  assert.ok(near.offsetX < 0, 'tutor dodges slightly left away from near handle');
  assert.ok(near.opacity >= 0.28 && near.opacity < 0.6, 'tutor dims cleanly without disappearing');
});

// MAT-043: Zero-DOM SSOT resolveTutorCue coverage across S0-S9 and trap detection
defineTest('MAT-043', 'resolveTutorCue aligns strictly with mathEngine across all 7 V5.0 stations in zh & en', () => {
  for (const sc of SCENES) {
    const st = sc.init();
    for (const lang of ['zh', 'en']) {
      const cue = resolveTutorCue(sc.id, st, lang, null);
      assert.ok(cue && typeof cue.shortTip === 'string' && cue.shortTip.length > 0, `${sc.id} (${lang}) missing shortTip`);
      assert.ok(typeof cue.deepTip === 'string' && cue.deepTip.length > 0, `${sc.id} (${lang}) missing deepTip`);
    }
  }
  const s3Trap = resolveTutorCue('s3', { phase: 'perp', m1: 0.5, m2: -0.5 }, 'zh', null);
  assert.equal(s3Trap.cueId, 's3-sign-trap');
  assert.equal(s3Trap.trap, true);
  assert.equal(s3Trap.mood, 'warn');

  const s3Ok = resolveTutorCue('s3', { phase: 'perp', m1: 0.5, m2: -2 }, 'en', null);
  assert.equal(s3Ok.cueId, 's3-perp-ok');
  assert.equal(s3Ok.mood, 'eureka');

  const s4Trap = resolveTutorCue('s4', { phase: 'general', D: -8, E: 12, F: -10, leadCoeff: 2 }, 'zh', null);
  assert.equal(s4Trap.cueId, 's4-lead-trap');
  assert.equal(s4Trap.trap, true);

  const s6Obt = resolveTutorCue('s6', { ax: 0, ay: 0, bx: 6, by: 0, cx: -2.5, cy: 5 }, 'en', null);
  assert.equal(s6Obt.trap, true);
  assert.ok(s6Obt.shortTip.includes('O & H'));
});

// MAT-044: Deep Link tutor=0/1 allowlist round-trip
defineTest('MAT-044', 'Deep link tutor=0/1 allowlist serializes and parses cleanly', () => {
  const linkOff = buildDeepLink({
    origin: 'https://unipluseducation.com',
    pathname: '/mathsmap/',
    sceneIdx: 3,
    beatIdx: 1,
    lang: 'zh',
    tutor: false,
    paused: true,
  });
  const uOff = new URL(linkOff);
  assert.equal(uOff.searchParams.get('tutor'), '0');
  const pOff = parseDeepLink(uOff.search, '', 10);
  assert.equal(pOff.tutor, false);

  const pOn = parseDeepLink('?s=2&tutor=1', '', 10);
  assert.equal(pOn.tutor, true);

  const linkDef = buildDeepLink({ origin: 'https://unipluseducation.com', sceneIdx: 0, lang: 'en', tutor: true });
  const pDef = parseDeepLink(new URL(linkDef).search, '', 10);
  assert.equal(pDef.tutor, null);
});

// MAT-045: analyzeLogDataset custom params + default preservation
defineTest('MAT-045', 'analyzeLogDataset supports custom power/exp parameters while preserving defaults', () => {
  const defP = analyzeLogDataset('power', 10, 'log', 'log');
  approx(defP.expectedSlope, 2, 1e-9, 'default power slope n=2');
  approx(defP.expectedIntercept, Math.log10(2), 1e-9, 'default power intercept log10(2)');

  const custP = analyzeLogDataset('power', 10, 'log', 'log', { k: 3, n: 2.5 });
  approx(custP.expectedSlope, 2.5, 1e-9, 'custom power slope n=2.5');
  approx(custP.expectedIntercept, Math.log10(3), 1e-9, 'custom power intercept log10(3)');
  approx(custP.validPoints[1].y, 3 * Math.pow(custP.validPoints[1].x, 2.5), 1e-9, 'custom power point accuracy');

  const custE = analyzeLogDataset('exp', 10, 'lin', 'log', { k: 2, aBase: 3 });
  approx(custE.expectedSlope, Math.log10(3), 1e-9, 'custom exp slope log10(3)');
  approx(custE.expectedIntercept, Math.log10(2), 1e-9, 'custom exp intercept log10(2)');
  approx(custE.validPoints[2].y, 2 * Math.pow(3, custE.validPoints[2].x), 1e-9, 'custom exp point accuracy');
});

// MAT-046: solveCircleLineTangent exact Δ = 0 across slopes and vertical lines
defineTest('MAT-046', 'solveCircleLineTangent computes exact Δ=0 tangents across slopes and verticals', () => {
  for (const side of [1, -1]) {
    for (const slope of [-1.5, 0, 0.75, 2]) {
      const tan = solveCircleLineTangent(2, 3, 5, 'slope', slope, side);
      assert.equal(tan.valid, true, `valid tangent for slope=${slope}, side=${side}`);
      const hit = intersectCircleGeneralLine({ h: 2, k: 3, r: 5 }, tan.line);
      assert.equal(hit.relation, 'tangent', `circle-line intersection must be tangent for slope=${slope}`);
      assert.equal(hit.points.length, 1, 'tangent has exactly 1 contact point');
      approx(Math.hypot(hit.points[0].x - 2, hit.points[0].y - 3), 5, 1e-9, 'tangent contact lies on circle');
    }
    const vTan = solveCircleLineTangent(2, 3, 5, 'vertical', 0, side);
    assert.equal(vTan.valid, true);
    approx(vTan.xVert, side >= 0 ? 7 : -3, 1e-9, 'vertical tangent x = cx +- r');
    const vHit = intersectCircleGeneralLine({ h: 2, k: 3, r: 5 }, vTan.line);
    assert.equal(vHit.relation, 'tangent');
    approx(vHit.points[0].x, vTan.xVert, 1e-9);
    approx(vHit.points[0].y, 3, 1e-9);
  }
  assert.equal(solveCircleLineTangent(0, 0, -1, 'slope', 1, 1).valid, false, 'negative radius rejected');
  assert.equal(solveCircleLineTangent(0, 0, 0, 'slope', 1, 1).lineB, 0, 'point circle tangent passes through center');
});

// MAT-047: V2.6 Deep Link allowlist round-trip and invalid rejection
defineTest('MAT-047', 'V2.6 Deep Link allowlist supports view, tour, info, and expanded sliders cleanly', () => {
  const link = buildDeepLink({
    origin: 'https://unipluseducation.com',
    pathname: '/mathsmap/',
    sceneIdx: 6,
    lang: 'en',
    view: 'NF',
    tour: true,
    info: false,
    st: { m1: -1.5, c1: 3, fenceLen: 30, deltaK: 6, powerK: 4, powerN: 2.5, locusAngleDeg: 45, lineM: 0.75, mapFilter: 'NF' },
  });
  const parsed = parseDeepLink(new URL(link).search, '', 10);
  assert.equal(parsed.view, 'NF');
  assert.equal(parsed.tour, true);
  assert.equal(parsed.info, false);
  approx(parsed.stateOverrides.m1, -1.5, 1e-9);
  approx(parsed.stateOverrides.fenceLen, 30, 1e-9);
  approx(parsed.stateOverrides.locusAngleDeg, 45, 1e-9);
  assert.equal(parsed.stateOverrides.mapFilter, 'NF');

  const bad = parseDeepLink('?view=evil&tour=99&info=xyz&mapFilter=bad&c1=999&__proto__=1', '', 10);
  assert.equal(bad.view, null);
  assert.equal(bad.tour, false);
  assert.equal(bad.info, null);
  assert.equal(bad.stateOverrides.mapFilter, undefined);
  approx(bad.stateOverrides.c1, 8, 1e-9);
  assert.equal(Object.prototype.hasOwnProperty.call(bad.stateOverrides, '__proto__'), false);
  assert.equal(parseDeepLink('?c1=abc', '', 10).stateOverrides.c1, undefined);
});

// MAT-048: resolveTutorCue reacts dynamically to V2.6 editable scene parameters
defineTest('MAT-048', 'resolveTutorCue tracks custom S3 slopes, S4 leadCoeff, S5 phases & S6 triangle types dynamically', () => {
  const s3Perp = resolveTutorCue('s3', { phase: 'perp', m1: 2, m2: -0.5 }, 'zh', null);
  assert.equal(s3Perp.cueId, 's3-perp-ok');
  const s4Imag = resolveTutorCue('s4', { phase: 'general', D: -6, E: -8, F: 35, leadCoeff: 1 }, 'en', null);
  assert.equal(s4Imag.trap, true);
  assert.ok(s4Imag.shortTip.includes('r² < 0'));
  const s5In = resolveTutorCue('s5', { phase: 'incircle', rtB: 6, rtC: 8 }, 'zh', null);
  assert.ok(s5In.shortTip.includes('斜邊'));
  const s6Eq = resolveTutorCue('s6', { ax: 0, ay: 0, bx: 6, by: 0, cx: 3, cy: 3 * Math.sqrt(3) }, 'en', null);
  assert.equal(s6Eq.mood, 'eureka');
  assert.ok(s6Eq.shortTip.includes('All 4 coincide'));
  const s6Rt = resolveTutorCue('s6', { ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8 }, 'en', null);
  assert.ok(!/coincide/i.test(s6Rt.shortTip), `Right triangle must not claim equilateral: ${s6Rt.shortTip}`);
});

// MAT-049: V2.6 SCENES metadata completeness (1-10, F/NF/ALL, A-D modes, i-v presets, buildLabControls)
defineTest('MAT-049', 'All 7 V5.0 SCENES satisfy pure-geometry, equal-aspect, unified scenarios, <=3 telemetry & buildLabControls contracts', () => {
  assert.equal(SCENES.length, 7, 'V5.0 SCENES must have 7 stations');
  SCENES.forEach((sc, idx) => {
    assert.equal(sc.isGeometric, true, `${sc.id} must be isGeometric: true`);
    assert.ok(sc.dockTitle?.zh && sc.dockTitle?.en, `${sc.id} missing bilingual dockTitle`);
    assert.ok(Array.isArray(sc.modes) && sc.modes.length === 0, `${sc.id} must use unified scenarios (modes: [])`);
    assert.ok(Array.isArray(sc.scenarios) && sc.scenarios.length >= 3 && sc.scenarios.length <= 6, `${sc.id} scenarios count out of 3..6`);
    assert.deepEqual(sc.presets, sc.scenarios, `${sc.id} presets must alias scenarios`);
    const pIds = new Set(sc.scenarios.map((p) => p.id));
    assert.equal(pIds.size, sc.scenarios.length, `${sc.id} duplicate scenario IDs`);
    sc.scenarios.forEach((p) => {
      assert.ok(p.label?.zh && p.label?.en, `${sc.id} scenario ${p.id} missing bilingual label`);
    });
    assert.equal(typeof sc.buildLabControls, 'function', `${sc.id} (${idx}) missing buildLabControls`);
    assert.equal(typeof sc.render, 'function', `${sc.id} missing uniform render wrapper`);
    for (const lang of ['zh', 'en']) {
      const tele = sc.getTelemetry(sc.init(), lang);
      assert.ok(Array.isArray(tele) && tele.length >= 1 && tele.length <= 3, `${sc.id} (${lang}) telemetry must be 1..3 lines`);
    }
  });
});

// MAT-050: resolveLabSubtitle SSOT dynamic updates for circle, locus, bilingual & Teacher Mode
defineTest('MAT-050', 'resolveLabSubtitle dynamically tracks V5.0 s4/s2/s5/s6 scenarios without stale copy', () => {
  const s4 = SCENES[4];
  const s2 = SCENES[2];
  const s5 = SCENES[5];
  const s6 = SCENES[6];
  const stateFor = (sc, pid) => {
    const pr = sc.scenarios.find((p) => p.id === pid);
    assert.ok(pr, `Missing scenario ${pid}`);
    return { ...sc.init(), ...pr.vals, activePreset: pid };
  };
  const stdZh = resolveLabSubtitle('s4', stateFor(s4, 'g4-general'), 'zh');
  assert.ok(stdZh.includes('(3, 4)') && stdZh.includes('5'), `Unexpected g4-general zh: ${stdZh}`);
  const lead2Zh = resolveLabSubtitle('s4', stateFor(s4, 'g4-lead2'), 'zh');
  assert.ok(lead2Zh.includes('k = 2'), `Unexpected g4-lead2 zh: ${lead2Zh}`);
  const k0En = resolveLabSubtitle('s4', { ...s4.init(), phase: 'general', D: -4, E: -6, F: -4, leadCoeff: 0 }, 'en');
  assert.ok(k0En.includes('k = 0') && k0En.includes('not a circle'), `Unexpected k=0 en: ${k0En}`);
  const bisZh = resolveLabSubtitle('s2', stateFor(s2, 'g2-bisector'), 'zh');
  assert.ok(bisZh.includes('PA') && bisZh.includes('PB'), `Unexpected g2-bisector zh: ${bisZh}`);
  const inEn = resolveLabSubtitle('s5', stateFor(s5, 'g5-incircle'), 'en');
  assert.ok(inEn.includes('R = 5') && inEn.includes('r = 2'), `Unexpected g5-incircle en: ${inEn}`);
  const obtEn = resolveLabSubtitle('s6', stateFor(s6, 'g6-obtuse'), 'en');
  assert.ok(obtEn.includes('O & H') && obtEn.includes('outside'), `Unexpected g6-obtuse en: ${obtEn}`);
});

// MAT-051: Option 1A Row 3 preset labels strip P1-P8 prefixes while keeping pedagogy metadata
defineTest('MAT-051', 'Option 1A Row 3 preset labels are prefix-free while retaining pedagogy P1-P8 metadata', () => {
  SCENES.forEach((sc) => {
    sc.presets.forEach((pr) => {
      assert.match(String(pr.pedagogy || ''), /^P[1-8]$/, `${sc.id}/${pr.id} missing P1-P8 pedagogy metadata`);
      assert.equal(/\bP[1-8]\b/.test(pr.label.zh), false, `${sc.id}/${pr.id} zh label must not contain Pn prefix: ${pr.label.zh}`);
      assert.equal(/\bP[1-8]\b/.test(pr.label.en), false, `${sc.id}/${pr.id} en label must not contain Pn prefix: ${pr.label.en}`);
    });
  });
});

// MAT-052: Deep link allowlist accepts ?scene= and ?station= aliases with strict s > scene > station > hash priority
defineTest('MAT-052', 'parseDeepLink supports scene/station aliases, precedence, clamping, and injection safety', () => {
  assert.equal(parseDeepLink('?scene=s3', '', 10).sceneIdx, 3);
  assert.equal(parseDeepLink('?scene=3', '', 10).sceneIdx, 3);
  assert.equal(parseDeepLink('?station=7', '', 10).sceneIdx, 7);
  assert.equal(parseDeepLink('?station=s8', '', 10).sceneIdx, 8);

  assert.equal(parseDeepLink('?s=2&scene=5&station=8', '#s9', 10).sceneIdx, 2);
  assert.equal(parseDeepLink('?scene=4&station=7', '#s9', 10).sceneIdx, 4);
  assert.equal(parseDeepLink('?station=6', '#s9', 10).sceneIdx, 6);
  assert.equal(parseDeepLink('', '#s8', 10).sceneIdx, 8);

  assert.equal(parseDeepLink('?scene=abc', '', 10).sceneIdx, null);
  assert.equal(parseDeepLink('?station=../7', '', 10).sceneIdx, null);
  assert.equal(parseDeepLink('?scene=-1', '', 10).sceneIdx, null);
  assert.equal(parseDeepLink('?station=99', '', 10).sceneIdx, 9);
});

// MAT-053: Bilingual UI_TEXT parity, Glossary symmetry, Exam Index verification status, and Quiz prefix format
defineTest('MAT-053', 'UI_TEXT keys match identically, GLOSSARY & PAST_PAPER_SLOTS honest metadata & QUIZ_BANK station naming', () => {
  const zhKeys = Object.keys(UI_TEXT.zh).sort();
  const enKeys = Object.keys(UI_TEXT.en).sort();
  assert.deepEqual(zhKeys, enKeys, 'UI_TEXT.zh and UI_TEXT.en must have identical key sets');
  assert.ok(GLOSSARY.some((g) => g.zh.includes('角平分線')), 'GLOSSARY bisector entry missing');
  assert.ok(GLOSSARY.some((g) => g.en.includes('Centroid') && g.en.includes('2:1')), 'GLOSSARY EN Centroid alignment missing');
  assert.equal(PAST_PAPER_SLOTS.length, 4, 'V5.0 PAST_PAPER_SLOTS covers 4 core geometry stations');
  for (const slot of PAST_PAPER_SLOTS) {
    assert.ok(['intro', 'verified', 'pending'].includes(slot.verifiedStatus), `Invalid verifiedStatus on ${slot.id}`);
    assert.ok(slot.stationIdx >= 0 && slot.stationIdx < 7, `Invalid stationIdx on ${slot.id}`);
    assert.ok(slot.verifiedRefs?.zh && slot.verifiedRefs?.en, `Missing verifiedRefs on ${slot.id}`);
    assert.equal(/[\u4e00-\u9fff]/.test(slot.verifiedRefs.en), false, `CJK leak in EN verifiedRefs on ${slot.id}`);
  }
  for (const q of QUIZ_BANK) {
    assert.ok(typeof q.zh.q === 'string' && q.zh.q.trim().length >= 8, `Quiz ${q.id} zh question too short: ${q.zh.q}`);
    assert.ok(typeof q.en.q === 'string' && q.en.q.trim().length >= 8, `Quiz ${q.id} en question too short: ${q.en.q}`);
    assert.ok(q.stationIdx >= 0 && q.stationIdx < 7, `Quiz ${q.id} stationIdx out of V5.0 range: ${q.stationIdx}`);
  }
});

// MAT-054: V2.8 Full 6-Type HKDSE Locus evaluation (diameter excl A/B, midline 2018 scale-alignment, oblique parallel, parabola, general bisector/angle)
defineTest('MAT-054', 'evaluateLocus computes all 6 HKDSE Locus types including diameter exclusion, 2018 midline & parabola', () => {
  // Type 1b: Diameter ∠APB = 90° excluding endpoints A, B
  const diamOn = evaluateLocus('diameter', { x: 3, y: 5 }, { A: { x: 0, y: 2 }, B: { x: 6, y: 2 } });
  assert.equal(diamOn.valid, true);
  assert.equal(diamOn.onLocus, true);
  approx(diamOn.angleDeg, 90, 1e-6);
  const diamAtA = evaluateLocus('diameter', { x: 0, y: 2 }, { A: { x: 0, y: 2 }, B: { x: 6, y: 2 } });
  assert.equal(diamAtA.isExcludedEndpoint, true);
  assert.equal(diamAtA.onLocus, false);

  // Type 3: 2018 P2 Q25 scale-aligned midline between 6x - 2y + 5 = 0 and 12x - 4y + 7 = 0 -> 24x - 8y + 17 = 0
  const mid2018 = evaluateLocus('midline', { x: 0, y: 17 / 8 }, {
    L1: { A: 6, B: -2, C: 5 },
    L2: { A: 12, B: -4, C: 7 },
  });
  assert.equal(mid2018.valid, true);
  assert.equal(mid2018.onLocus, true);
  approx(mid2018.line.A / mid2018.line.B, -3, 1e-6);
  approx(mid2018.line.C / mid2018.line.A, 17 / 24, 1e-6);

  // Type 2: Oblique parallel y = x + c +- 2*sqrt(2)
  const oblPar = evaluateLocus('parallel', { x: 0, y: 2 * Math.SQRT2 }, { L: { A: -1, B: 1, C: 0 }, d: 2 });
  assert.equal(oblPar.valid, true);
  assert.equal(oblPar.onLocus, true);
  approx(oblPar.verticalOffset, 2 * Math.SQRT2, 1e-6);

  // Type 6: SM16 Example Parabola A(8, 3), directrix y = -1 -> y = 0.125(x - 8)^2 + 1
  const para = evaluateLocus('parabola', { x: 12, y: 3 }, { focus: { x: 8, y: 3 }, dirK: -1 });
  assert.equal(para.valid, true);
  assert.equal(para.onLocus, true);
  approx(para.a, 0.125, 1e-9);
  assert.deepEqual(para.vertex, { x: 8, y: 1 });
});

// MAT-055: solveExternalTangents computes 2024 P1 Q17(b)(ii) concyclic UVWG circle on diameter GU
defineTest('MAT-055', 'solveExternalTangents resolves 2024 P1 Q17 concyclic area π*(GU/2)^2 > 100 and rejects interior U', () => {
  const G = { h: 3, k: -5, r: Math.sqrt(65) };
  const tan = solveExternalTangents(G, { x: 10, y: 4 });
  assert.equal(tan.valid, true);
  approx(tan.d, Math.sqrt(130), 1e-9);
  approx(tan.circumRadius, Math.sqrt(130) / 2, 1e-9);
  approx(tan.circumArea, Math.PI * 32.5, 1e-6);
  assert.ok(tan.circumArea > 100, `Expected 2024 P1 area > 100, got ${tan.circumArea}`);
  // Radius GV perpendicular to tangent UV & radius GW perpendicular to UW
  const dotV = (G.h - tan.V.x) * (10 - tan.V.x) + (G.k - tan.V.y) * (4 - tan.V.y);
  const dotW = (G.h - tan.W.x) * (10 - tan.W.x) + (G.k - tan.W.y) * (4 - tan.W.y);
  approx(dotV, 0, 1e-6);
  approx(dotW, 0, 1e-6);

  const inside = solveExternalTangents(G, { x: 3, y: -4 });
  assert.equal(inside.valid, false);
});

// MAT-056: V2.8 q16-q19 past-paper SSOT verification + all 24 quiz hints non-empty bilingual
defineTest('MAT-056', 'QUIZ_BANK q16-q19 verified via SSOT and all 20 items carry non-empty bilingual hints', () => {
  assert.equal(QUIZ_BANK.length, 20);
  for (const q of QUIZ_BANK) {
    assert.ok(typeof q.hint?.zh === 'string' && q.hint.zh.trim().length >= 8, `Missing zh hint on ${q.id}`);
    assert.ok(typeof q.hint?.en === 'string' && q.hint.en.trim().length >= 8, `Missing en hint on ${q.id}`);
  }
  const q16 = evaluateLocus('bisector', { x: 2, y: 1 }, { A: { x: 9, y: -2 }, B: { x: -1, y: 8 }, tol: 1e-9 });
  assert.equal(q16.onLocus, true);
  const q17c = analyzeGeneralCircle(-6, -4, -87, 1);
  assert.deepEqual({ h: q17c.h, k: q17c.k }, { h: 3, k: 2 });
  assert.equal(-(q17c.h + 2 * q17c.k), -7);
  const q19 = evaluateLocus('midline', { x: 1, y: -0.5 }, { L1: { A: 9, B: 12, C: -37 }, L2: { A: 12, B: 16, C: 85 } });
  assert.equal(q19.valid, true);
});

// MAT-057: LOCUS_QUICK_REF 6-row table (all mapped to s2), and all-verified s2/s4/s6 Exam Index metadata
defineTest('MAT-057', 'LOCUS_QUICK_REF has all 6 HKDSE loci mapped to s2 (incl. g2-circle & g2-parabola) and Exam Index verified', () => {
  assert.equal(LOCUS_QUICK_REF.length, 6);
  for (const row of LOCUS_QUICK_REF) {
    assert.equal(row.sceneIdx, 2, `Expected LOCUS_QUICK_REF type ${row.typeNo} to map to s2`);
    assert.equal(row.stationIdx, row.sceneIdx, `stationIdx must match sceneIdx on ${row.typeNo}`);
    const ids = new Set(SCENES[row.sceneIdx].scenarios.map((p) => p.id));
    assert.ok(ids.has(row.presetId), `LOCUS_QUICK_REF invalid presetId: ${row.presetId}`);
    assert.ok(row.condZh && row.condEn && row.shapeZh && row.shapeEn && row.trapZh && row.trapEn && row.eq);
  }
  assert.ok(LOCUS_QUICK_REF.some((r) => r.presetId === 'g2-circle'));
  assert.ok(LOCUS_QUICK_REF.some((r) => r.presetId === 'g2-parabola'));
  for (const id of ['s2', 's4', 's6']) {
    const slot = PAST_PAPER_SLOTS.find((x) => x.id === id);
    assert.equal(slot?.verifiedStatus, 'verified', `${id} must have verifiedStatus='verified'`);
  }
});

// MAT-058: V5.5 resolveLabSubtitle covers S2 6 core loci, S5 Thales/concyclic/chord/incircle & S6 obtuse/equilateral
defineTest('MAT-058', 'V5.5 subtitles cover S2 6 core loci, S5 Thales/concyclic/chord/incircle & S6 obtuse/equilateral', () => {
  const s2 = SCENES[2];
  const s5 = SCENES[5];
  const s6 = SCENES[6];
  const stFor = (sc, pid) => ({ ...sc.init(), ...sc.scenarios.find((p) => p.id === pid).vals, activePreset: pid });
  assert.ok(resolveLabSubtitle('s2', stFor(s2, 'g2-circle'), 'zh').includes('PA ='));
  assert.ok(resolveLabSubtitle('s2', stFor(s2, 'g2-parabola'), 'en').toLowerCase().includes('parabola'));
  assert.ok(resolveLabSubtitle('s2', stFor(s2, 'g2-parallel'), 'en').includes('parallel') || resolveLabSubtitle('s2', stFor(s2, 'g2-parallel'), 'en').includes('Parallel'));
  assert.ok(resolveLabSubtitle('s2', stFor(s2, 'g2-angle'), 'zh').includes('角平分線'));
  assert.ok(resolveLabSubtitle('s5', stFor(s5, 'g5-thales'), 'zh').includes('90°'));
  assert.ok(resolveLabSubtitle('s5', stFor(s5, 'g5-concyclic'), 'en').includes('concyclic'));
  assert.ok(resolveLabSubtitle('s5', stFor(s5, 'g5-chord'), 'en').includes('centre'));
  assert.ok(resolveLabSubtitle('s5', stFor(s5, 'g5-incircle'), 'zh').includes('內切圓'));
  assert.ok(resolveLabSubtitle('s6', stFor(s6, 'g6-equil'), 'en').includes('O = I = G = H'));
});

// MAT-059: V2.9 clampTutorPosition safe bounds & mobile 390x844 WhatsApp 76px safe zone
defineTest('MAT-059', 'clampTutorPosition keeps tutor inside visible canvas and respects mobile 76px WhatsApp safe zone', () => {
  const autoDesk = clampTutorPosition({ x: 1200, y: 900 }, 960, 520, { compact: false, showInfo: true, forManualDrag: false });
  assert.ok(autoDesk.x <= 960 - 324, `desktop auto-stage intruded panelR: x=${autoDesk.x}`);
  assert.ok(autoDesk.y <= 520 - 88, `desktop bottom pad failed: y=${autoDesk.y}`);

  const dragDesk = clampTutorPosition({ x: 1200, y: -50 }, 960, 520, { compact: false, showInfo: true, forManualDrag: true });
  assert.ok(dragDesk.x > 960 - 60 && dragDesk.x < 960, `manual drag should reach right edge: x=${dragDesk.x}`);
  assert.ok(dragDesk.y >= 76, `manual drag top clamp failed: y=${dragDesk.y}`);
  approx(dragDesk.nx, dragDesk.x / 960, 1e-9, 'normalized nx');
  approx(dragDesk.ny, dragDesk.y / 520, 1e-9, 'normalized ny');

  const mobWA = clampTutorPosition({ x: 380, y: 830 }, 390, 844, { compact: true, forManualDrag: true });
  assert.ok(mobWA.y <= 844 - 88, `mobile WhatsApp 76px safe zone breached: y=${mobWA.y}`);
  assert.ok(mobWA.x >= 22 && mobWA.x <= 390 - 24, `mobile x bounds failed: x=${mobWA.x}`);
});

// MAT-060: V2.9 chooseOptimalTutorSpot avoids focal target, handles, .hud, panelR, subtitle & sets facing
defineTest('MAT-060', 'chooseOptimalTutorSpot picks non-occluding spot and correct auto-facing direction', () => {
  const leftTarget = { x: 180, y: 210 };
  const spotL = chooseOptimalTutorSpot(leftTarget, [{ x: 180, y: 210 }], 960, 520, { compact: false, showInfo: true });
  assert.ok(spotL.x <= 960 - 324, `spot must stay clear of panelR: ${spotL.x}`);
  assert.ok(Math.hypot(spotL.x - leftTarget.x, (spotL.y - 36 * 0.88) - leftTarget.y) >= 62, 'spot overlaps leftTarget');
  assert.ok(spotL.facing === 1 || spotL.facing === -1);

  const rightTarget = { x: 560, y: 220 };
  const spotR = chooseOptimalTutorSpot(rightTarget, [{ x: 560, y: 220 }], 960, 520, { compact: false, showInfo: true });
  assert.ok(spotR.x < rightTarget.x, 'tutor stages left of right-side target clear of panelR');
  assert.equal(spotR.facing, 1, 'tutor faces right toward rightTarget');

  const farLeftTarget = { x: 60, y: 400 };
  const spotFaceL = chooseOptimalTutorSpot(farLeftTarget, [{ x: 60, y: 400 }], 960, 520, { compact: false, showInfo: true });
  assert.ok(spotFaceL.x > farLeftTarget.x, 'tutor moves right of far-left target');
  assert.equal(spotFaceL.facing, -1, 'tutor faces left toward farLeftTarget');

  const mobSpot = chooseOptimalTutorSpot({ x: 195, y: 300 }, [{ x: 195, y: 300 }], 390, 844, { compact: true });
  assert.ok(mobSpot.x >= 22 && mobSpot.x <= 390 - 24, `mobile spot out of bounds: ${mobSpot.x}`);
  assert.ok(!(mobSpot.x > 390 - 82 && mobSpot.y > 844 - 86), 'mobile spot must stay out of WhatsApp zone');
});

// MAT-061: V2.9 computeTutorMotion semantic fly-in, hop, pop-in, land, and reducedMotion fallback
defineTest('MAT-061', 'computeTutorMotion animates fly-in, hop, pop-in, land, and respects reducedMotion', () => {
  const flyMid = computeTutorMotion({ type: 'fly-in', from: { x: -40, y: 200 }, to: { x: 120, y: 320 }, duration: 0.50 }, 0.18, false);
  assert.equal(flyMid.ghosts.length, 4, 'fly-in emits 4 neon trail ghosts');
  assert.ok(flyMid.airborne > 0.5 && flyMid.done === false);
  const flyEnd = computeTutorMotion({ type: 'fly-in', from: { x: -40, y: 200 }, to: { x: 120, y: 320 }, duration: 0.50 }, 0.55, false);
  assert.equal(flyEnd.done, true);
  approx(flyEnd.x, 120, 1e-6, 'fly-in arrives at target x');

  const hopCrouch = computeTutorMotion({ type: 'hop', from: { x: 80, y: 320 }, to: { x: 240, y: 320 }, duration: 0.48 }, 0.04, false);
  assert.ok(hopCrouch.scaleY < 1 && hopCrouch.scaleX > 1, 'hop starts with crouch anticipation');
  const hopApex = computeTutorMotion({ type: 'hop', from: { x: 80, y: 320 }, to: { x: 240, y: 320 }, duration: 0.48 }, 0.24, false);
  assert.ok(hopApex.y < 300 && hopApex.airborne > 0.8, 'hop arcs upward above baseline');
  const hopLand = computeTutorMotion({ type: 'hop', from: { x: 80, y: 320 }, to: { x: 240, y: 320 }, duration: 0.48 }, 0.44, false);
  assert.ok(hopLand.scaleY < 1 && hopLand.scaleX > 1, 'hop ends with landing squash');

  const popPeak = computeTutorMotion({ type: 'pop-in', from: { x: 100, y: 300 }, to: { x: 100, y: 300 }, duration: 0.34 }, 0.195, false);
  assert.ok(popPeak.scale > 1.08, `pop-in should overshoot 1.0: ${popPeak.scale}`);
  const popDone = computeTutorMotion({ type: 'pop-in', from: { x: 100, y: 300 }, to: { x: 100, y: 300 }, duration: 0.34 }, 0.40, false);
  approx(popDone.scale, 1.0, 1e-6, 'pop-in settles to scale 1.0');

  const landMid = computeTutorMotion({ type: 'land', from: { x: 200, y: 300 }, to: { x: 200, y: 300 }, duration: 0.18 }, 0.08, false);
  assert.ok(landMid.scaleX > 1 && landMid.scaleY < 1, 'land transition applies micro squash');

  const rm = computeTutorMotion({ type: 'fly-in', from: { x: -40, y: 200 }, to: { x: 120, y: 320 }, duration: 0.50 }, 0.09, true);
  assert.equal(rm.x, 120);
  assert.equal(rm.y, 320);
  assert.equal(rm.scale, 1);
  assert.equal(rm.tiltDeg, 0);
  assert.equal(rm.ghosts.length, 0);
  approx(rm.opacity, 0.5, 1e-6, 'reducedMotion uses gentle opacity fade');
});

// MAT-062: V2.9 computeBubblePlacement keeps bubbles inside canvas and clear of panelR
defineTest('MAT-062', 'computeBubblePlacement places bubble away from right edge, panelR, and focal point', () => {
  const bSize = { w: 220, h: 96 };
  const nearPanel = computeBubblePlacement({ x: 610, y: 380 }, bSize, { x: 400, y: 240 }, 960, 520, { compact: false, showInfo: true });
  assert.ok(nearPanel.x + bSize.w <= 960 - 308 + 1e-6, `bubble intruded desktop panelR: x+w=${nearPanel.x + bSize.w}`);
  assert.ok(nearPanel.x >= 8 && nearPanel.y >= 56, 'bubble stays inside canvas');
  assert.equal(nearPanel.side, 'left', 'right-side tutor opens bubble to the left');

  const nearLeft = computeBubblePlacement({ x: 54, y: 380 }, bSize, { x: 420, y: 240 }, 960, 520, { compact: false, showInfo: true });
  assert.equal(nearLeft.side, 'right', 'left-side tutor opens bubble to the right');
  assert.ok(nearLeft.x >= 8 && nearLeft.x + bSize.w <= 960 - 308 + 1e-6);

  const mobBubble = computeBubblePlacement({ x: 320, y: 710 }, { w: 230, h: 90 }, { x: 160, y: 380 }, 390, 844, { compact: true });
  assert.ok(mobBubble.x >= 8 && mobBubble.x + 230 <= 390 - 8 + 1e-6, `mobile bubble clipped: x=${mobBubble.x}`);
});

// MAT-063: V2.9 TutorController free-drag pinning, unpinToAuto, and Preference 1 resetScene restore
defineTest('MAT-063', 'TutorController supports drag pinning, unpinToAuto, and auto-restores on station switch (Pref 1)', () => {
  const ctrl = new TutorController();
  ctrl.pos = { x: 54, y: 380 };
  ctrl.lastW = 960;
  ctrl.lastH = 520;

  ctrl.beginDrag(54, 344);
  assert.equal(ctrl.mode, 'pinned');
  assert.equal(ctrl.dragging, true);
  ctrl.moveDrag(520, 260, 960, 520, { compact: false, showInfo: true });
  assert.equal(ctrl.mode, 'pinned');
  assert.ok(ctrl.pos.x > 450 && ctrl.pinnedNorm && ctrl.pinnedNorm.nx > 0.45);
  ctrl.endDrag();
  assert.equal(ctrl.dragging, false);
  assert.equal(ctrl.lastMotionType, 'land');

  ctrl.unpinToAuto('hop');
  assert.equal(ctrl.mode, 'auto');
  assert.equal(ctrl.pinnedNorm, null);
  assert.equal(ctrl.queuedStage, 'hop');

  // Re-pin then switch station -> Preference 1 auto-restores smart staging with fly-in
  ctrl.setManualPosition(600, 300, 960, 520, { compact: false, showInfo: true });
  assert.equal(ctrl.mode, 'pinned');
  ctrl.resetScene({ autoFlyIn: true });
  assert.equal(ctrl.mode, 'auto');
  assert.equal(ctrl.pinnedNorm, null);
  assert.equal(ctrl.queuedStage, 'fly-in');
  assert.equal(ctrl.sceneJustEntered, true);
});

// MAT-064: V3.0 Plot scale metadata (equal-aspect vs dual-scale) & bilingual UI_TEXT keys
defineTest('MAT-064', 'Plot records accurate gridCellX/Y, tickStepX/Y, isSquare, and UI_TEXT contains V3.0 keys', () => {
  const stub = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, fillText() {}, fill() {}, rect() {}, clip() {}, arcTo() {},
    closePath() {},
    measureText: () => ({ width: 20 }),
  };
  const eqPlot = new Plot(stub, 960, 450, -6, 6, -6, 6, { square: true, reserveRight: 290 });
  eqPlot.grid(12, 12).axes({ stepX: 2, stepY: 2 });
  assert.equal(eqPlot.isSquare, true);
  approx(eqPlot.sx, eqPlot.sy, 1e-9, 'equal-aspect sx === sy');
  approx(eqPlot.gridCellX, 1, 1e-9, 'equal-aspect gridCellX');
  approx(eqPlot.gridCellY, 1, 1e-9, 'equal-aspect gridCellY');
  assert.equal(eqPlot.tickStepX, 2);
  assert.equal(eqPlot.tickStepY, 2);

  const dualPlot = new Plot(stub, 960, 450, 0, 20, 0, 2400, { reserveRight: 290 });
  dualPlot.grid(10, 8).axes({ stepX: 2, stepY: 400 });
  assert.equal(dualPlot.isSquare, false);
  approx(dualPlot.gridCellX, 2, 1e-9, 'dual-scale gridCellX');
  approx(dualPlot.gridCellY, 300, 1e-9, 'dual-scale gridCellY');
  assert.equal(dualPlot.tickStepX, 2);
  assert.equal(dualPlot.tickStepY, 400);

  for (const key of ['playShort', 'pauseShort', 'replayShort', 'scaleEqualPrefix', 'scaleDualPrefix', 'scaleLogPrefix', 'scaleMapLabel', 'footerText']) {
    assert.ok(typeof UI_TEXT.zh[key] === 'string' && UI_TEXT.zh[key].length > 0, `UI_TEXT.zh missing ${key}`);
    assert.ok(typeof UI_TEXT.en[key] === 'string' && UI_TEXT.en[key].length > 0, `UI_TEXT.en missing ${key}`);
  }
  assert.ok(UI_TEXT.zh.footerText.includes('Uni+ Education') && UI_TEXT.en.footerText.includes('Uni+ Education'));
  for (const bad of ['tai-sura', 'github', '一個點嘅旅程.html']) {
    assert.ok(!UI_TEXT.zh.footerText.toLowerCase().includes(bad), `zh footerText leaked ${bad}`);
    assert.ok(!UI_TEXT.en.footerText.toLowerCase().includes(bad), `en footerText leaked ${bad}`);
  }
  assert.equal('shareBtn' in UI_TEXT.zh, false);
  assert.equal('shareCopyEmbed' in UI_TEXT.en, false);
});

// MAT-065: V3.1 formatFractionSlope reduced fractions, signs, zero, and vertical null
defineTest('MAT-065', 'formatFractionSlope reduces fractions, handles negatives/zero/decimals, and returns null for vertical', () => {
  assert.equal(formatFractionSlope(6, 8), '3/4');
  assert.equal(formatFractionSlope(-6, 8), '−3/4');
  assert.equal(formatFractionSlope(6, -8), '−3/4');
  assert.equal(formatFractionSlope(-6, -8), '3/4');
  assert.equal(formatFractionSlope(6, 3), '2');
  assert.equal(formatFractionSlope(0, 5), '0');
  assert.equal(formatFractionSlope(1.5, 2), '3/4');
  assert.equal(formatFractionSlope(5, 0), null);
});

// MAT-066: V3.1 enriched evaluateLocus bisector & diameter metrics
defineTest('MAT-066', 'evaluateLocus bisector & diameter expose ABLen, fraction slopes, diameterLen & dotProduct', () => {
  const bis = evaluateLocus('bisector', { x: 4, y: 5 }, { A: { x: 1, y: 2 }, B: { x: 5, y: 8 } });
  assert.equal(bis.valid, true);
  approx(bis.ABLen, Math.hypot(4, 6), 1e-9);
  assert.equal(bis.slopeABFrac, '3/2');
  assert.equal(bis.perpSlopeFrac, '−2/3');

  const bisH = evaluateLocus('bisector', { x: 3, y: 2 }, { A: { x: 1, y: 2 }, B: { x: 5, y: 2 } });
  assert.equal(bisH.slopeABFrac, '0');
  assert.equal(bisH.perpSlopeFrac, null);

  const bisV = evaluateLocus('bisector', { x: 2, y: 4 }, { A: { x: 2, y: 1 }, B: { x: 2, y: 7 } });
  assert.equal(bisV.slopeABFrac, null);
  assert.equal(bisV.perpSlopeFrac, '0');

  const diam = evaluateLocus('diameter', { x: 3, y: 5 }, { A: { x: 0, y: 2 }, B: { x: 6, y: 2 } });
  assert.equal(diam.valid, true);
  approx(diam.diameterLen, 6, 1e-9);
  approx(diam.dotProduct, 0, 1e-9);
  assert.equal(diam.onLocus, true);
  const excl = evaluateLocus('diameter', { x: 6, y: 2 }, { A: { x: 0, y: 2 }, B: { x: 6, y: 2 } });
  assert.equal(excl.isExcludedEndpoint, true);
  assert.equal(excl.onLocus, false);
});

// MAT-067: V3.1 enriched evaluateLocus parallel & angle branch metadata
defineTest('MAT-067', 'evaluateLocus parallel & angle expose lineSeparation, acuteAngleDeg, closerBranch & unit dir vectors', () => {
  const par = evaluateLocus('parallel', { x: 1, y: 5 }, { L: { A: 0, B: 1, C: -2 }, d: 2 });
  assert.equal(par.valid, true);
  approx(par.lineSeparation, 4, 1e-9);
  assert.equal(par.closerBranch, 0);

  const angStd = evaluateLocus('angle', { x: 3, y: 2.8 });
  assert.equal(angStd.valid, true);
  approx(angStd.acuteAngleDeg, 90, 1e-9);
  assert.equal(angStd.closerBranch, 0);
  for (const l of angStd.lines) {
    assert.ok(l.dir && Number.isFinite(l.dir.x) && Number.isFinite(l.dir.y));
    approx(Math.hypot(l.dir.x, l.dir.y), 1, 1e-9);
  }

  const angRot = evaluateLocus('angle', { x: -2, y: 2 }, {
    L1: { A: 0, B: 1, C: 0 },
    L2: { A: Math.sin(Math.PI / 3), B: -Math.cos(Math.PI / 3), C: 0 },
  });
  approx(angRot.acuteAngleDeg, 60, 1e-6);
  for (const l of angRot.lines) {
    approx(Math.hypot(l.dir.x, l.dir.y), 1, 1e-9);
  }
});

// MAT-068: V3.1 enriched evaluateLocus parabola opens-down & classic A(8,3), L: y=-1
defineTest('MAT-068', 'evaluateLocus parabola exposes axisOfSymmetry, standardEq, and handles opens-down & classic A(8,3)', () => {
  const down = evaluateLocus('parabola', { x: 3, y: 2 }, { focus: { x: 3, y: 0 }, dirK: 4 });
  assert.equal(down.valid, true);
  assert.ok(down.a < 0, 'Expected downward opening a < 0');
  approx(down.vertex.x, 3, 1e-9);
  approx(down.vertex.y, 2, 1e-9);
  approx(down.axisOfSymmetry, 3, 1e-9);
  assert.equal(down.onLocus, true);
  assert.ok(typeof down.standardEq === 'string' && down.standardEq.startsWith('y = '));

  const classic = evaluateLocus('parabola', { x: 0, y: 9 }, { focus: { x: 8, y: 3 }, dirK: -1, tol: 1e-9 });
  assert.equal(classic.valid, true);
  assert.equal(classic.onLocus, true);
  approx(classic.a, 0.125, 1e-9);
  assert.deepEqual(classic.vertex, { x: 8, y: 1 });
  approx(classic.axisOfSymmetry, 8, 1e-9);
  assert.ok(classic.standardEq.includes('0.125x²') && classic.standardEq.includes('9'), `Unexpected standardEq: ${classic.standardEq}`);
});

// MAT-069: V3.1 independent SSOT verification of q20-q24
defineTest('MAT-069', 'SSOT engine verifies added HKDSE Locus MC items q20-q24', () => {
  // q20: 2012 P2 Q24 circle centred (20,12), r=5
  assert.equal(evaluateLocus('circle', { x: 25, y: 12 }, { A: { x: 20, y: 12 }, r: 5, tol: 1e-9 }).onLocus, true);
  assert.equal(QUIZ_BANK.find((q) => q.id === 'q20_dse_2012_p2_q24')?.ans, 0);

  // q21: 2020 P2 Q25 intersection of 9x+4y-7=0 and 9x-4y+7=0 is fixed point (0, 7/4)
  const cls21 = classifyGeneralLines({ A: 9, B: 4, C: -7 }, { A: 9, B: -4, C: 7 });
  assert.equal(cls21.classification, 'unique');
  approx(cls21.intersection.x, 0, 1e-9);
  approx(cls21.intersection.y, 1.75, 1e-9);
  assert.equal(QUIZ_BANK.find((q) => q.id === 'q21_dse_2020_p2_q25')?.ans, 0);

  // q22: 2014 P2 Q24 2x+3y=5 & 4x+6y=7 parallel -> single midline
  const cls22 = classifyGeneralLines({ A: 2, B: 3, C: -5 }, { A: 4, B: 6, C: -7 });
  assert.equal(cls22.classification, 'parallel');
  assert.equal(QUIZ_BANK.find((q) => q.id === 'q22_dse_2014_p2_q24')?.ans, 3);

  // q23: 2015 P2 Q24 A(2,0), B(1,5) equidistant -> perpendicular bisector
  const bis23 = evaluateLocus('bisector', { x: 1.5, y: 2.5 }, { A: { x: 2, y: 0 }, B: { x: 1, y: 5 }, tol: 1e-9 });
  assert.equal(bis23.onLocus, true);
  assert.equal(QUIZ_BANK.find((q) => q.id === 'q23_dse_2015_p2_q24')?.ans, 0);

  // q24: 2013 P2 Q24 A(2,5), B(4,-1) -> x - 3y + 3 = 0
  const bis24 = evaluateLocus('bisector', { x: 3, y: 2 }, { A: { x: 2, y: 5 }, B: { x: 4, y: -1 }, tol: 1e-9 });
  assert.equal(bis24.onLocus, true);
  assert.equal(bis24.perpSlopeFrac, '1/3');
  approx(3 - 3 * 2 + 3, 0, 1e-9);
  assert.equal(QUIZ_BANK.find((q) => q.id === 'q24_dse_2013_p2_q24')?.ans, 0);
});

// MAT-070: V3.1 independent SSOT verification of Paper 1 long questions lq1-lq4
defineTest('MAT-070', 'SSOT engine verifies lq1 (1:1), lq2 (HK=10), lq3 (ONQR=276), and lq4 (r=4, I(8,4))', () => {
  // lq1: 2012 P1 Q14: L: x - 3y - 3 = 0, ell: x - 3y - 9 = 0 => midline x - 3y - 6 = 0 passes through Q(6,0)
  const lq1 = evaluateLocus('midline', { x: 6, y: 0 }, {
    L1: { A: 1, B: -3, C: -3 },
    L2: { A: 1, B: -3, C: -9 },
    tol: 1e-9,
  });
  assert.equal(lq1.valid, true);
  assert.equal(lq1.onLocus, true);

  // lq2: 2016 P1 Q10: A(5,7), B(13,1) -> 4x - 3y - 24 = 0, H(6,0), K(0,-8), HK=10, C=10pi>30
  const lq2 = evaluateLocus('bisector', { x: 6, y: 0 }, { A: { x: 5, y: 7 }, B: { x: 13, y: 1 }, tol: 1e-9 });
  assert.equal(lq2.onLocus, true);
  const hk = Math.hypot(6 - 0, 0 - (-8));
  approx(hk, 10, 1e-9);
  assert.ok(Math.PI * hk > 30);

  // lq3: 2025 P1 Q13: M(36,0), N(0,24), Q(18,12), R(10,0), area ONQR = 276
  const lq3 = evaluateLocus('bisector', { x: 10, y: 0 }, { A: { x: 36, y: 0 }, B: { x: 0, y: 24 }, tol: 1e-9 });
  assert.equal(lq3.onLocus, true);
  const areaONQR = 0.5 * 36 * 24 - 0.5 * (36 - 10) * 12;
  approx(areaONQR, 276, 1e-9);

  // lq4: 2019 P1 Q17: O(0,0), K(14,0), H(9,12) -> r=4, I(8,4), Gamma 8x - y - 60 = 0
  const tri = analyzeTriangleCentres({ x: 0, y: 0 }, { x: 14, y: 0 }, { x: 9, y: 12 });
  assert.equal(tri.valid, true);
  approx(tri.r, 4, 1e-9);
  approx(tri.I.x, 8, 1e-9);
  approx(tri.I.y, 4, 1e-9);
  approx(8 * tri.I.x - tri.I.y - 60, 0, 1e-9);
  approx(8 * 9 - 12 - 60, 0, 1e-9);
});

// MAT-071: V3.1 independent SSOT verification of lq5_parabola_classic
defineTest('MAT-071', 'SSOT engine verifies lq5_parabola_classic d(C, AB) = 8 with foot (4.8, 5.4)', () => {
  const f = footOfPerpendicular({ x: 0, y: -1 }, { x: 8, y: 3 }, { x: 0, y: 9 });
  assert.equal(f.valid, true);
  approx(f.dist, 8, 1e-9);
  approx(f.x, 4.8, 1e-9);
  approx(f.y, 5.4, 1e-9);
});

// MAT-072: V3.1 STATION_NOTES, LONG_QUESTIONS & QUESTION_FIGURE_IDS integrity
defineTest('MAT-072', 'STATION_NOTES (s0-s6), LONG_QUESTIONS (4), and 5 bilingual SVG figures validate', () => {
  for (let i = 0; i < 7; i++) {
    const sid = `s${i}`;
    assert.ok(STATION_NOTES[sid]?.title?.zh && STATION_NOTES[sid]?.title?.en, `Missing ${sid} bilingual title`);
  }
  assert.equal(LONG_QUESTIONS.length, 4);
  assert.equal(QUESTION_FIGURE_IDS.length, 5);
  for (const lq of LONG_QUESTIONS) {
    assert.ok(QUESTION_FIGURE_IDS.includes(lq.figureId), `${lq.id} unknown figureId`);
    assert.ok(lq.label?.zh && lq.label?.en && lq.steps?.zh?.length >= 1 && lq.steps?.en?.length >= 1);
  }
  for (const fid of QUESTION_FIGURE_IDS) {
    const zh = renderQuestionFigure(fid, 'zh');
    const en = renderQuestionFigure(fid, 'en');
    assert.ok(zh.svg.includes('<svg') && zh.svg.includes('role="img"') && zh.svg.includes('aria-label="'));
    assert.ok(en.svg.includes('<svg') && en.svg.includes('role="img"') && en.svg.includes('aria-label="'));
  }
});

// MAT-073: Hotfix guard — cleanZero export, static M.* audit, exhaustive 10-scene render/telemetry sweep, and S3 delta formatting
defineTest('MAT-073', 'cleanZero export, static M.* import audit, exhaustive 7-scene sweep & S3 line classification telemetry', () => {
  assert.equal(Object.is(cleanZero(-0), 0), true, 'cleanZero(-0) must return +0');
  assert.equal(Object.is(cleanZero(0), 0), true, 'cleanZero(0) must return +0');
  const srcDir = path.resolve(__dirname, '../src');
  const mKeys = new Set(Object.keys(MathEngineNS));
  for (const fname of fs.readdirSync(srcDir).filter((f) => f.endsWith('.js'))) {
    const txt = fs.readFileSync(path.join(srcDir, fname), 'utf8');
    if (!txt.includes("import * as M from './mathEngine.js'")) continue;
    for (const match of txt.matchAll(/\bM\.([A-Za-z0-9_]+)/g)) {
      assert.ok(mKeys.has(match[1]), `Unexported M.${match[1]} referenced in src/${fname}`);
    }
  }
  const stub = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    fillText() {}, strokeText() {}, rect() {}, fillRect() {}, clearRect() {}, strokeRect() {},
    clip() {}, arc() {}, arcTo() {}, closePath() {}, setLineDash() {}, translate() {}, rotate() {}, scale() {},
    setTransform() {}, createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    quadraticCurveTo() {}, bezierCurveTo() {}, ellipse() {}, roundRect() {},
    measureText: (s) => ({ width: String(s || '').length * 7 }),
  };
  let sweepCount = 0;
  const runState = (sc, st) => {
    for (const lang of ['zh', 'en']) {
      for (const teacherMode of [false, true]) {
        sweepCount++;
        sc.getTelemetry(st, lang, { teacherMode });
        sc.render(stub, 960, 480, st, 1.5, lang, { teacherMode, showInfo: true, loopFrac: 0.35 });
        resolveLabSubtitle(sc.id, st, lang, { teacherMode });
        resolveTutorCue(sc.id, st, lang, sc._p || null, { handles: sc._handles || [] });
      }
    }
  };
  for (const sc of SCENES) {
    runState(sc, sc.init());
    for (const pr of (sc.scenarios || [])) {
      runState(sc, { ...sc.init(), ...(pr.vals || {}), activePreset: pr.id });
    }
  }
  assert.ok(sweepCount >= 120, `Expected comprehensive V5.0 sweep count, got ${sweepCount}`);
  const s3 = SCENES[3];
  const tInt = s3.getTelemetry({ ...s3.init(), phase: 'intersect', m1: 1, c1: 1, m2: -0.5, c2: 4 }, 'en').map((x) => x.t).join(' | ');
  assert.ok(tInt.includes('(2, 3)'), `Unexpected S3 intersection telemetry: ${tInt}`);
});

// MAT-074: formatGeneralCircle handles k = 0 degenerate linear & negative leading coeffs cleanly
defineTest('MAT-074', 'formatGeneralCircle k=0 degenerate linear & negative leading coeffs', () => {
  const k0 = formatGeneralCircle(0, -4, -6, -4);
  assert.ok(!k0.includes('x²') && !k0.includes('y²'), `k=0 must not emit x²/y²: ${k0}`);
  assert.equal(k0, '2x + 3y + 2 = 0', `Unexpected reduced k=0 linear eq: ${k0}`);

  const k0Const = formatGeneralCircle(0, 0, 0, 5);
  assert.equal(k0Const, '無軌跡（0 ≠ 5）');
  const k0Zero = formatGeneralCircle(0, 0, 0, 0);
  assert.equal(k0Zero, '0 = 0');

  const kNeg1 = formatGeneralCircle(-1, 2, -4, 1);
  assert.ok(kNeg1.startsWith('−x² − y²'), `Expected −x² − y² prefix for k=-1: ${kNeg1}`);
  const kNeg2 = formatGeneralCircle(-2, 4, 6, -8);
  assert.ok(kNeg2.startsWith('−2x² − 2y²'), `Expected −2x² − 2y² prefix for k=-2: ${kNeg2}`);
});

// MAT-075: reduceLinearCoeffs & coincident reference line wholePlane guards in evaluateLocus
defineTest('MAT-075', 'reduceLinearCoeffs, reduced locus equations & coincident wholePlane guards', () => {
  const red = reduceLinearCoeffs(6, 4, -26);
  assert.equal(red.A, 3);
  assert.equal(red.B, 2);
  assert.equal(red.C, -13);

  const bis = evaluateLocus('bisector', { x: 3, y: 2 }, { A: { x: 0, y: 0 }, B: { x: 6, y: 4 } });
  assert.equal(bis.valid, true);
  assert.equal(bis.line.A, 3);
  assert.equal(bis.line.B, 2);
  assert.equal(bis.line.C, -13);

  const mid = evaluateLocus('midline', { x: 0, y: 3 }, { L1: { A: 0, B: 1, C: 0 }, L2: { A: 0, B: 1, C: -6 } });
  assert.equal(mid.valid, true);
  assert.equal(mid.line.B, 1);
  assert.equal(mid.line.C, -3);

  const ang = evaluateLocus('angle', { x: 3, y: 3 }, { L1: { A: 3, B: -4, C: 0 }, L2: { A: 4, B: 3, C: 0 } });
  assert.equal(ang.valid, true);
  assert.equal(ang.lines.length, 2);
  assert.ok(Math.abs(ang.lines[0].A) === 7 || Math.abs(ang.lines[0].A) === 1, `Expected reduced angle bisector coeffs: ${JSON.stringify(ang.lines)}`);

  const midCoin = evaluateLocus('midline', { x: 1, y: 2 }, { L1: { A: 0, B: 1, C: -4 }, L2: { A: 0, B: 2, C: -8 } });
  assert.equal(midCoin.wholePlane, true);
  assert.equal(midCoin.reason, 'coincident_reference_lines');

  const angCoin = evaluateLocus('angle', { x: 1, y: 2 }, { L1: { A: 1, B: -1, C: 2 }, L2: { A: 2, B: -2, C: 4 } });
  assert.equal(angCoin.wholePlane, true);
  assert.equal(angCoin.reason, 'coincident_reference_lines');
});

// MAT-076: Storage schema v4 lang persistence & v2/v3 legacy key backward compatibility
defineTest('MAT-076', 'stateManager storage v5 lang migration without colliding retired 10-station indices', () => {
  assert.equal(STORAGE_KEY, 'uniplus_mathsmap_v5_progress');
  assert.equal(STORAGE_SCHEMA_VERSION, 5);
  const store = new Map();
  const prevDesc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); },
    },
  });
  try {
    clearProgress();
    assert.equal(loadProgress(['s0'], 20), null);
    assert.equal(saveProgress({ s0: 'visited' }, [1, null], { lang: 'en' }), true);
    const loaded1 = loadProgress(['s0'], 2);
    assert.equal(loaded1.version, 5);
    assert.equal(loaded1.lang, 'en');
    assert.equal(loaded1.mastery.s0, 'visited');
    assert.equal(loaded1.quizAnswers[0], 1);

    // Migrates lang from v4 key while resetting mastery/quizAnswers cleanly
    store.delete(STORAGE_KEY);
    store.set('uniplus_mathsmap_v4_progress', JSON.stringify({ version: 4, lang: 'en', mastery: { s0: 'mastered' }, quizAnswers: [3] }));
    const loadedV4 = loadProgress(['s0'], 2);
    assert.equal(loadedV4.lang, 'en');
    assert.deepEqual(loadedV4.mastery, {});
    assert.equal(loadedV4.quizAnswers[0], null);
  } finally {
    if (prevDesc) Object.defineProperty(globalThis, 'localStorage', prevDesc);
    else delete globalThis.localStorage;
  }
});

// MAT-077: Apollonius circle PA = k·PB exact fractions & smooth collapse at k = 1
defineTest('MAT-077', 'evaluateLocus apollonius PA = k·PB exact centre/r² & k=1 bisector collapse', () => {
  const A = { x: 2, y: 0 };
  const B = { x: 1, y: 5 };
  const apo = evaluateLocus('apollonius', { x: 2, y: 0 }, { A, B, k: 2 });
  assert.equal(apo.valid, true);
  assert.equal(apo.shape, 'circle');
  assert.equal(apo.isPerpBisector, false);
  approx(apo.center.x, 2 / 3, 1e-12);
  approx(apo.center.y, 20 / 3, 1e-12);
  approx(apo.r2, 104 / 9, 1e-12);
  assert.ok(apo.stdFracEq.includes('2/3') && apo.stdFracEq.includes('20/3') && apo.stdFracEq.includes('104/9'), `Unexpected stdFracEq: ${apo.stdFracEq}`);

  // Verify a point on the Apollonius circle has PA = 2·PB
  const testPt = { x: apo.center.x + apo.r, y: apo.center.y };
  const apoOn = evaluateLocus('apollonius', testPt, { A, B, k: 2 });
  assert.equal(apoOn.onLocus, true);
  approx(apoOn.PA, 2 * apoOn.PB, 1e-10);

  // Smooth collapse to perpendicular bisector at k = 1
  const bis = evaluateLocus('apollonius', { x: 4, y: 3 }, { A, B, k: 1 });
  assert.equal(bis.valid, true);
  assert.equal(bis.shape, 'line');
  assert.equal(bis.isPerpBisector, true);
  assert.equal(bis.onLocus, true);
  assert.equal(bis.line.label, 'x − 5y + 11 = 0');

  // Guard nonpositive ratio k <= 0
  const badK = evaluateLocus('apollonius', { x: 0, y: 0 }, { A, B, k: 0 });
  assert.equal(badK.valid, false);
  assert.equal(badK.reason, 'nonpositive_ratio');
});

// MAT-078: V4.0 deep-link ?beat=<1-based>, ?still=1, locusRatio & showAlgProof
defineTest('MAT-078', 'parseDeepLink supports ?beat=1-based, ?still=1, locusRatio & showAlgProof', () => {
  const parsed = parseDeepLink('?s=6&beat=2&still=1&locusRatio=2&showAlgProof=1', '', 10);
  assert.equal(parsed.sceneIdx, 6);
  assert.equal(parsed.beatIdx, 1);
  assert.equal(parsed.paused, true);
  assert.equal(parsed.stateOverrides.locusRatio, 2);
  assert.equal(parsed.stateOverrides.showAlgProof, true);

  // Clamp out-of-range locusRatio to [0.5, 3]
  const clamped = parseDeepLink('?s=6&mode=apollonius&locusRatio=9', '', 10);
  assert.equal(clamped.stateOverrides.mode, 'apollonius');
  assert.equal(clamped.stateOverrides.locusRatio, 3);
  const clampedLow = parseDeepLink('?s=6&locusRatio=0.1', '', 10);
  assert.equal(clampedLow.stateOverrides.locusRatio, 0.5);
});

// MAT-079: V4.0 12 Verified DSE Locus Cards (6/4/1/1) & 10-Station Teacher Handbook
defineTest('MAT-079', 'DSE_LOCUS_CARDS (12, 6/4/1/1) & TEACHER_HANDBOOK s0–s6 bilingual integrity', () => {
  assert.equal(DSE_LOCUS_CARDS.length, 12);
  const famCounts = { bisector: 0, circle: 0, angle: 0, mid: 0 };
  for (const c of DSE_LOCUS_CARDS) {
    assert.ok(Object.prototype.hasOwnProperty.call(famCounts, c.fam), `Unknown card fam: ${c.fam}`);
    famCounts[c.fam]++;
    assert.ok(c.cond?.zh && c.cond?.en && c.answer?.zh && c.answer?.en);
    assert.ok(c.steps?.zh?.length >= 1 && c.steps?.en?.length >= 1);
    assert.ok(c.source?.zh && c.source?.en && c.teacher?.zh && c.teacher?.en);
  }
  assert.deepEqual(famCounts, { bisector: 6, circle: 4, angle: 1, mid: 1 });
  for (let i = 0; i < 7; i++) {
    const sid = `s${i}`;
    const hb = TEACHER_HANDBOOK[sid];
    assert.ok(hb, `Missing TEACHER_HANDBOOK.${sid}`);
    assert.ok(hb.flow.length >= 3, `TEACHER_HANDBOOK.${sid}.flow < 3`);
    assert.ok(hb.board.length > 10, `TEACHER_HANDBOOK.${sid}.board empty`);
    assert.equal(hb.exits.length, 3, `TEACHER_HANDBOOK.${sid}.exits !== 3`);
    assert.ok(getTeacherCue(sid, 0, {}, 'zh').length > 4);
    assert.ok(getTeacherCue(sid, 0, {}, 'en').length > 4);
  }
});

// MAT-080: Tightened locus onLocus checks (bisector distToLine, Apollonius ratioDiff & exact presets)
defineTest('MAT-080', 'evaluateLocus rejects off-locus points and accepts exact bisector/Apollonius/angle points', () => {
  // User bug screenshot case: A(0,0), B(6,0), P(3.29, 6.62) must NOT be marked onLocus
  const offBis = evaluateLocus('bisector', { x: 3.29, y: 6.62 }, { A: { x: 0, y: 0 }, B: { x: 6, y: 0 }, tol: 0.02 });
  assert.equal(offBis.valid, true);
  assert.equal(offBis.onLocus, false);
  approx(offBis.distToLine, 0.29, 1e-9, 'distToLine for (3.29, 6.62) to x = 3');

  const offBisDefault = evaluateLocus('bisector', { x: 3.29, y: 6.62 }, { A: { x: 0, y: 0 }, B: { x: 6, y: 0 } });
  assert.equal(offBisDefault.onLocus, false, 'default tol must reject (3.29, 6.62)');

  const onBis = evaluateLocus('bisector', { x: 3, y: 6.62 }, { A: { x: 0, y: 0 }, B: { x: 6, y: 0 }, tol: 0.02 });
  assert.equal(onBis.valid, true);
  assert.equal(onBis.onLocus, true);
  approx(onBis.distToLine, 0, 1e-12, 'distToLine for exact (3, 6.62)');

  // Apollonius k=2: old (3.8, 7.5) rejected, exact (4, 6) accepted
  const A = { x: 2, y: 0 };
  const B = { x: 1, y: 5 };
  const offApo = evaluateLocus('apollonius', { x: 3.8, y: 7.5 }, { A, B, k: 2, tol: 0.02 });
  assert.equal(offApo.valid, true);
  assert.equal(offApo.onLocus, false);
  assert.ok(offApo.ratioDiff > 0.02, 'off-locus Apollonius ratioDiff must exceed tol');

  const onApo = evaluateLocus('apollonius', { x: 4, y: 6 }, { A, B, k: 2, tol: 0.02 });
  assert.equal(onApo.valid, true);
  assert.equal(onApo.onLocus, true);
  approx(onApo.ratio, 2, 1e-12, 'exact Apollonius k=2 ratio');

  // Apollonius k=0.5 exact (3, 5/3)
  const onApoHalf = evaluateLocus('apollonius', { x: 3, y: 5 / 3 }, { A, B, k: 0.5, tol: 0.02 });
  assert.equal(onApoHalf.valid, true);
  assert.equal(onApoHalf.onLocus, true);
  approx(onApoHalf.ratio, 0.5, 1e-12, 'exact Apollonius k=0.5 ratio');
});

// MAT-081: Widescreen 1:1 viewport math, zoom/pan aspect invariance, cursor anchor & fit/clip
defineTest('MAT-081', 'Viewport helpers maintain widescreen sx === sy, anchor zoom invariance, fit & clip detection', () => {
  const area = { x: 74, y: 70, w: 720, h: 320 };
  const base = computeBaseViewport(-7, 7, -7, 7, area, true);
  assert.ok(base.x0 <= -7 && base.x1 >= 7 && base.y0 <= -7 && base.y1 >= 7, 'requested box inside base viewport');
  approx(area.w / (base.x1 - base.x0), area.h / (base.y1 - base.y0), 1e-9, 'widescreen base sx === sy');
  assert.ok(base.x1 - base.x0 > base.y1 - base.y0, 'world X expands to fill wide rectangle');

  for (const z of [VIEW_MIN_ZOOM, 0.5, 1, 1.8, 3.5, VIEW_MAX_ZOOM]) {
    const tr = applyViewportTransform(base, { zoom: z, panX: 2.3, panY: -1.7 });
    approx(area.w / (tr.x1 - tr.x0), area.h / (tr.y1 - tr.y0), 1e-9, `zoom=${z} keeps sx === sy`);
  }
  assert.equal(normalizeView({ zoom: 0.01 }).zoom, VIEW_MIN_ZOOM);
  assert.equal(normalizeView({ zoom: 99 }).zoom, VIEW_MAX_ZOOM);

  const stub = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, fillText() {}, fill() {}, rect() {}, clip() {}, arcTo() {},
    closePath() {},
    measureText: () => ({ width: 20 }),
  };
  const plot0 = new Plot(stub, 1280, 450, -7, 7, -7, 7, { square: true, reserveRight: 290, view: { zoom: 1.4, panX: 1, panY: -0.5 } });
  const qx = plot0.a.x + plot0.a.w * 0.73;
  const qy = plot0.a.y + plot0.a.h * 0.29;
  const wxBefore = plot0.invX(qx);
  const wyBefore = plot0.invY(qy);
  const nextV = zoomViewAtPoint(plot0, { zoom: 1.4, panX: 1, panY: -0.5 }, 1.6, qx, qy);
  const plot1 = new Plot(stub, 1280, 450, -7, 7, -7, 7, { square: true, reserveRight: 290, view: nextV });
  approx(plot1.invX(qx), wxBefore, 1e-9, 'cursor-anchor world X invariant');
  approx(plot1.invY(qy), wyBefore, 1e-9, 'cursor-anchor world Y invariant');

  // Zoomed-in circle r=5.5 clips; computeFitView restores full visibility
  const circleBounds = { x0: -5.5, x1: 5.5, y0: -5.5, y1: 5.5 };
  const plotZoomed = new Plot(stub, 1280, 450, -7, 7, -7, 7, { square: true, reserveRight: 290, view: { zoom: 2.2, panX: 0, panY: 0 } });
  assert.equal(isContentClipped(plotZoomed, circleBounds), true, 'zoom=2.2 must clip r=5.5');
  const fitV = computeFitView(plotZoomed, circleBounds, 0.14);
  const plotFit = new Plot(stub, 1280, 450, -7, 7, -7, 7, { square: true, reserveRight: 290, view: fitV });
  assert.equal(isContentClipped(plotFit, circleBounds), false, 'fit view must include entire r=5.5 circle');
  approx(plotFit.sx, plotFit.sy, 1e-9, 'fit view preserves equal aspect');
});

// MAT-082: S0-S8 export valid getContentBounds(st) & bilingual zoom UI_TEXT keys
defineTest('MAT-082', 'All 7 V5.0 stations provide finite getContentBounds and UI_TEXT has matching bilingual zoom keys', () => {
  assert.equal(SCENES.length, 7);
  for (const sc of SCENES) {
    assert.equal(typeof sc.getContentBounds, 'function', `${sc.id} missing getContentBounds`);
    const b = sc.getContentBounds(sc.init());
    assert.ok([b.x0, b.x1, b.y0, b.y1].every(Number.isFinite), `${sc.id} bounds contain non-finite value`);
    assert.ok(b.x0 < b.x1 && b.y0 < b.y1, `${sc.id} invalid bounds order: ${JSON.stringify(b)}`);
  }
  const zoomKeys = ['zoomOut', 'zoomIn', 'zoomReset', 'zoomFit', 'zoomGroupAria', 'zoomFitTip', 'zoomResetTip'];
  for (const k of zoomKeys) {
    assert.ok(typeof UI_TEXT.zh[k] === 'string' && UI_TEXT.zh[k].length > 0, `UI_TEXT.zh missing ${k}`);
    assert.ok(typeof UI_TEXT.en[k] === 'string' && UI_TEXT.en[k].length > 0, `UI_TEXT.en missing ${k}`);
  }
});

// MAT-083: sampleLocusKineticPose covers all 8 S6 sub-modes + kinetic Plot primitives
defineTest('MAT-083', 'sampleLocusKineticPose validates all 8 sub-modes & Plot kinetic primitives run cleanly', () => {
  const us = [0.05, 0.25, 0.45, 0.65, 0.85];
  const bounds = { x0: -3, x1: 10, y0: -4, y1: 9 };
  const cases = [
    { name: 'bisector', mode: 'bisector', cfg: { A: { x: 2, y: 0 }, B: { x: 1, y: 5 }, tol: 0.02 } },
    { name: 'apollonius_k2', mode: 'apollonius', cfg: { A: { x: 2, y: 0 }, B: { x: 1, y: 5 }, k: 2, tol: 0.02 }, bounds: { x0: -3, x1: 7, y0: -1, y1: 11 } },
    { name: 'apollonius_k1', mode: 'apollonius', cfg: { A: { x: 2, y: 0 }, B: { x: 1, y: 5 }, k: 1, tol: 0.02 }, bounds: { x0: -3, x1: 7, y0: -1, y1: 11 } },
    { name: 'circle', mode: 'circle', cfg: { A: { x: 0, y: 0 }, r: 3, tol: 0.02 }, bounds: { x0: -7, x1: 7, y0: -7, y1: 7 } },
    { name: 'diameter', mode: 'diameter', cfg: { A: { x: 0, y: 2 }, B: { x: 6, y: 2 }, tol: 0.02 } },
    { name: 'parallel', mode: 'parallel', cfg: { L: { A: 0, B: 1, C: -2 }, d: 2, tol: 0.02 } },
    { name: 'midline', mode: 'midline', cfg: { L1: { A: 0.5, B: -1, C: 5 }, L2: { A: 0.5, B: -1, C: -1 }, tol: 0.02 } },
    { name: 'parabola_up', mode: 'parabola', cfg: { focus: { x: 3, y: 4 }, dirK: 0, tol: 0.02 } },
    { name: 'parabola_down', mode: 'parabola', cfg: { focus: { x: 3, y: 1 }, dirK: 5, tol: 0.02 } },
    { name: 'angle', mode: 'angle', cfg: { L1: { A: 0, B: 1, C: 0 }, L2: { A: 1, B: 0, C: 0 }, tol: 0.02 } },
  ];

  for (const tc of cases) {
    const poses = us.map((u) => sampleLocusKineticPose(tc.mode, tc.cfg, u, tc.bounds || bounds));
    for (let i = 0; i < poses.length; i++) {
      const pose = poses[i];
      assert.equal(pose.valid, true, `${tc.name}@${us[i]} invalid`);
      assert.ok(Number.isFinite(pose.P.x) && Number.isFinite(pose.P.y), `${tc.name}@${us[i]} non-finite P`);
      assert.ok(typeof pose.conditionText === 'string' && pose.conditionText.length > 0, `${tc.name} missing conditionText`);
      assert.equal(pose.ev.valid, true, `${tc.name}@${us[i]} ev invalid`);
      if (!(tc.mode === 'diameter' && pose.nearEndpoint)) {
        assert.equal(pose.ev.onLocus, true, `${tc.name}@${us[i]} not onLocus: ${JSON.stringify(pose.ev)}`);
      }
    }
    if (tc.name === 'bisector') {
      const midX = 1.5;
      assert.ok(poses.some((p) => p.P.x < midX) && poses.some((p) => p.P.x > midX), 'bisector must cross both sides of midpoint M');
    }
    if (tc.name === 'apollonius_k1') {
      assert.equal(poses[0].isPerpBisector, true, 'apollonius k=1 must collapse to perp bisector');
    }
    if (tc.name === 'parallel' || tc.name === 'angle') {
      assert.equal(poses[1].branchIdx, 0, `${tc.name}@0.25 must be branch 0`);
      assert.equal(poses[3].branchIdx, 1, `${tc.name}@0.65 must be branch 1`);
    }
  }

  // Test kinetic Plot primitives cleanly on minimal canvas stub
  const stub = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, fillText() {}, fill() {}, rect() {}, clip() {}, arcTo() {},
    closePath() {}, arc() {}, setLineDash() {},
    measureText: () => ({ width: 48 }),
  };
  const pl = new Plot(stub, 960, 450, -7, 7, -7, 7, { square: true, reserveRight: 290 });
  pl.arc(0, 0, 4, '#ffd58a', { startAngle: -1.1, sweepAngle: Math.PI * 1.2, w: 3, glow: 8 });
  pl.seg(0, 0, 4, 4, '#ffd58a', { progress: 0.6, w: 3, glow: 8 });
  pl.kineticDot(2, 2, { label: 'P' });
  pl.kineticDot(0, 2, { hollow: true, label: 'P (≠A,B)' });
  const pill = drawConditionPill(stub, 'PA = PB', pl.a, { compact: false });
  assert.ok(pill && pill.x >= pl.a.x && pill.y >= pl.a.y && pill.x + pill.w <= pl.a.x + pl.a.w, 'condition pill must clamp inside plot area');
});

// MAT-084: samplePerpKineticPose covers S2 perp (trap + 90 lock, m1=0, m1=1, hvPair), twopoint, and mc
defineTest('MAT-084', 'samplePerpKineticPose validates S2 perp dial, sign-flip trap, special m1, hvPair, twopoint, and mc', () => {
  const trap = samplePerpKineticPose('perp', { m1: 0.5, hvPair: false }, 0.24);
  assert.equal(trap.valid, true);
  assert.equal(trap.atTrap, true, 'u=0.24 must dwell at sign-flip trap m2=-m1');
  assert.equal(trap.isPerp, false);
  approx(trap.m2, -0.5, 1e-6);

  const lock = samplePerpKineticPose('perp', { m1: 0.5, hvPair: false }, 0.70);
  assert.equal(lock.valid, true);
  assert.equal(lock.isPerp, true, 'u=0.70 must lock at perpendicular');
  approx(lock.prod, -1, 1e-6);
  approx(lock.angleDeg, 90, 1e-4);

  const startTrap = samplePerpKineticPose('perp', { m1: 0.5, hvPair: false, startAtTrap: true }, 0.0);
  assert.equal(startTrap.atTrap, true, 'startAtTrap must start directly at trap on u=0');

  const m0 = samplePerpKineticPose('perp', { m1: 0, hvPair: false }, 0.65);
  assert.equal(m0.valid, true);
  assert.equal(m0.m2, null, 'm1=0 perp must be vertical (m2=null)');
  assert.equal(m0.isPerp, true);

  const m1One = samplePerpKineticPose('perp', { m1: 1, hvPair: false }, 0.65);
  assert.equal(m1One.valid, true);
  assert.equal(m1One.isPerp, true);
  assert.equal(m1One.atTrap, false, 'm1=1 has no distinct sign-flip trap');
  approx(m1One.prod, -1, 1e-6);

  const hv0 = samplePerpKineticPose('perp', { hvPair: true }, 0.2);
  const hv1 = samplePerpKineticPose('perp', { hvPair: true }, 0.85);
  assert.equal(hv0.locked, false);
  assert.equal(hv1.locked, true);

  const tp0 = samplePerpKineticPose('twopoint', { P1: { x: -2, y: 1 }, P2: { x: 4, y: 4 } }, 0.3);
  const tp1 = samplePerpKineticPose('twopoint', { P1: { x: -2, y: 1 }, P2: { x: 4, y: 4 } }, 0.85);
  assert.equal(tp0.valid, true);
  assert.equal(tp0.perpLocked, false);
  assert.equal(tp1.perpLocked, true);

  const mc = samplePerpKineticPose('mc', { m: 60, c: 400 }, 0.5);
  assert.equal(mc.valid, true);
  approx(mc.P.y, 60 * mc.P.x + 400, 1e-6);
});

// MAT-085: sampleCircleKineticPose covers S7 chord2017, tangent2024, line slope/vertical, and general 4 states
defineTest('MAT-085', 'sampleCircleKineticPose validates chord2017, tangent2024, line tangency dwell, and general states', () => {
  for (const u of [0.0, 0.25, 0.5, 0.75, 0.95]) {
    const ch = sampleCircleKineticPose('cross', { crossKind: 'chord2017', chordAngA: 0.45, chordAngB: 2.35 }, u);
    assert.equal(ch.valid, true, `chord2017@${u} invalid`);
    assert.equal(ch.bisectorPassesG, true, `chord2017@${u} bisector must pass G(3,2)`);

    const tg = sampleCircleKineticPose('cross', { crossKind: 'tangent2024', extUx: 10, extUy: 4 }, u);
    assert.equal(tg.valid, true, `tangent2024@${u} invalid`);
    assert.equal(tg.tan.valid, true);
    const uv = Math.hypot(tg.U.x - tg.tan.V.x, tg.U.y - tg.tan.V.y);
    const uw = Math.hypot(tg.U.x - tg.tan.W.x, tg.U.y - tg.tan.W.y);
    approx(uv, uw, 1e-6, `tangent2024@${u} UV must equal UW`);
  }

  const tg0 = sampleCircleKineticPose('cross', { crossKind: 'tangent2024', extUx: 10, extUy: 4 }, 0);
  approx(tg0.U.x, 10, 1e-6);
  approx(tg0.U.y, 4, 1e-6);

  const lnExt = sampleCircleKineticPose('line', { lineKind: 'slope', lineM: 1, lineB: 3 }, 0.0);
  const lnTan = sampleCircleKineticPose('line', { lineKind: 'slope', lineM: 1, lineB: 3 }, 0.45);
  const lnSec = sampleCircleKineticPose('line', { lineKind: 'slope', lineM: 1, lineB: 3 }, 0.78);
  assert.equal(lnExt.res.relation, 'exterior');
  assert.equal(lnTan.atTangent, true);
  assert.equal(lnSec.res.relation, 'secant');

  const vtTan = sampleCircleKineticPose('line', { lineKind: 'vertical', xVert: 5 }, 0.45);
  assert.equal(vtTan.atTangent, true);
  approx(vtTan.xVert, 5, 1e-6);

  assert.equal(sampleCircleKineticPose('general', { D: -6, E: -8, F: 0, leadCoeff: 1 }, 0.25).status, 'real_circle');
  assert.equal(sampleCircleKineticPose('general', { D: -6, E: -8, F: 25, leadCoeff: 1 }, 0.25).status, 'point_circle');
  assert.equal(sampleCircleKineticPose('general', { D: -6, E: -8, F: 29, leadCoeff: 1 }, 0.25).status, 'no_real_locus');
  assert.equal(sampleCircleKineticPose('general', { D: -4, E: -6, F: -4, leadCoeff: 0 }, 0.25).status, 'invalid');
});

// MAT-086: sampleCentresKineticPose + Plot.angleArc & Plot.longLine progress on minimal stub
defineTest('MAT-086', 'sampleCentresKineticPose covers swing/equilateral/2019/construct & Plot.angleArc/longLine progress', () => {
  const acuteBase = { ax: 0, ay: 0, bx: 7, by: 0, cx: 3, cy: 6.5, phase: 'free' };
  const sAc = sampleCentresKineticPose(acuteBase, 0.0);
  const sRt = sampleCentresKineticPose(acuteBase, 0.36);
  const sOb = sampleCentresKineticPose(acuteBase, 0.68);
  assert.equal(sAc.isAcute, true);
  assert.equal(sRt.atRight, true);
  assert.equal(sOb.isObtuse, true);
  assert.equal(sOb.t.outside.O, true);
  assert.equal(sOb.t.outside.H, true);
  assert.equal(sOb.t.outside.I, false);
  assert.equal(sOb.t.outside.G, false);

  const eq = sampleCentresKineticPose({ ax: 0, ay: 0, bx: 6, by: 0, cx: 3, cy: 3 * Math.sqrt(3), phase: 'free' }, 0.4);
  assert.equal(eq.mode, 'equilateral');
  assert.equal(eq.t.isEquilateral, true);

  const dse = sampleCentresKineticPose({ ax: 0, ay: 0, bx: 14, by: 0, cx: 9, cy: 12, show2019Bisector: true, phase: 'free' }, 0.6);
  assert.equal(dse.mode, 'dse2019');
  assert.equal(dse.bisectorReveal, 1);
  assert.equal(dse.radiusReveal, 1);
  assert.ok(dse.incircleSweep > 0);

  const con = sampleCentresKineticPose({ ...acuteBase, phase: 'construct', stepLocked: false }, 0.32);
  assert.equal(con.mode, 'construct');
  assert.ok(con.step >= 1 && con.step <= 7);
  assert.ok(con.stepProgress > 0 && con.stepProgress < 1, `expected mid-stroke progress, got ${con.stepProgress}`);

  const stub = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    stroke() {}, fillText() {}, fill() {}, rect() {}, clip() {}, arcTo() {},
    closePath() {}, arc() {}, setLineDash() {},
    measureText: () => ({ width: 32 }),
  };
  const pl = new Plot(stub, 960, 450, -6, 6, -6, 6, { square: true, reserveRight: 290 });
  pl.longLine(0, 1, 1, 0.5, '#ffd58a', { progress: 0.6, dash: [5, 5], glow: 8 });
  pl.longLine(0, 0, 1, 1, '#8ce2b0', { progress: 0.5, ray: true });
  pl.angleArc(0, 1, Math.atan(0.5), Math.atan(-0.5), 1.35, '#ff9c86', { fill: 'rgba(255,156,134,.16)', label: '53.1°' });
});

defineTest('MAT-087', 'parseMathRuns, toPlainMathText, formatPowerTerm, formatLogBase & sampleLogCurvePoint (V4.2)', () => {
  const runs = parseMathRuns('y = 2 · x^{2.5} + log_{10}(y)');
  assert.deepEqual(runs, [
    { text: 'y = 2 · x', script: null },
    { text: '2.5', script: 'sup' },
    { text: ' + log', script: null },
    { text: '10', script: 'sub' },
    { text: '(y)', script: null },
  ]);
  assert.deepEqual(parseMathRuns(''), []);
  assert.deepEqual(parseMathRuns('plain text'), [{ text: 'plain text', script: null }]);
  assert.equal(toPlainMathText('y = 2x^{2}'), 'y = 2x²');
  assert.equal(toPlainMathText('log_{10}(y)'), 'log₁₀(y)');
  assert.equal(toPlainMathText('y = 2x^{2.5}'), 'y = 2x^(2.5)');
  assert.equal(formatPowerTerm(2, 2, { dot: true }), '2 · x^{2}');
  assert.equal(formatPowerTerm(2, 2.5), '2x^{2.5}');
  assert.equal(formatLogBase(10), 'log_{10}');
  assert.equal(formatLogBase(2), 'log_{2}');

  // Linear, semilog, semilog_x, and loglog curve sampling
  const pLin = sampleLogCurvePoint('power', 10, 'lin', 'lin', { k: 2, n: 2 }, 3);
  assert.equal(pLin.valid, true);
  assert.equal(pLin.v, 18);

  const pSemi = sampleLogCurvePoint('power', 10, 'lin', 'log', { k: 2, n: 2 }, 3);
  assert.equal(pSemi.valid, true);
  assert.ok(Math.abs(pSemi.v - Math.log10(18)) < 1e-12);
  const pSemiMid = sampleLogCurvePoint('power', 10, 'lin', 'log', { k: 2, n: 2 }, 5);
  const pSemiEnd = sampleLogCurvePoint('power', 10, 'lin', 'log', { k: 2, n: 2 }, 9);
  const pSemiStart = sampleLogCurvePoint('power', 10, 'lin', 'log', { k: 2, n: 2 }, 1);
  // Concave up vs straight line? Actually log10(2x^2) vs x is concave DOWN (above chord)!
  const chordAt5 = pSemiStart.v + ((pSemiEnd.v - pSemiStart.v) * (5 - 1)) / (9 - 1);
  assert.ok(pSemiMid.v > chordAt5 + 0.1, `expected concave-down curve above chord, got ${pSemiMid.v} vs ${chordAt5}`);

  const pLogLog = sampleLogCurvePoint('power', 10, 'log', 'log', { k: 2, n: 2.5 }, Math.log10(4));
  assert.equal(pLogLog.valid, true);
  assert.ok(Math.abs(pLogLog.v - Math.log10(2 * Math.pow(4, 2.5))) < 1e-12);

  // Domain guards
  assert.equal(sampleLogCurvePoint('power', 10, 'lin', 'log', { k: 2, n: 2 }, 0).valid, false);
  assert.equal(sampleLogCurvePoint('power', 10, 'lin', 'log', { k: 2, n: 2 }, -1).valid, false);
  assert.equal(sampleLogCurvePoint('exp', 10, 'log', 'log', { k: 3, aBase: 2 }, 0.3).valid, true);
  assert.equal(sampleLogCurvePoint('exp', 1, 'lin', 'log', { k: 3, aBase: 2 }, 1).valid, false);
});

defineTest('MAT-088', 'V5.0 sliderCtrl keys & resolveTimelineNarration across all 7 stations', () => {
  const scenesSrc = fs.readFileSync(path.resolve(__dirname, '../src/scenes.js'), 'utf8');
  const calls = scenesSrc.match(/sliderCtrl\(\{[\s\S]{0,60}/g) || [];
  assert.ok(calls.length >= 15, `expected >= 15 sliderCtrl calls, found ${calls.length}`);
  for (const snippet of calls) {
    assert.ok(/sliderCtrl\(\{\s*(?:key:\s*'([^']+)'|key\b)/.test(snippet), `sliderCtrl missing key in: ${snippet}`);
  }
  const bareCaret = /[A-Za-z0-9\u4e00-\u9fff]\^(?!\{)/;
  for (const sc of SCENES) {
    for (const lang of ['zh', 'en']) {
      const msg = resolveTimelineNarration(sc.id, sc.init(), lang, { loopFrac: 0.35 });
      assert.ok(msg && msg.length >= 6, `empty narration ${sc.id} (${lang})`);
      assert.ok(!/\bNaN\b|\bundefined\b/.test(msg), `bad token in ${sc.id} (${lang}): ${msg}`);
      assert.ok(!bareCaret.test(msg), `bare ^ in ${sc.id} (${lang}): ${msg}`);
    }
  }
});

// MAT-089: V4.4 subtitle stability/quantization, √3 angle bisectors, locusMethod alias normalization, LQ markingPoints, Apollonius ZH hint
defineTest('MAT-089', 'V5.0 √3 bisectors, locusMethod aliases & 4 LQ markingPoints', () => {
  const ang60 = evaluateLocus('angle', { x: 1, y: 1 }, {
    L1: { A: 0, B: 1, C: 0 },
    L2: { A: Math.sqrt(3), B: -1, C: 0 },
  });
  assert.equal(ang60.valid, true);
  const angLbls = ang60.lines.map((l) => l.label).join(' | ');
  assert.ok(angLbls.includes('√3') && !angLbls.includes('0.866'), `Expected √3 surd labels at 60°, got: ${angLbls}`);
  assert.equal(parseDeepLink('?s=2&locusMethod=dist', '', 7).stateOverrides.locusMethod, 'dist');
  assert.equal(parseDeepLink('?s=2&locusMethod=algebra', '', 7).stateOverrides.locusMethod, 'dist');
  assert.equal(parseDeepLink('?s=2&locusMethod=geom', '', 7).stateOverrides.locusMethod, 'geo');
  assert.equal(LONG_QUESTIONS.length, 4);
  for (const lq of LONG_QUESTIONS) {
    assert.ok(Array.isArray(lq.markingPoints?.zh) && lq.markingPoints.zh.length >= 1, `missing zh markingPoints on ${lq.id}`);
    assert.ok(Array.isArray(lq.markingPoints?.en) && lq.markingPoints.en.length >= 1, `missing en markingPoints on ${lq.id}`);
  }
});

// MAT-090: V5.11 TOUR_TIMELINES define 7 mp3 Audio-Master stations (22 atomic match-cut cues/lang) synced to audio/manifest.json
defineTest('MAT-090', 'V5.11 TOUR_TIMELINES define 7 mp3 Audio-Master stations with 22 cues synced to audio/manifest.json & valid telemetry', () => {
  const audioManifestPath = path.resolve(__dirname, '../audio/manifest.json');
  const audioManifest = JSON.parse(fs.readFileSync(audioManifestPath, 'utf8'));
  const byTrackScene = new Map();
  for (const rec of (audioManifest.tracks || [])) {
    byTrackScene.set(`${rec.track}:${rec.sceneId}`, rec);
  }
  const bareCaret = /[A-Za-z0-9\u4e00-\u9fff]\^(?!\{)/;
  const bareLog = /\blog_(?!\{)(?:[A-Z0-9$])/;
  const expectedCounts = { s0: 4, s1: 3, s2: 3, s3: 3, s4: 3, s5: 3, s6: 3 };
  assert.equal(Object.keys(TOUR_TIMELINES).length, 7, 'TOUR_TIMELINES must define all 7 V5.11 stations');
  for (const sc of SCENES) {
    for (const lang of ['zh', 'en']) {
      const tl = getTourTimeline(sc.id, lang);
      const trackKey = lang === 'en' ? 'tour_en' : 'tour_zh';
      const rec = byTrackScene.get(`${trackKey}:${sc.id}`);
      assert.ok(rec, `Missing audio/manifest.json entry for ${trackKey}:${sc.id}`);
      assert.equal(tl.audioMode, 'mp3', `${sc.id}:${lang} must use mp3 Audio-Master mode`);
      assert.ok(tl.durationSec >= 15, `durationSec too short on ${sc.id}:${lang}`);
      approx(tl.durationSec, rec.durationSec, 0.02, `durationSec mismatch vs audio/manifest.json on ${sc.id}:${lang}`);
      assert.ok(Array.isArray(tl.cues) && tl.cues.length === expectedCounts[sc.id], `expected exactly ${expectedCounts[sc.id]} story cues on ${sc.id}:${lang}, got ${tl.cues?.length}`);
      assert.equal(tl.cues[0].tStart, 0, `first cue must start at 0 on ${sc.id}:${lang}`);
      approx(tl.cues[tl.cues.length - 1].tEnd, tl.durationSec, 0.01, `last cue must end at durationSec on ${sc.id}:${lang}`);
      const st = sc.init();
      for (let i = 0; i < tl.cues.length; i++) {
        const c = tl.cues[i];
        const mc = rec.cuesTiming && rec.cuesTiming[i];
        assert.ok(mc, `Missing cuesTiming[${i}] in audio/manifest.json for ${trackKey}:${sc.id}`);
        approx(c.tStart, mc.tStart, 0.02, `tStart mismatch vs manifest on ${sc.id}:${lang}[${i}]`);
        approx(c.tEnd, mc.tEnd, 0.02, `tEnd mismatch vs manifest on ${sc.id}:${lang}[${i}]`);
        assert.ok(c.tEnd > c.tStart, `non-positive cue duration on ${sc.id}:${lang}[${i}]`);
        if (c.tween) {
          assert.ok((c.tEnd - c.tStart) > (c.tweenDelay || 0) + (c.tweenDur || 0), `tween exceeds cue duration on ${sc.id}:${lang}[${i}]`);
        }
        if (i > 0) approx(c.tStart, tl.cues[i - 1].tEnd, 1e-6, `gap/overlap on ${sc.id}:${lang}[${i}]`);
        assert.ok(typeof c.subtitle === 'string' && c.subtitle.trim().length >= 8, `empty subtitle on ${sc.id}:${lang}[${i}]`);
        assert.ok(!/\bNaN\b|\bundefined\b/.test(c.subtitle.replace(/slope\s+(?:is\s+)?undefined/gi, '').replace(/undefined\s+slope/gi, '').replace(/angle\s+(?:is\s+)?undefined/gi, '')), `bad token in subtitle ${sc.id}:${lang}[${i}]`);
        assert.ok(!bareCaret.test(c.subtitle), `bare ^ in subtitle ${sc.id}:${lang}[${i}]`);
        assert.ok(!bareLog.test(c.subtitle), `bare log_ in subtitle ${sc.id}:${lang}[${i}]`);
        if (c.set && typeof c.set === 'object') Object.assign(st, c.set);
        const tele = sc.getTelemetry(st, lang, { teacherMode: false });
        assert.ok(Array.isArray(tele) && tele.length >= 1 && tele.length <= 3, `bad telemetry len on ${sc.id}:${lang}[${i}]`);
        const hit = getTourCueAtTime(sc.id, lang, (c.tStart + c.tEnd) / 2);
        assert.equal(hit.index, i, `getTourCueAtTime missed cue ${i} on ${sc.id}:${lang}`);
      }
    }
  }
  // V5.4 unified hero protagonist continuity: O(0,0),r=5 -> O(3,4),r=5 × right △ A(0,0), B(6,0), C(0,8)
  assert.deepEqual(
    { h: TOUR_TIMELINES.s0.zh.cues[2].set.circH, k: TOUR_TIMELINES.s0.zh.cues[2].set.circK, r: TOUR_TIMELINES.s0.zh.cues[2].set.circR },
    { h: 0, k: 0, r: 5 },
    's0[2] must expand radius to 5 at origin before shifting'
  );
  assert.deepEqual(
    { h: TOUR_TIMELINES.s0.zh.cues[3].set.circH, k: TOUR_TIMELINES.s0.zh.cues[3].set.circK, r: TOUR_TIMELINES.s0.zh.cues[3].set.circR },
    { h: 3, k: 4, r: 5 },
    's0[3] hero circle must be O(3,4), r=5'
  );
  const s1c0 = TOUR_TIMELINES.s1.zh.cues[0].set;
  assert.deepEqual({ x1: s1c0.x1, y1: s1c0.y1, x2: s1c0.x2, y2: s1c0.y2 }, { x1: 6, y1: 0, x2: 0, y2: 8 });
  assert.equal(Math.hypot(s1c0.x2 - s1c0.x1, s1c0.y2 - s1c0.y1), 10);
  const s2c0 = TOUR_TIMELINES.s2.zh.cues[0].set;
  assert.deepEqual({ mode: s2c0.mode, ax: s2c0.locusAx, ay: s2c0.locusAy, bx: s2c0.locusBx, by: s2c0.locusBy }, { mode: 'bisector', ax: 6, ay: 0, bx: 0, by: 8 });
  // s3 Match-Cut: origin intersection (0,0) + foot O(3,4) -> 3x+4y=0 at F(0,0), d=5
  const s3c0 = TOUR_TIMELINES.s3.zh.cues[0].set;
  const s3c1 = TOUR_TIMELINES.s3.zh.cues[1].set;
  const s3c2 = TOUR_TIMELINES.s3.zh.cues[2].set;
  assert.deepEqual({ c1: s3c0.c1, c2: s3c0.c2 }, { c1: 0, c2: 0 });
  assert.deepEqual({ c1: s3c1.c1, c2: s3c1.c2 }, { c1: 0, c2: 0 });
  assert.deepEqual({ phase: s3c2.phase, m1: s3c2.m1, c1: s3c2.c1, px: s3c2.px, py: s3c2.py }, { phase: 'foot', m1: -0.75, c1: 0, px: 3, py: 4 });
  const s3Tele = SCENES[3].getTelemetry({ ...SCENES[3].init(), ...s3c2 }, 'en');
  assert.ok(s3Tele[0].t.includes('(0, 0)') && s3Tele[1].t.includes('5'), `s3[2] telemetry must report F(0,0) and d=5, got ${JSON.stringify(s3Tele)}`);
  // s4 Match-Cut: all 3 beats stay on Hero Circle O(3,4), r=5
  const s4c0 = TOUR_TIMELINES.s4.zh.cues[0].set;
  const s4c1 = TOUR_TIMELINES.s4.zh.cues[1].set;
  const s4c2 = TOUR_TIMELINES.s4.zh.cues[2].set;
  assert.deepEqual({ D: s4c0.D, E: s4c0.E, F: s4c0.F }, { D: -6, E: -8, F: 0 });
  assert.deepEqual({ lineCx: s4c1.lineCx, lineCy: s4c1.lineCy, lineCr: s4c1.lineCr, lineM: s4c1.lineM, lineB: s4c1.lineB }, { lineCx: 3, lineCy: 4, lineCr: 5, lineM: -0.75, lineB: 0 });
  assert.deepEqual({ lineCx: s4c2.lineCx, lineCy: s4c2.lineCy, lineCr: s4c2.lineCr, lineM: s4c2.lineM, lineB: s4c2.lineB }, { lineCx: 3, lineCy: 4, lineCr: 5, lineM: -0.75, lineB: 6.25 });
  const s4TanTele = SCENES[4].getTelemetry({ ...SCENES[4].init(), ...s4c1 }, 'en');
  const s4SecTele = SCENES[4].getTelemetry({ ...SCENES[4].init(), ...s4c2 }, 'en');
  assert.ok(s4TanTele[0].t.includes('Tangent'), `s4[1] must be exact tangent at (0,0), got ${JSON.stringify(s4TanTele)}`);
  assert.ok(s4SecTele[0].t.includes('Secant') && s4SecTele[1].t.includes('d = 0'), `s4[2] must be diameter through O(3,4), got ${JSON.stringify(s4SecTele)}`);
  // s5 Match-Cut: Thales diameter B(6,0)-C(0,8) docking at A(0,0)
  const s5c0 = TOUR_TIMELINES.s5.zh.cues[0].set;
  const s5c1 = TOUR_TIMELINES.s5.zh.cues[1].set;
  const s5c2 = TOUR_TIMELINES.s5.zh.cues[2].set;
  assert.deepEqual({ phase: s5c0.phase, ax: s5c0.locusAx, ay: s5c0.locusAy, bx: s5c0.locusBx, by: s5c0.locusBy, px: s5c0.px, py: s5c0.py }, { phase: 'thales', ax: 6, ay: 0, bx: 0, by: 8, px: 0, py: 0 });
  assert.deepEqual({ phase: s5c1.phase, rtB: s5c1.rtB, rtC: s5c1.rtC }, { phase: 'incircle', rtB: 6, rtC: 8 });
  assert.deepEqual({ phase: s5c2.phase, rtB: s5c2.rtB, rtC: s5c2.rtC }, { phase: 'incircle', rtB: 6, rtC: 8 });
  const s6c0 = TOUR_TIMELINES.s6.zh.cues[0].set;
  assert.deepEqual({ ax: s6c0.ax, ay: s6c0.ay, bx: s6c0.bx, by: s6c0.by, cx: s6c0.cx, cy: s6c0.cy }, { ax: 0, ay: 0, bx: 6, by: 0, cx: 0, cy: 8 });
});

// MAT-091: V4.6 parseRichMathRuns AST, toPlainMathText flattening, HKDSE vertical proofs & UI_TEXT keys
defineTest('MAT-091', 'V5.0 parseRichMathRuns AST, proofParts/proofRows schema, zero raw underscores & handbook UI_TEXT/deep-links', () => {
  const ast = parseRichMathRuns('m_{L} = \\frac{−1 + (−3)}{2} = \\sqrt{x^{2} + y^{2}}');
  assert.ok(ast.some((n) => n.type === 'sub' && n.text === 'L'), 'Expected _{L} sub node');
  assert.ok(ast.some((n) => n.type === 'frac' && Array.isArray(n.num) && Array.isArray(n.den)), 'Expected \\frac node');
  assert.ok(ast.some((n) => n.type === 'sqrt' && Array.isArray(n.body) && n.body.some((c) => c.type === 'sup' && c.text === '2')), 'Expected nested \\sqrt{...^{2}} node');
  const plain = toPlainMathText('r = \\frac{\\sqrt{x^{2} + 9}}{2}');
  assert.ok(plain.includes('√(') && plain.includes('/') && !plain.includes('\\frac') && !plain.includes('\\sqrt'), `Bad plain math: ${plain}`);
  const rawUndRe = /\b(?:m_(?:[A-Za-zΓ⊥]+)|M_(?:[A-Z]{2})|[xy]_M)\b/;
  const checkRow = (row, ctx) => {
    assert.ok(row && typeof row.expr === 'string' && row.expr.trim().length > 0, `${ctx}: missing expr`);
    const blob = `${row.op || ''} ${row.expr || ''} ${row.reason || ''} ${row.mark || ''}`;
    assert.ok(!/\bNaN\b|\bundefined\b/.test(blob.replace(/angle\s+(?:is\s+)?undefined/gi, '').replace(/slope\s+(?:is\s+)?undefined/gi, '')), `${ctx}: NaN/undefined in "${blob}"`);
    assert.ok(!rawUndRe.test(blob), `${ctx}: raw underscore in "${blob}"`);
    const bareCaret = /[A-Za-z0-9\u4e00-\u9fff]\^(?!\{)/;
    assert.ok(!bareCaret.test(row.expr), `${ctx}: bare caret in "${row.expr}"`);
  };
  assert.equal(LONG_QUESTIONS.length, 4);
  for (const lq of LONG_QUESTIONS) {
    for (const lng of ['zh', 'en']) {
      const parts = lq.proofParts && lq.proofParts[lng];
      assert.ok(Array.isArray(parts) && parts.length >= 1, `LQ ${lq.id}.${lng} missing proofParts`);
      parts.forEach((pt, pi) => pt.rows.forEach((r, ri) => checkRow(r, `LQ ${lq.id}.${lng}[${pi}].rows[${ri}]`)));
    }
  }
  assert.equal(DSE_LOCUS_CARDS.length, 12);
  for (const card of DSE_LOCUS_CARDS) {
    for (const lng of ['zh', 'en']) {
      card.proofRows[lng].forEach((r, ri) => checkRow(r, `DSE ${card.id}.${lng}[${ri}]`));
    }
  }
  assert.equal(QUIZ_BANK.length, 20);
  for (const q of QUIZ_BANK) {
    for (const lng of ['zh', 'en']) {
      q.proofRows[lng].forEach((r, ri) => checkRow(r, `Quiz ${q.id}.${lng}[${ri}]`));
    }
  }
  const reqKeys = [
    'icoTour', 'icoQuiz', 'icoHandbook', 'icoTelemetry', 'icoTheatre',
    'handbookBtn', 'handbookTitle', 'handbookClose', 'btnHandbookAria',
    'handbookTabDeriv', 'handbookTabCards', 'handbookTabGlossary', 'handbookTabTeacher',
    'optionsBtn', 'optionsTitle', 'optionsAria',
    'consoleTipToSliders', 'consoleTipToHidden', 'consoleTipToFull',
  ];
  for (const k of reqKeys) {
    assert.ok(UI_TEXT.zh[k] && UI_TEXT.en[k], `Missing V5.0 UI_TEXT key ${k}`);
  }
  assert.equal(parseDeepLink('?handbook=cards', '', 7).handbook, 'cards');
  assert.equal(parseDeepLink('?handbook=glossary', '', 7).handbook, 'glossary');
  assert.equal(parseDeepLink('?handbook=handbook', '', 7).handbook, 'handbook');
  assert.equal(parseDeepLink('?glossary=1', '', 7).handbook, 'glossary');
  assert.equal(parseDeepLink('?notes=1', '', 7).handbook, 'deriv');
  assert.equal(parseDeepLink('?console=sliders', '', 7).consoleMode, 'sliders');
  assert.equal(parseDeepLink('?console=hidden', '', 7).consoleMode, 'hidden');
  assert.equal(parseDeepLink('?console=invalid', '', 7).consoleMode, null);
});

// MAT-092: V5.0 analyzeRightTriangleCircles exact circumcircle/incircle & tangent foot perpendicularity
defineTest('MAT-092', 'analyzeRightTriangleCircles computes exact (6,8,10) & (3,4,5) circum/incircles and tangent foot T_BC', () => {
  const rt68 = analyzeRightTriangleCircles(6, 8);
  assert.equal(rt68.valid, true);
  approx(rt68.a, 10, 1e-12);
  assert.deepEqual(rt68.circumcircle.O, { x: 3, y: 4 });
  approx(rt68.circumcircle.R, 5, 1e-12);
  approx(rt68.incircle.I.x, 2, 1e-12);
  approx(rt68.incircle.I.y, 2, 1e-12);
  approx(rt68.incircle.r, 2, 1e-12);
  const tbc = rt68.incircle.T_BC;
  assert.ok(tbc && Number.isFinite(tbc.x) && Number.isFinite(tbc.y), 'T_BC must have finite x,y');
  const dot = (tbc.x - rt68.incircle.I.x) * (rt68.C.x - rt68.B.x) + (tbc.y - rt68.incircle.I.y) * (rt68.C.y - rt68.B.y);
  approx(dot, 0, 1e-10, 'I->T_BC must be perpendicular to hypotenuse BC');
  approx(Math.hypot(tbc.x - rt68.incircle.I.x, tbc.y - rt68.incircle.I.y), rt68.incircle.r, 1e-10, '|I-T_BC| must equal inradius r');

  const rt34 = analyzeRightTriangleCircles(3, 4);
  assert.equal(rt34.valid, true);
  approx(rt34.a, 5, 1e-12);
  approx(rt34.circumcircle.R, 2.5, 1e-12);
  approx(rt34.incircle.r, 1, 1e-12);

  assert.equal(analyzeRightTriangleCircles(0, 5).valid, false);
});

// MAT-093: V5.4 Match-Cut Storyboard contracts (chapterCard, cueLabel, tween+tweenDelay, heroGhost, tutorStage, spotlight)
defineTest('MAT-093', 'V5.4 Tour Storyboard has 44 bilingual cue entries, cueLabels, delayed tweens, heroGhost flags & zero CJK in EN', () => {
  const cjkRe = /[\u4e00-\u9fff]/;
  const ids = ['s0', 's1', 's2', 's3', 's4', 's5', 's6'];
  const expectedCounts = { s0: 4, s1: 3, s2: 3, s3: 3, s4: 3, s5: 3, s6: 3 };
  for (const id of ids) {
    const zhCard = getTourChapterCard(id, 'zh');
    const enCard = getTourChapterCard(id, 'en');
    assert.ok(zhCard.kicker && zhCard.title && zhCard.sub, `${id} missing zh chapterCard`);
    assert.ok(enCard.kicker && enCard.title && enCard.sub, `${id} missing en chapterCard`);
    assert.equal(cjkRe.test(`${enCard.kicker} ${enCard.title} ${enCard.sub}`), false, `${id} EN chapterCard leaked CJK`);
  }
  for (const [id, ci] of [['s0', 2], ['s0', 3], ['s3', 1], ['s4', 2], ['s6', 2]]) {
    for (const lng of ['zh', 'en']) {
      const cue = TOUR_TIMELINES[id][lng].cues[ci];
      assert.equal(cue.tween, true, `${id}.${lng}[${ci}] must have tween:true`);
      assert.ok(Number.isFinite(cue.tweenDur) && cue.tweenDur > 0, `${id}.${lng}[${ci}] invalid tweenDur`);
      assert.ok(Number.isFinite(cue.tweenDelay) && cue.tweenDelay > 0, `${id}.${lng}[${ci}] invalid tweenDelay`);
    }
  }
  for (const [id, ci] of [['s1', 0], ['s2', 0], ['s3', 2], ['s4', 0], ['s4', 1], ['s4', 2], ['s5', 0], ['s5', 1], ['s6', 0]]) {
    assert.equal(TOUR_TIMELINES[id].zh.cues[ci].heroGhost, true, `${id}[${ci}] missing heroGhost`);
  }
  const validStages = new Set(['fly-in', 'hop', 'pop-in', 'eureka']);
  let totalCueChecks = 0;
  for (const id of ids) {
    for (const lng of ['zh', 'en']) {
      const cues = getTourTimeline(id, lng).cues;
      assert.equal(cues.length, expectedCounts[id], `${id}.${lng} must have ${expectedCounts[id]} cues`);
      for (let i = 0; i < cues.length; i++) {
        const c = cues[i];
        assert.ok(typeof c.cueLabel === 'string' && c.cueLabel.trim().length > 0, `${id}.${lng}[${i}] missing cueLabel`);
        if (lng === 'en') {
          assert.equal(cjkRe.test(c.cueLabel), false, `${id}.en[${i}] cueLabel leaked CJK: ${c.cueLabel}`);
        }
        assert.ok(validStages.has(c.tutorStage), `${id}.${lng}[${i}] invalid tutorStage ${c.tutorStage}`);
        assert.ok(c.spotlight && typeof c.spotlight === 'object', `${id}.${lng}[${i}] missing spotlight`);
        if (c.spotlight.badgeEn) {
          assert.equal(cjkRe.test(c.spotlight.badgeEn), false, `${id}.${lng}[${i}] spotlight badgeEn leaked CJK`);
        }
        totalCueChecks++;
      }
    }
  }
  assert.equal(totalCueChecks, 44);
});

// MAT-094: V5.5 Regression — S4 formatGeneralCircle arg order, Standard Form first, S2 circle & parabola loci
defineTest('MAT-094', 'V5.5 S4 fixes formatGeneralCircle arg order, shows Standard Form first, and S2 supports circle + parabola', () => {
  const s4 = SCENES[4];
  const s4Gen = s4.getTelemetry({ ...s4.init(), phase: 'general', D: -6, E: -8, F: 0, leadCoeff: 1 }, 'zh');
  assert.equal(s4Gen.length, 3);
  assert.equal(s4Gen[0].t, '(x − 3)^{2} + (y − 4)^{2} = 25');
  assert.equal(s4Gen[1].t, 'x² + y² − 6x − 8y = 0');
  assert.equal(s4Gen[1].t.includes('−6x²'), false, 'Reversed formatGeneralCircle args leaked −6x²!');
  assert.ok(s4Gen[2].t.includes('(3, 4)') && s4Gen[2].t.includes('5'));

  const s4Lead2 = s4.getTelemetry({ ...s4.init(), phase: 'general', D: -8, E: 12, F: -10, leadCoeff: 2 }, 'en');
  assert.equal(s4Lead2[0].t, '(x − 2)^{2} + (y + 3)^{2} = 18');
  assert.equal(s4Lead2[1].t, '2x² + 2y² − 8x + 12y − 10 = 0');

  const s4Std = s4.getTelemetry({ ...s4.init(), phase: 'standard', circH: 3, circK: 4, circR: 5 }, 'zh');
  assert.equal(s4Std.length, 3);
  assert.equal(s4Std[0].t, '(x − 3)^{2} + (y − 4)^{2} = 25');
  assert.equal(s4Std[1].t, 'x² + y² − 6x − 8y = 0');
  assert.ok(s4Std[2].t.includes('(3, 4)') && s4Std[2].t.includes('5'));

  const s4K0 = s4.getTelemetry({ ...s4.init(), phase: 'general', D: -4, E: -6, F: -4, leadCoeff: 0 }, 'zh');
  assert.ok(s4K0[0].t.includes('k = 0'));
  assert.equal(s4K0[1].t, '2x + 3y + 2 = 0');

  const s4Pt = s4.getTelemetry({ ...s4.init(), phase: 'general', D: -4, E: -6, F: 13, leadCoeff: 1 }, 'zh');
  assert.equal(s4Pt[0].t, '(x − 2)^{2} + (y − 3)^{2} = 0');
  assert.ok(s4Pt[2].t.includes('點圓'));

  const s4Imag = s4.getTelemetry({ ...s4.init(), phase: 'general', D: -4, E: -6, F: 20, leadCoeff: 1 }, 'en');
  assert.equal(s4Imag[0].t, '(x − 2)^{2} + (y − 3)^{2} = −7');
  assert.ok(s4Imag[2].t.includes('No real locus'));

  const s2 = SCENES[2];
  const stOf = (pid, extra = {}) => ({ ...s2.init(), ...s2.scenarios.find((p) => p.id === pid).vals, ...extra });
  for (const st of [
    stOf('g2-circle'),
    stOf('g2-circle', { locusMethod: 'dist' }),
    stOf('g2-parabola'),
    stOf('g2-parabola', { locusFocusY: 0, locusDirK: 4 }),
    stOf('g2-parabola', { locusFocusY: 2, locusDirK: 2 }),
  ]) {
    const teleZh = s2.getTelemetry(st, 'zh');
    const teleEn = s2.getTelemetry(st, 'en');
    assert.ok(teleZh.length >= 1 && teleZh.length <= 3, `Bad S2 zh telemetry length: ${teleZh.length}`);
    assert.ok(teleEn.length >= 1 && teleEn.length <= 3, `Bad S2 en telemetry length: ${teleEn.length}`);
    const b = s2.getContentBounds(st);
    assert.ok([b.x0, b.x1, b.y0, b.y1].every(Number.isFinite));
  }
  const pDegen = s2.getTelemetry(stOf('g2-parabola', { locusFocusY: 2, locusDirK: 2 }), 'en');
  assert.ok(pDegen[0].t.includes('p = 0'));
});

// MAT-095: V5.6 Zero-occlusion Darwin Bird placement across synthetic scenes & all 22 tour beats
defineTest('MAT-095', 'Zero-occlusion Darwin Bird avoids all rendered ticks, labels, dots, badges, and UI overlays across all 22 tour beats', () => {
  const vr = getTutorVisualRect(200, 300, 0.72, { pad: 4 });
  assert.ok(vr.w > 60 && vr.h > 60);
  assert.equal(measureAvoidOverlap(vr, [{ x: 0, y: 0, w: 40, h: 40, kind: 'label' }]).totalArea, 0);
  const ovMix = measureAvoidOverlap(vr, [
    { x: vr.x, y: vr.y, w: 20, h: 10, kind: 'label' },
    { x: vr.x, y: vr.y, w: 10, h: 10, kind: 'tick' },
    { x: vr.x, y: vr.y, w: 12, h: 12, kind: 'dot' },
    { x: vr.x, y: vr.y, w: 15, h: 10, kind: 'panel' },
  ]);
  assert.equal(ovMix.labelArea, 200);
  assert.equal(ovMix.tickArea, 100);
  assert.equal(ovMix.dotArea, 144);
  assert.equal(ovMix.uiArea, 150);

  // Synthetic crowded viewports (1280x720, 1180x740, 390x844)
  for (const [W, H, compact] of [[1280, 720, false], [1180, 740, false], [390, 844, true]]) {
    const plotArea = compact
      ? { x: 44, y: 82, w: W - 66, h: H - 156 }
      : { x: 74, y: 70, w: W - 466, h: H - 166 };
    const panelRect = compact ? null : { x: W - 286, y: 62, w: 270, h: 132 };
    const avoidRects = [
      { x: 0, y: 0, w: Math.min(320, W * 0.6), h: 66, kind: 'hud' },
      { x: W * 0.2, y: H - 56, w: W * 0.6, h: 46, kind: 'subtitle' },
      { x: plotArea.x + 20, y: plotArea.y + 40, w: 140, h: 26, kind: 'label' },
      { x: plotArea.x + 120, y: plotArea.y + 180, w: 60, h: 18, kind: 'tick' },
    ];
    if (panelRect) avoidRects.push({ ...panelRect, kind: 'panel' });
    const spot = chooseOptimalTutorSpot({ x: plotArea.x + 100, y: plotArea.y + 140 }, [], W, H, {
      compact,
      showInfo: !compact,
      tourMode: true,
      avoidRects,
      plotArea,
      panelRect,
    });
    assert.equal(spot.overlapArea, 0, `Synthetic crowded ${W}x${H} had overlap ${spot.overlapArea}`);
  }

  // Real render across ALL 7 stations x ALL 22 tour beats
  const stub = {
    globalAlpha: 1,
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    fillText() {}, strokeText() {}, rect() {}, fillRect() {}, clearRect() {}, strokeRect() {},
    clip() {}, arc() {}, arcTo() {}, closePath() {}, setLineDash() {}, translate() {}, rotate() {}, scale() {},
    setTransform() {}, createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    quadraticCurveTo() {}, bezierCurveTo() {}, ellipse() {}, roundRect() {},
    measureText: (s) => ({ width: String(s || '').length * 7 }),
  };
  let beatCount = 0;
  const W = 1280;
  const H = 560;
  for (const sc of SCENES) {
    const tl = getTourTimeline(sc.id, 'zh');
    assert.ok(tl && Array.isArray(tl.cues) && tl.cues.length > 0, `Missing timeline for ${sc.id}`);
    for (let bi = 0; bi < tl.cues.length; bi++) {
      beatCount++;
      const tc = tl.cues[bi];
      const st = { ...sc.init(), ...(tc.set || {}) };
      sc.render(stub, W, H, st, 1.5, 'zh', {
        showInfo: true,
        tourMode: true,
        tourCueIdx: bi,
        tourCueProgress: 0.85,
        tourCue: tc,
        loopFrac: 0.5,
      });
      const avoidRects = [
        ...(sc._p ? sc._p.getAvoidRects() : []),
        { x: 0, y: 0, w: 320, h: 66, kind: 'hud' },
        { x: W - 210, y: 0, w: 210, h: 48, kind: 'zoom' },
        { x: W * 0.18, y: H - 56, w: W * 0.64, h: 46, kind: 'subtitle' },
      ];
      const pr = sc._lastPanelRect && sc._lastPanelRect.w > 0 ? sc._lastPanelRect : null;
      if (pr) avoidRects.push({ x: pr.x - 4, y: (pr.y == null ? 62 : pr.y) - 4, w: pr.w + 8, h: pr.h + 8, kind: 'panel' });
      const cue = resolveTutorCue(sc.id, st, 'zh', sc._p || null, { handles: sc._handles || [], tourMode: true, tourCue: tc });
      const spot = chooseOptimalTutorSpot(cue.screenTarget, sc._handles || [], W, H, {
        compact: false,
        showInfo: true,
        tourMode: true,
        avoidRects,
        plotArea: sc._p ? sc._p.a : null,
        panelRect: pr,
      });
      const ov = measureAvoidOverlap(getTutorVisualRect(spot.x, spot.y, 0.72, { pad: 2 }), avoidRects);
      assert.equal(ov.labelArea, 0, `${sc.id} beat ${bi} overlapped label: ${JSON.stringify(ov)}`);
      assert.equal(ov.tickArea, 0, `${sc.id} beat ${bi} overlapped tick: ${JSON.stringify(ov)}`);
      assert.equal(ov.uiArea, 0, `${sc.id} beat ${bi} overlapped UI: ${JSON.stringify(ov)}`);
      assert.equal(ov.dotArea, 0, `${sc.id} beat ${bi} overlapped dot: ${JSON.stringify(ov)}`);
      assert.ok(sc._p && spot.x < sc._p.a.x, `${sc.id} beat ${bi} expected left-side Unibird (x=${spot.x} < plotLeft=${sc._p && sc._p.a.x})`);
      assert.equal(spot.facing, 1, `${sc.id} beat ${bi} left-side Unibird should face right (+1)`);
    }
  }
  assert.equal(beatCount, 22, `Expected 22 tour beats, got ${beatCount}`);
});

// MAT-096: V5.6/V5.7 Global free point dragging, hit-testing & 1-to-1 slider sync across all 7 stations x 29 scenarios
defineTest('MAT-096', 'Every scenario across all 7 stations provides working sc.hit(), finite sc.drag() handles, and non-clamping slider controls', () => {
  const stub = {
    globalAlpha: 1,
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    fillText() {}, strokeText() {}, rect() {}, fillRect() {}, clearRect() {}, strokeRect() {},
    clip() {}, arc() {}, arcTo() {}, closePath() {}, setLineDash() {}, translate() {}, rotate() {}, scale() {},
    setTransform() {}, drawImage() {}, createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    quadraticCurveTo() {}, bezierCurveTo() {}, ellipse() {}, roundRect() {},
    measureText: (s) => ({ width: String(s || '').length * 7 }),
  };
  const prevDoc = globalThis.document;
  const mkDomEl = (tag) => ({
    tagName: String(tag).toUpperCase(),
    nodeType: 1,
    children: [],
    dataset: {},
    className: '',
    textContent: '',
    value: '',
    min: '',
    max: '',
    step: '',
    style: { setProperty() {} },
    getContext: () => stub,
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute(k, v) { this[k] = String(v); },
    addEventListener() {},
    append(...kids) { kids.forEach((k) => { if (k != null) this.children.push(k); }); },
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        if (!n || typeof n !== 'object') return;
        if (sel === '.slider[data-slider-key]' && n.className === 'slider' && n.dataset && n.dataset.sliderKey) out.push(n);
        if (Array.isArray(n.children)) n.children.forEach(walk);
      };
      walk(this);
      return out;
    },
  });
  globalThis.document = {
    createElement: mkDomEl,
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
  };
  let scenarioCount = 0;
  let handleCount = 0;
  let slidersChecked = 0;
  try {
    for (const sc of SCENES) {
      assert.equal(typeof sc.hit, 'function', `${sc.id} missing sc.hit()`);
      assert.equal(typeof sc.drag, 'function', `${sc.id} missing sc.drag()`);
      for (const pr of sc.scenarios) {
        scenarioCount++;
        const st = { ...sc.init(), ...(pr.vals || {}) };
        sc.render(stub, 1280, 560, st, 1.0, 'zh', { showInfo: true, tourMode: false, loopFrac: 0.35 });
        const hs = (sc._handles || []).map((h) => ({ ...h }));
        assert.ok(hs.length >= 1, `${sc.id}/${pr.id} has zero draggable handles`);
        // Pass 1: hit-test every handle against the rendered scene before drag re-renders
        for (const h of hs) {
          const exact = sc.hit(h.x, h.y);
          assert.equal(exact && exact.id, h.id, `${sc.id}/${pr.id} hit(${h.x},${h.y}) expected ${h.id}, got ${exact && exact.id}`);
          const near = sc.hit(h.x + 8, h.y - 6);
          assert.ok(near, `${sc.id}/${pr.id} near-hit missed handle ${h.id}`);
        }
        // Pass 2: drag each handle on a fresh state clone, verify render + telemetry + non-clamping slider sync
        for (const h of hs) {
          handleCount++;
          const stCopy = { ...st };
          sc.render(stub, 1280, 560, stCopy, 1.0, 'zh', { showInfo: true, tourMode: false, loopFrac: 0.35 });
          sc.drag(h.id, h.x + 28, h.y - 24, stCopy);
          sc.render(stub, 1280, 560, stCopy, 1.0, 'zh', { showInfo: true, tourMode: false, loopFrac: 0.35 });
          const tele = sc.getTelemetry(stCopy, 'zh');
          assert.ok(tele.length >= 1 && tele.length <= 3, `${sc.id}/${pr.id} drag(${h.id}) bad tele length ${tele.length}`);
          for (const ln of tele) {
            assert.ok(ln.t && !ln.t.includes('NaN') && !ln.t.includes('undefined'), `${sc.id}/${pr.id} drag(${h.id}) bad tele: ${ln.t}`);
          }
          if (typeof sc.buildLabControls === 'function') {
            const ctrlTree = sc.buildLabControls({ st: stCopy, lang: 'zh', explore() {}, refresh() {} });
            const wraps = ctrlTree.querySelectorAll('.slider[data-slider-key]');
            for (const w of wraps) {
              const key = w.dataset.sliderKey;
              if (key in stCopy && Number.isFinite(Number(stCopy[key]))) {
                slidersChecked++;
                w._sliderCtrl.set(Number(stCopy[key]), { expand: true });
                assert.equal(Number(w._sliderCtrl.input.value), Number(stCopy[key]), `${sc.id}/${pr.id} slider ${key} clamped dragged value ${stCopy[key]}`);
              }
            }
          }
        }
      }
    }
  } finally {
    globalThis.document = prevDoc;
  }
  assert.equal(scenarioCount, 29, `Expected 29 scenarios, got ${scenarioCount}`);
  assert.ok(handleCount >= 55, `Expected >= 55 draggable handles across 29 scenarios, got ${handleCount}`);
  assert.ok(slidersChecked >= 150, `Expected >= 150 slider sync checks, got ${slidersChecked}`);
});

// MAT-097: analyzeTriangleConstructions (all 3 perp bisectors, angle bisectors, incircle feet, medians, altitudes)
defineTest('MAT-097', 'analyzeTriangleConstructions computes 3 lines and orientation vectors across scalene, right, obtuse, equilateral, and collinear triangles', () => {
  const { analyzeTriangleConstructions } = MathEngineNS;
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const dot = (u, v) => u.x * v.x + u.y * v.y;

  // 1. Scalene acute triangle A(0,0), B(6,0), C(2,6.5)
  const sc = analyzeTriangleConstructions({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 2, y: 6.5 });
  assert.equal(sc.valid, true);
  assert.equal(sc.perpBisectors.length, 3);
  assert.equal(sc.angleBisectors.length, 3);
  assert.equal(sc.incircleFeet.length, 3);
  assert.equal(sc.medians.length, 3);
  assert.equal(sc.altitudes.length, 3);
  for (const pb of sc.perpBisectors) {
    assert.ok(Math.abs(dot(pb.uSide, pb.uPerp)) < 1e-9, `perpBisector ${pb.key} not perpendicular`);
    assert.ok(Math.abs(dist(pb.P, pb.M) - dist(pb.M, pb.Q)) < 1e-9, `perpBisector ${pb.key} M not midpoint`);
    assert.ok(Number.isFinite(pb.segStart.x) && Number.isFinite(pb.segEnd.y));
  }
  for (const ab of sc.angleBisectors) {
    // I must lie on the segment from vertex to foot (collinear & same direction)
    const vx = ab.foot.x - ab.vertex.x;
    const vy = ab.foot.y - ab.vertex.y;
    const ix = sc.t.I.x - ab.vertex.x;
    const iy = sc.t.I.y - ab.vertex.y;
    assert.ok(Math.abs(vx * iy - vy * ix) < 1e-7, `angleBisector ${ab.key} misses incentre I`);
    assert.ok(ab.arcR > 0 && Number.isFinite(ab.angI));
  }
  for (const ft of sc.incircleFeet) {
    assert.equal(ft.foot.valid, true);
    assert.ok(Math.abs(ft.foot.dist - sc.t.r) < 1e-7, `incircle foot ${ft.key} dist != r`);
    assert.ok(Math.abs(dot(ft.uRad, ft.uSide)) < 1e-9, `incircle foot ${ft.key} not perpendicular`);
  }
  for (const md of sc.medians) {
    assert.ok(Math.abs(dist(md.oppP, md.oppMid) - dist(md.oppMid, md.oppQ)) < 1e-9);
    const ag = dist(md.vertex, sc.t.G);
    const gm = dist(sc.t.G, md.oppMid);
    assert.ok(Math.abs(ag / gm - 2) < 1e-9, `median ${md.key} ratio != 2:1`);
  }
  for (const al of sc.altitudes) {
    assert.equal(al.foot.valid, true);
    assert.equal(al.foot.onSegment, true);
    assert.ok(Math.abs(dot(al.uAlt, al.uSide)) < 1e-9, `altitude ${al.key} not perpendicular`);
  }

  // 2. Right triangle 6-8-10: O coincides with hypotenuse midpoint mBC, uPerp must still be unit length
  const rt = analyzeTriangleConstructions({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 8 });
  assert.equal(rt.valid, true);
  const pbBC = rt.perpBisectors.find((p) => p.key === 'BC');
  assert.ok(Math.hypot(rt.t.O.x - pbBC.M.x, rt.t.O.y - pbBC.M.y) < 1e-9, 'Right triangle O should equal mBC');
  assert.ok(Math.abs(Math.hypot(pbBC.uPerp.x, pbBC.uPerp.y) - 1) < 1e-9, 'uPerp must be unit vector even when dMO === 0');
  assert.ok(Math.abs(dot(pbBC.uSide, pbBC.uPerp)) < 1e-9);

  // 3. Obtuse triangle C(-2.5, 5): exactly 2 exterior altitude feet & extHNeeded true
  const obt = analyzeTriangleConstructions({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: -2.5, y: 5 });
  assert.equal(obt.valid, true);
  assert.equal(obt.t.triangleType, 'obtuse');
  const offSeg = obt.altitudes.filter((al) => !al.foot.onSegment);
  assert.equal(offSeg.length, 2, `Expected 2 exterior altitude feet on obtuse triangle, got ${offSeg.length}`);
  assert.ok(obt.altitudes.every((al) => al.extHNeeded), 'All 3 obtuse altitudes should mark extHNeeded');

  // 4. Equilateral triangle: valid, all 3 constructions finite
  const eq = analyzeTriangleConstructions({ x: 0, y: 0 }, { x: 6, y: 0 }, { x: 3, y: 3 * Math.sqrt(3) });
  assert.equal(eq.valid, true);
  assert.equal(eq.t.isEquilateral, true);
  assert.ok(eq.perpBisectors.every((pb) => Number.isFinite(pb.segEnd.x) && Number.isFinite(pb.segEnd.y)));

  // 5. Collinear vertices: invalid
  const col = analyzeTriangleConstructions({ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 5, y: 5 });
  assert.equal(col.valid, false);

  // 6. V5.9 S6 zero-centre, points-only, lines-only, and all-4-pts+all-4-lines render/telemetry safety
  const s6 = SCENES.find((s) => s.id === 's6');
  const stub = {
    globalAlpha: 1,
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    fillText() {}, strokeText() {}, rect() {}, fillRect() {}, clearRect() {}, strokeRect() {},
    clip() {}, arc() {}, arcTo() {}, closePath() {}, setLineDash() {}, translate() {}, rotate() {}, scale() {},
    setTransform() {}, drawImage() {}, createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    quadraticCurveTo() {}, bezierCurveTo() {}, ellipse() {}, roundRect() {},
    measureText: (s) => ({ width: String(s || '').length * 7 }),
  };
  const modePatches = [
    { name: 'zero', showO: false, showI: false, showG: false, showH: false, lineO: false, lineI: false, lineG: false, lineH: false, showAll: false },
    { name: 'pts-only', showO: true, showI: true, showG: true, showH: true, lineO: false, lineI: false, lineG: false, lineH: false, showAll: true },
    { name: 'lines-only', showO: false, showI: false, showG: false, showH: false, lineO: true, lineI: false, lineG: false, lineH: false, showAll: false },
    { name: 'all-pts-all-lines', showO: true, showI: true, showG: true, showH: true, lineO: true, lineI: true, lineG: true, lineH: true, showAll: true },
  ];
  for (const patch of modePatches) {
    const st = { ...s6.init(), ...patch };
    s6.render(stub, 1280, 560, st, 1.0, 'zh', { showInfo: true, tourMode: false, loopFrac: 0.25 });
    const teleZh = s6.getTelemetry(st, 'zh');
    const teleEn = s6.getTelemetry(st, 'en');
    assert.equal(teleZh.length, 3, `S6 ${patch.name} zh telemetry length`);
    assert.equal(teleEn.length, 3, `S6 ${patch.name} en telemetry length`);
    for (const ln of [...teleZh, ...teleEn]) {
      assert.ok(ln.t && !ln.t.includes('NaN') && !ln.t.includes('undefined'), `S6 ${patch.name} bad telemetry: ${ln.t}`);
    }
  }
});

// MAT-098: V5.10 zero-flicker drag stability, slope handle sign lock, and S6 near-collinear bounds cap
defineTest('MAT-098', 'All 6 formerly dynamic Lab plots stay scale-invariant across fixed-pixel drag cycles, slope handle keeps side, and S6 caps near-collinear bounds', () => {
  const stub = {
    globalAlpha: 1,
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {},
    fillText() {}, strokeText() {}, rect() {}, fillRect() {}, clearRect() {}, strokeRect() {},
    clip() {}, arc() {}, arcTo() {}, closePath() {}, setLineDash() {}, translate() {}, rotate() {}, scale() {},
    setTransform() {}, drawImage() {}, createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    quadraticCurveTo() {}, bezierCurveTo() {}, ellipse() {}, roundRect() {},
    measureText: (s) => ({ width: String(s || '').length * 7 }),
  };
  const byId = (id) => SCENES.find((s) => s.id === id);
  const presetVals = (sc, pid) => {
    const pr = sc.scenarios.find((x) => x.id === pid);
    assert.ok(pr, `Missing preset ${pid} on ${sc.id}`);
    return { ...sc.init(), ...structuredClone(pr.vals), activePreset: pid };
  };

  // 1. All 4 S6 presets fit inside static Lab Plot (-5, 10, -6.5, 10.5) with zero clipping
  const s6 = byId('s6');
  for (const pid of ['g6-right', 'g6-obtuse', 'g6-equil', 'g6-construct']) {
    const st = presetVals(s6, pid);
    s6.render(stub, 1280, 560, st, 1.0, 'zh', { showInfo: true, tourMode: false, view: { zoom: 1, panX: 0, panY: 0 } });
    assert.equal(isContentClipped(s6._p, s6.getContentBounds(st)), false, `S6 preset ${pid} clipped inside static Lab camera`);
  }

  // 2. S6.getContentBounds includes reasonable obtuse H(21.27,-14.36) but caps near-collinear explosion
  const userObt = { ...presetVals(s6, 'g6-obtuse'), ax: -8, ay: -6, bx: 12, by: -2, cx: 16, cy: 12, showO: true, showI: true, showG: true, showH: true, lineO: true, lineI: true, lineG: true, lineH: true };
  const tUser = analyzeTriangleCentres({ x: userObt.ax, y: userObt.ay }, { x: userObt.bx, y: userObt.by }, { x: userObt.cx, y: userObt.cy });
  assert.equal(tUser.valid, true);
  const bUser = s6.getContentBounds(userObt);
  assert.ok(bUser.x1 >= tUser.H.x && bUser.y0 <= tUser.H.y, `S6 user obtuse bounds should include H(${tUser.H.x.toFixed(2)},${tUser.H.y.toFixed(2)}), got ${JSON.stringify(bUser)}`);

  const nearCol = { ...userObt, bx: 4, by: 3.1 };
  const bNear = s6.getContentBounds(nearCol);
  assert.ok((bNear.x1 - bNear.x0) < 100 && (bNear.y1 - bNear.y0) < 100, `S6 near-collinear bounds exploded: ${JSON.stringify(bNear)}`);

  // 3. 10 consecutive drag(id, sx, sy) + render() cycles at fixed pixel (sx, sy): 0 camera drift & 0 ping-pong
  const dragCases = [
    { sc: byId('s6'), st: presetVals(s6, 'g6-right'), handle: 'B', dx: 180, dy: -60 },
    { sc: s6, st: userObt, handle: 'B', dx: 90, dy: 40 },
    { sc: s6, st: nearCol, handle: 'B', dx: 4, dy: -4 },
    { sc: byId('s0'), st: presetVals(byId('s0'), 'g0-shift'), handle: 'A', dx: 240, dy: -160 },
    { sc: byId('s0'), st: presetVals(byId('s0'), 'g0-shift'), handle: 'P', dx: 260, dy: -120 },
    { sc: byId('s1'), st: presetVals(byId('s1'), 'g1-segment'), handle: 'B', dx: 220, dy: -140 },
    { sc: byId('s2'), st: presetVals(byId('s2'), 'g2-parabola'), handle: 'F', dx: 180, dy: -140 },
    { sc: byId('s2'), st: presetVals(byId('s2'), 'g2-parabola'), handle: 'L', dx: 0, dy: -90 },
    { sc: byId('s2'), st: presetVals(byId('s2'), 'g2-circle'), handle: 'R', dx: 180, dy: 0 },
    { sc: byId('s4'), st: presetVals(byId('s4'), 'g4-standard'), handle: 'O', dx: 180, dy: -120 },
    { sc: byId('s4'), st: presetVals(byId('s4'), 'g4-standard'), handle: 'R', dx: 160, dy: 0 },
    { sc: byId('s5'), st: presetVals(byId('s5'), 'g5-incircle'), handle: 'B', dx: 210, dy: 0 },
    { sc: byId('s5'), st: presetVals(byId('s5'), 'g5-incircle'), handle: 'C', dx: 0, dy: -170 },
  ];
  const views = [
    { zoom: 1, panX: 0, panY: 0 },
    { zoom: 0.5, panX: 2, panY: -1 },
  ];
  for (const view of views) {
    for (const tc of dragCases) {
      const st = structuredClone(tc.st);
      tc.sc.render(stub, 1280, 560, st, 1.0, 'zh', { showInfo: true, tourMode: false, view });
      const h = (tc.sc._handles || []).find((it) => it.id === tc.handle);
      assert.ok(h, `${tc.sc.id} missing handle ${tc.handle}`);
      const p0 = { sx: tc.sc._p.sx, sy: tc.sc._p.sy, x0: tc.sc._p.x0, x1: tc.sc._p.x1, y0: tc.sc._p.y0, y1: tc.sc._p.y1 };
      const sx = h.x + tc.dx;
      const sy = h.y + tc.dy;
      let snapAfterFirst = null;
      for (let i = 0; i < 10; i++) {
        tc.sc.drag(tc.handle, sx, sy, st);
        tc.sc.render(stub, 1280, 560, st, 1.0, 'zh', { showInfo: true, tourMode: false, view, isUserDraggingMath: true, dragHandle: tc.handle });
        const pCur = tc.sc._p;
        assert.ok(Math.abs(pCur.sx - p0.sx) < 1e-12 && Math.abs(pCur.sy - p0.sy) < 1e-12, `${tc.sc.id}/${tc.handle} scale drifted on cycle ${i}: ${p0.sx} -> ${pCur.sx}`);
        assert.ok(Math.abs(pCur.x0 - p0.x0) < 1e-12 && Math.abs(pCur.x1 - p0.x1) < 1e-12 && Math.abs(pCur.y0 - p0.y0) < 1e-12 && Math.abs(pCur.y1 - p0.y1) < 1e-12, `${tc.sc.id}/${tc.handle} bounds drifted on cycle ${i}`);
        const curSnap = JSON.stringify(st);
        if (i === 0) snapAfterFirst = curSnap;
        else assert.equal(curSnap, snapAfterFirst, `${tc.sc.id}/${tc.handle} ping-pong state oscillation on cycle ${i}`);
      }
    }
  }

  // 4. S3 slope handle M1 keeps positive side across |m| = 2 during active drag
  const s3 = byId('s3');
  const st3 = { ...presetVals(s3, 'g3-perp'), m1: 1.5, c1: 0 };
  s3.render(stub, 1280, 560, st3, 1.0, 'zh', { showInfo: true, tourMode: false });
  const hInit = s3._handles.find((it) => it.id === 'M1');
  assert.ok(hInit && hInit.wx > 0, `Expected initial M1 on positive side, got ${JSON.stringify(hInit)}`);
  for (const mNext of [1.5, 2.0, 2.25, 2.75, 3.5]) {
    st3.m1 = mNext;
    s3.render(stub, 1280, 560, st3, 1.0, 'zh', { showInfo: true, tourMode: false, isUserDraggingMath: true, dragHandle: 'M1' });
    const hDrag = s3._handles.find((it) => it.id === 'M1');
    assert.ok(hDrag && hDrag.wx > 0, `S3 M1 flipped side at m1=${mNext}: ${JSON.stringify(hDrag)}`);
  }
});

// MAT-099: Warm Ivory Studio Light Mode deep link allowlist, persistence, PAL in-place swap & SVG theme inks
defineTest('MAT-099', 'Light mode deep link allowlist, localStorage persistence, PAL swap & SVG theme inks', () => {
  // 1. Deep link allowlist
  assert.equal(parseDeepLink('?theme=light', '', 7).theme, 'light');
  assert.equal(parseDeepLink('?theme=dark', '', 7).theme, 'dark');
  assert.equal(parseDeepLink('?theme=evil', '', 7).theme, null);
  assert.equal(parseDeepLink('', '', 7).theme, null);

  // 2. buildDeepLink round-trip
  const builtLight = buildDeepLink({ origin: 'https://example.com', pathname: '/', sceneIdx: 6, lang: 'en', theme: 'light' });
  assert.ok(builtLight.includes('theme=light'), `Expected theme=light in ${builtLight}`);
  assert.equal(parseDeepLink(new URL(builtLight).search, '', 7).theme, 'light');
  const builtDefault = buildDeepLink({ origin: 'https://example.com', pathname: '/', sceneIdx: 6, lang: 'zh', theme: 'evil' });
  assert.ok(!builtDefault.includes('theme='), `Invalid theme must not serialize: ${builtDefault}`);

  // 3. saveProgress / loadProgress theme persistence & preservation when omitted
  const prevLS = globalThis.localStorage;
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  try {
    assert.equal(saveProgress({ s0: 'visited' }, [1], { lang: 'en', theme: 'light' }), true);
    const loaded1 = loadProgress(['s0'], 1);
    assert.equal(loaded1.theme, 'light');
    assert.equal(loaded1.lang, 'en');

    // Omitting theme preserves previous theme
    assert.equal(saveProgress({ s0: 'mastered' }, [2], { lang: 'zh' }), true);
    const loaded2 = loadProgress(['s0'], 1);
    assert.equal(loaded2.theme, 'light');
    assert.equal(loaded2.lang, 'zh');

    // Explicit dark overrides previous light
    assert.equal(saveProgress({ s0: 'mastered' }, [2], { theme: 'dark' }), true);
    const loaded3 = loadProgress(['s0'], 1);
    assert.equal(loaded3.theme, 'dark');
    assert.equal(loaded3.lang, 'zh');

    // Corrupted theme value ignored cleanly
    store.set(STORAGE_KEY, JSON.stringify({ version: STORAGE_SCHEMA_VERSION, theme: 'neon', mastery: {}, quizAnswers: [] }));
    assert.equal(loadProgress(['s0'], 1).theme, null);
  } finally {
    if (prevLS === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevLS;
  }

  // 4. setPlotTheme swaps PAL in-place and restores dark
  try {
    assert.equal(setPlotTheme('light'), 'light');
    assert.equal(getPlotTheme(), 'light');
    assert.equal(isLightTheme(), true);
    assert.equal(PAL.bg, LIGHT_PAL.bg);
    assert.equal(PAL.gold, LIGHT_PAL.gold);
    assert.equal(PAL.blue, LIGHT_PAL.blue);

    assert.equal(setPlotTheme('invalid'), 'dark');
    assert.equal(getPlotTheme(), 'dark');
    assert.equal(isLightTheme(), false);
    assert.equal(PAL.bg, DARK_PAL.bg);
    assert.equal(PAL.gold, DARK_PAL.gold);
  } finally {
    setPlotTheme('dark');
  }

  // 5. All question SVG figures render light inks in zh & en
  const figIds = [...QUESTION_FIGURE_IDS];
  assert.ok(figIds.length >= 5, `Expected >= 5 QUESTION_FIGURE_IDS, got ${figIds.length}`);
  for (const fid of figIds) {
    for (const lang of ['zh', 'en']) {
      const figLight = renderQuestionFigure(fid, lang, 'light');
      const figDark = renderQuestionFigure(fid, lang, 'dark');
      assert.ok(figLight && typeof figLight.svg === 'string' && figLight.svg.includes('<svg'), `Missing light SVG for ${fid}/${lang}`);
      assert.ok(
        figLight.svg.includes('#261C12') || figLight.svg.includes('#1D4ED8') || figLight.svg.includes('#B45309'),
        `Light SVG for ${fid}/${lang} missing Warm Ivory inks`
      );
      assert.notEqual(figLight.svg, figDark.svg, `Expected distinct light vs dark SVG for ${fid}/${lang}`);
    }
  }
});

let passed = 0;
let failed = 0;
for (const t of tests) {
  try {
    t.fn();
    console.log(`PASS ${t.id}: ${t.name}`);
    passed++;
  } catch (err) {
    console.error(`FAIL ${t.id}: ${t.name}\n  -> ${err.stack || err.message}`);
    failed++;
  }
}

console.log(`\nSummary: ${passed}/${tests.length} passed, ${failed} failed.`);
process.exit(failed === 0 && passed === tests.length && tests.length >= 99 ? 0 : 1);
