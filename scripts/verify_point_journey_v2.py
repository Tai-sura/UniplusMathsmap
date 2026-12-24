#!/usr/bin/env python3
"""
Layer 2 Cross-Browser Playwright Verification for `Uni+ 幾何旅程` V5.0
(7-Station Pure Geometry Focus 1A+2B & Calm Minimal UI)

Tests Chromium + WebKit:
  - 0 console errors, 0 page errors, 0 failed network requests
  - Production bare URL exposes read-only __sim only (NO __film, NO mutators)
  - Desktop 1280x800 & 1440x900:
      * .top <= 56px, 4 visible desktop tool buttons (#btn-tour, #btn-handbook, #btn-quiz, #btn-theatre)
      * #perspective-group absent, #dock-row-3 absent, #dock-pills-1 has 7 stations
      * Default stage ratio >= 0.48; 3-state console mode (full -> sliders -> hidden) grows stage height
      * All 7 stations & scenarios: equal aspect sx === sy, zero overflow/truncated buttons, non-blank canvas
      * Options popover (#btn-options -> #options-popover): visible, unclipped, toggles global & scene opts, Escape closes
      * Unified #handbook-modal: all 4 tabs (deriv, cards w/ 12 DSE cards & proof sheet expand, glossary w/ 5 animated mini-locus canvases, handbook), Escape closes & restores focus to #btn-handbook
      * #quiz-modal: 20 MC + 4 Paper 1 LQs, vertical proof sheets, Escape restores focus to #btn-quiz
      * Seamless Tour mode (speech clock): ticks advance across cues & wrap cleanly
      * Bilingual zh/en parity: zero CJK leak in EN mode (skipping #btn-lang label '繁中')
  - Mobile 390x844:
      * 2 clean top rows, 5 >= 44x44px tool buttons (#btn-tour, #btn-handbook, #btn-quiz, #btn-telemetry-toggle, #btn-theatre)
      * Collapsed #stage-zoom, zero horizontal overflow
      * Theatre Mode clearRatio >= 0.68 & 76px bottom-right WhatsApp safe zone
  - Captures 8 V5.0 screenshots into tmp-shots/ (from Chromium)
"""
import http.server
import json
import os
import re
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS_DIR = Path(os.environ.get("SHOTS_DIR", str(ROOT / "tmp-shots")))
SHOTS_DIR.mkdir(parents=True, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *args):
        pass


def start_server():
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def dbg_url(base_url, qs=""):
    return f"{base_url}?{qs}&debug=1" if qs else f"{base_url}?debug=1"


def assert_layout_clean(page, label):
    metrics = page.evaluate("""() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const btns = Array.from(document.querySelectorAll('button')).filter(b => b.offsetParent !== null);
        const truncated = btns.filter(b => {
            const after = getComputedStyle(b, '::after');
            const tipActive = b.hasAttribute('data-tip') && after.display !== 'none' && after.content && after.content !== 'none';
            if (!tipActive) return b.scrollWidth > b.clientWidth + 2;
            const br = b.getBoundingClientRect();
            return Array.from(b.children).some(ch => ch.getBoundingClientRect().right > br.right + 2);
        }).map(b => b.id || b.textContent.trim());
        const canvas = document.getElementById('screen');
        const ctx = canvas.getContext('2d');
        const sample = ctx.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 10, 10).data;
        const nonZero = sample.some(v => v > 0);
        return { overflow, truncated, nonZero, canvasW: canvas.width, canvasH: canvas.height };
    }""")
    assert metrics["overflow"] <= 1, f"[{label}] Horizontal overflow: {metrics['overflow']}"
    assert len(metrics["truncated"]) == 0, f"[{label}] Truncated buttons: {metrics['truncated']}"
    assert metrics["nonZero"], f"[{label}] Canvas appears blank!"


def check_theatre_metrics(page, browser_name, tag):
    m = page.evaluate("""() => {
        const st = document.getElementById('stage').getBoundingClientRect();
        const bar = document.querySelector('.bar').getBoundingClientRect();
        const hud = document.querySelector('.hud').getBoundingClientRect();
        const exitBtn = document.getElementById('btn-theatre-exit').getBoundingClientRect();
        const nextBtn = document.getElementById('btn-next-scene').getBoundingClientRect();
        const sceneInfo = document.getElementById('sceneinfo').getBoundingClientRect();
        return {
            clearRatio: st.height / window.innerHeight,
            barBottom: bar.bottom,
            winH: window.innerHeight,
            hudRight: hud.right,
            exitBtnLeft: exitBtn.left,
            exitVisible: exitBtn.width > 0 && exitBtn.height >= 44,
            waClearNext: window.innerWidth - nextBtn.right,
            waClearInfo: window.innerWidth - sceneInfo.right,
        };
    }""")
    assert m["clearRatio"] >= 0.68, f"[{browser_name}-{tag}] Theatre clearRatio too low: {m}"
    assert m["barBottom"] <= m["winH"] + 1, f"[{browser_name}-{tag}] Theatre bar clipped below viewport: {m}"
    assert m["hudRight"] < m["exitBtnLeft"] - 4, f"[{browser_name}-{tag}] Theatre HUD overlaps exit btn: {m}"
    assert m["exitVisible"], f"[{browser_name}-{tag}] Theatre exit button missing/too small: {m}"
    assert m["waClearNext"] >= 76, f"[{browser_name}-{tag}] Next button inside 76px WA zone: {m}"
    assert m["waClearInfo"] >= 76, f"[{browser_name}-{tag}] SceneInfo inside 76px WA zone: {m}"
    return m


def wait_frames(page, n=3):
    page.evaluate(f"() => new Promise(r => {{ let i=0; const f=()=>{{ if(++i>={n}) r(); else requestAnimationFrame(f); }}; requestAnimationFrame(f); }})")


def main():
    httpd, port = start_server()
    base_url = f"http://127.0.0.1:{port}/index.html"
    report = {"browsers": {}, "ok": True}

    try:
        with sync_playwright() as p:
            for browser_name in ("chromium", "webkit"):
                browser = getattr(p, browser_name).launch(headless=True)
                context = browser.new_context(viewport={"width": 1280, "height": 800})
                page = context.new_page()

                console_errors = []
                page_errors = []
                failed_reqs = []
                page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: page_errors.append(str(e)))
                page.on("requestfailed", lambda r: failed_reqs.append(f"{r.url}: {r.failure}"))

                # 1. Production bare URL check (no __film, read-only __sim)
                page.goto(base_url, wait_until="domcontentloaded")
                page.wait_for_function("() => window.__ready === true", timeout=10000)
                wait_frames(page, 4)
                prod_api = page.evaluate("""() => ({
                    hasFilm: window.__film !== undefined,
                    hasGetState: typeof (window.__sim && window.__sim.getState) === 'function',
                    hasAnswerQuiz: typeof (window.__sim && window.__sim.answerQuiz) !== 'undefined',
                    hasResetProgress: typeof (window.__sim && window.__sim.resetProgress) !== 'undefined',
                    hasGoTo: typeof (window.__sim && window.__sim.goTo) !== 'undefined',
                })""")
                assert not prod_api["hasFilm"], f"[{browser_name}] __film leaked on bare URL"
                assert prod_api["hasGetState"], f"[{browser_name}] read-only __sim.getState missing"
                assert not (prod_api["hasAnswerQuiz"] or prod_api["hasResetProgress"] or prod_api["hasGoTo"]), f"[{browser_name}] mutators leaked: {prod_api}"

                # 2. Desktop 1280x800 calm minimal shell checks
                page.goto(dbg_url(base_url, "s=0&lang=zh-HK"), wait_until="domcontentloaded")
                page.wait_for_function("() => window.__ready === true", timeout=10000)
                wait_frames(page, 5)
                assert_layout_clean(page, f"{browser_name}-1280-s0")

                shell = page.evaluate("""() => {
                    const top = document.querySelector('.top').getBoundingClientRect();
                    const stage = document.getElementById('stage').getBoundingClientRect();
                    const deskBtns = ['#btn-tour', '#btn-handbook', '#btn-quiz', '#btn-theatre']
                        .map(sel => {
                            const el = document.querySelector(sel);
                            const cs = el ? getComputedStyle(el) : null;
                            return { sel, visible: Boolean(el && cs.display !== 'none' && el.getBoundingClientRect().width > 0) };
                        });
                    const telDesk = getComputedStyle(document.getElementById('btn-telemetry-toggle')).display;
                    return {
                        topH: top.height,
                        stageRatio: stage.height / window.innerHeight,
                        stageH: stage.height,
                        deskBtns,
                        telHiddenOnDesk: telDesk === 'none',
                        hasPerspective: Boolean(document.getElementById('perspective-group')),
                        hasDockRow3: Boolean(document.getElementById('dock-row-3')),
                        stationCount: document.querySelectorAll('#dock-pills-1 .dock-pill').length,
                        scenarioCount: document.querySelectorAll('#dock-pills-2 .dock-pill').length,
                        quizBadge: (document.querySelector('#btn-quiz .ico-badge') || {}).textContent || '',
                        scaleText: (document.getElementById('stage-scale') || {}).textContent || '',
                    };
                }""")
                assert shell["topH"] <= 56, f"[{browser_name}] .top too tall: {shell['topH']}"
                assert shell["stageRatio"] >= 0.48, f"[{browser_name}] stage ratio < 0.48: {shell['stageRatio']:.3f}"
                assert all(b["visible"] for b in shell["deskBtns"]), f"[{browser_name}] missing desktop tool btn: {shell['deskBtns']}"
                assert shell["telHiddenOnDesk"], f"[{browser_name}] #btn-telemetry-toggle visible on desktop"
                assert not shell["hasPerspective"], f"[{browser_name}] #perspective-group must be removed"
                assert not shell["hasDockRow3"], f"[{browser_name}] #dock-row-3 must be removed"
                assert shell["stationCount"] == 7, f"[{browser_name}] expected 7 station pills, got {shell['stationCount']}"
                assert shell["scenarioCount"] >= 3, f"[{browser_name}] expected >= 3 scenario pills"
                assert shell["quizBadge"] == "24", f"[{browser_name}] expected quiz badge 24, got {shell['quizBadge']}"
                assert "1:1" in shell["scaleText"], f"[{browser_name}] expected 1:1 scale badge, got {shell['scaleText']}"

                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_01_desktop_s0_point.png"))

                # 3. 3-state console mode growth check + screenshot
                h_full = shell["stageH"]
                page.click("#btn-console-mode")
                wait_frames(page, 4)
                h_sliders = page.evaluate("() => document.getElementById('stage').getBoundingClientRect().height")
                page.click("#btn-console-mode")
                wait_frames(page, 4)
                h_hidden = page.evaluate("() => document.getElementById('stage').getBoundingClientRect().height")
                assert h_sliders > h_full + 40, f"[{browser_name}] sliders mode did not grow stage: {h_full} -> {h_sliders}"
                assert h_hidden > h_sliders + 40, f"[{browser_name}] hidden mode did not grow stage: {h_sliders} -> {h_hidden}"
                if browser_name == "chromium":
                    page.evaluate("() => { window.__sim.goTo(2, 0, { mode: 'bisector', kineticDemo: true }); }")
                    wait_frames(page, 5)
                    page.screenshot(path=str(SHOTS_DIR / "v5_08_desktop_max_canvas.png"))
                page.click("#btn-console-mode")
                wait_frames(page, 3)

                # 4. All 7 stations x all scenarios: equal aspect + clean layout
                aspect_ok = 0
                for s_idx in range(7):
                    page.evaluate(f"() => window.__sim.goTo({s_idx}, 0)")
                    wait_frames(page, 3)
                    scen_ids = page.evaluate(f"() => window.__film.scenes[{s_idx}].scenarios.map(x => x.id)")
                    for pid in scen_ids:
                        page.evaluate(f"() => window.__sim.applyPreset('{pid}')")
                        wait_frames(page, 3)
                        pm = page.evaluate("() => window.__sim.getPlotMetrics()")
                        assert pm["hasPlot"] and pm["isGeometric"] and pm["equalAspect"], f"[{browser_name}] s{s_idx}/{pid} bad aspect: {pm}"
                        assert_layout_clean(page, f"{browser_name}-s{s_idx}-{pid}")
                        aspect_ok += 1

                        if browser_name == "chromium":
                            if pid == "g2-circle":
                                page.evaluate("() => window.__sim.setLoopFrac(0.32)")
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_02a_desktop_s2_circle.png"))
                            elif pid == "g2-bisector":
                                page.evaluate("() => window.__sim.setLoopFrac(0.32)")
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_02_desktop_s2_locus.png"))
                            elif pid == "g2-parabola":
                                page.evaluate("() => window.__sim.setLoopFrac(0.45)")
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_02b_desktop_s2_parabola.png"))
                            elif pid == "g4-standard":
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_04b_desktop_s4_standard.png"))
                            elif pid == "g4-general":
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_04c_desktop_s4_general.png"))
                            elif pid == "g5-incircle":
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_03_desktop_s5_incircle.png"))
                            elif pid == "g5-concyclic":
                                page.evaluate("() => window.__sim.setLoopFrac(0.28)")
                                wait_frames(page, 4)
                                page.screenshot(path=str(SHOTS_DIR / "v5_04_desktop_s5_concyclic.png"))

                # 5. Options popover (#btn-options -> #options-popover) on s6 obtuse
                page.evaluate("() => { window.__sim.goTo(6, 0); window.__sim.applyPreset('g6-obtuse'); }")
                wait_frames(page, 4)
                page.click("#btn-options")
                wait_frames(page, 3)
                pop = page.evaluate("""() => {
                    const p = document.getElementById('options-popover');
                    const r = p.getBoundingClientRect();
                    return {
                        open: !p.hidden && r.width > 120 && r.height > 100,
                        inView: r.top >= 0 && r.left >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight,
                        itemCount: p.querySelectorAll('.opt-item').length,
                    };
                }""")
                assert pop["open"] and pop["inView"] and pop["itemCount"] >= 5, f"[{browser_name}] Options popover bad: {pop}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_05_desktop_s6_centres_options.png"))
                # Toggle showInfo off & back on via popover
                page.click("#opt-show-info")
                wait_frames(page, 2)
                assert page.evaluate("() => window.__sim.getState().showInfo") is False, f"[{browser_name}] opt-show-info failed"
                page.click("#opt-show-info")
                wait_frames(page, 2)
                assert page.evaluate("() => window.__sim.getState().showInfo") is True
                page.keyboard.press("Escape")
                wait_frames(page, 2)
                assert page.evaluate("() => window.__sim.getState().optionsOpen") is False, f"[{browser_name}] Escape did not close options popover"

                # 6. Unified #handbook-modal (all 4 tabs + 12 cards proof expand + 6 mini-locus canvases + focus restore)
                page.focus("#btn-handbook")
                page.click("#btn-handbook")
                wait_frames(page, 4)
                assert page.evaluate("() => document.getElementById('handbook-modal').classList.contains('open')")
                # Tab: cards
                page.click('[data-hb-tab="cards"]')
                wait_frames(page, 3)
                cards_count = page.evaluate("() => document.querySelectorAll('#handbook-body .dse-card').length")
                assert cards_count == 12, f"[{browser_name}] expected 12 DSE cards, got {cards_count}"
                page.click('#handbook-body [data-dse-toggle]')
                wait_frames(page, 2)
                assert page.evaluate("() => document.querySelectorAll('#handbook-body .dse-card-steps .proof-row').length > 0"), f"[{browser_name}] DSE proof sheet missing"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_06_desktop_handbook.png"))
                # Tab: glossary (6 animated mini-locus canvases)
                page.click('[data-hb-tab="glossary"]')
                wait_frames(page, 5)
                mini_count = page.evaluate("() => document.querySelectorAll('#handbook-body .locus-mini-canvas').length")
                assert mini_count == 6, f"[{browser_name}] expected 6 mini-locus canvases, got {mini_count}"
                # Tab: handbook (teacher)
                page.click('[data-hb-tab="handbook"]')
                wait_frames(page, 2)
                assert page.evaluate("() => document.querySelectorAll('#handbook-body .hb-card').length >= 3"), f"[{browser_name}] teacher tab missing flow cards"
                # Tab: deriv
                page.click('[data-hb-tab="deriv"]')
                wait_frames(page, 2)
                assert page.evaluate("() => document.querySelectorAll('#handbook-body .notes-cl-card').length === 2"), f"[{browser_name}] deriv tab missing condition/result"
                # Escape closes & restores focus to #btn-handbook (cross-browser!)
                page.keyboard.press("Escape")
                wait_frames(page, 2)
                hb_after = page.evaluate("() => ({ open: document.getElementById('handbook-modal').classList.contains('open'), inert: Boolean(document.getElementById('app').inert), activeId: document.activeElement ? document.activeElement.id : '' })")
                assert not hb_after["open"] and not hb_after["inert"] and hb_after["activeId"] == "btn-handbook", f"[{browser_name}] handbook Escape focus restore fail: {hb_after}"

                # 7. Quiz modal: 20 MC + 4 Paper 1 LQs + focus restore
                page.focus("#btn-quiz")
                page.click("#btn-quiz")
                wait_frames(page, 3)
                page.evaluate("() => window.__sim.answerQuiz(0)")
                wait_frames(page, 2)
                assert page.evaluate("() => document.querySelectorAll('#quiz-body .mc-proof-steps .proof-row').length > 0"), f"[{browser_name}] MC proof sheet missing"
                page.evaluate("() => window.__sim.setQuizTab('long')")
                wait_frames(page, 3)
                lq_count = page.evaluate("() => document.querySelectorAll('#quiz-body .lq-card').length")
                assert lq_count == 4, f"[{browser_name}] expected 4 Paper 1 LQs, got {lq_count}"
                page.keyboard.press("Escape")
                wait_frames(page, 2)
                qz_after = page.evaluate("() => ({ open: document.getElementById('quiz-modal').classList.contains('open'), inert: Boolean(document.getElementById('app').inert), activeId: document.activeElement ? document.activeElement.id : '' })")
                assert not qz_after["open"] and not qz_after["inert"] and qz_after["activeId"] == "btn-quiz", f"[{browser_name}] quiz Escape focus restore fail: {qz_after}"

                # 8. Seamless Tour mode (V5.4 Match-Cut One-Take Continuity: 0px camera seams, non-occluding ribbon, tweens)
                pre_tour_h = page.evaluate("() => document.getElementById('stage').getBoundingClientRect().height")
                page.evaluate("() => { window.__sim.goTo(0, 0); window.__sim.toggleTour(true); }")
                wait_frames(page, 4)
                enter_state = page.evaluate("() => ({ tourCinema: window.__sim.getState().tourCinema, consoleMode: window.__sim.getState().consoleMode, stageH: document.getElementById('stage').getBoundingClientRect().height })")
                assert enter_state["tourCinema"] is True and enter_state["consoleMode"] == "hidden", f"[{browser_name}] Tour Cinema did not activate: {enter_state}"
                assert enter_state["stageH"] > pre_tour_h + 40, f"[{browser_name}] Tour Cinema did not grow stage: {pre_tour_h} -> {enter_state['stageH']}"

                def sample_anchor(scene_idx, ticks_half_sec, wx, wy):
                    return page.evaluate("""([idx, ticks, wx, wy]) => {
                        window.__film.startScene(idx);
                        for (let i = 0; i < ticks; i++) window.__film.tick(0.5);
                        window.__film.pause();
                        window.__film.draw();
                        const p = window.__film.E.sc._p;
                        return { x: p.X(wx), y: p.Y(wy), beat: window.__film.E.beatIdx };
                    }""", [scene_idx, ticks_half_sec, wx, wy])

                # s0 Beat 0 (0-5s): 2 points connected into PA=3 segment (no circle yet)
                t_s0_b0 = page.evaluate("""() => {
                    window.__film.startScene(0);
                    for (let i = 0; i < 9; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, h: window.__film.E.st.circH, k: window.__film.E.st.circK, r: window.__film.E.st.circR };
                }""")
                assert t_s0_b0["beat"] == 0 and t_s0_b0["h"] == 0 and t_s0_b0["r"] == 3, f"[{browser_name}] s0 Beat 0 mismatch: {t_s0_b0}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_09a_s0_b0_segment.png"))

                # s0 Beat 2 (10.0-14.5s, delay 0.4s, dur 2.2s): concentric expand r: 3->5 at (0,0)
                t_s0_b2_mid = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 14; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, tourTime: window.__film.E.tourTime, h: window.__film.E.st.circH, k: window.__film.E.st.circK, r: window.__film.E.st.circR };
                }""")
                assert t_s0_b2_mid["beat"] == 2 and t_s0_b2_mid["h"] == 0 and t_s0_b2_mid["k"] == 0 and 3.1 < t_s0_b2_mid["r"] < 4.95, f"[{browser_name}] s0 Beat 2 did not expand smoothly: {t_s0_b2_mid}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_09b_s0_b2_expand.png"))

                t_s0_b2_end = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 4; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, h: window.__film.E.st.circH, k: window.__film.E.st.circK, r: window.__film.E.st.circR };
                }""")
                assert t_s0_b2_end["beat"] == 2 and t_s0_b2_end["h"] == 0 and t_s0_b2_end["k"] == 0 and abs(t_s0_b2_end["r"] - 5) < 1e-6, f"[{browser_name}] s0 Beat 2 did not settle at (0,0,5): {t_s0_b2_end}"

                # s0 Beat 3 (14.5-19.5s, delay 0.85s, dur 2.2s): hold during delay, mid-shift, settle at (3,4,5)
                t_s0_b3_delay = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 3; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, tourTime: window.__film.E.tourTime, h: window.__film.E.st.circH, k: window.__film.E.st.circK, r: window.__film.E.st.circR };
                }""")
                assert t_s0_b3_delay["beat"] == 3 and t_s0_b3_delay["h"] == 0 and abs(t_s0_b3_delay["r"] - 5) < 1e-6, f"[{browser_name}] s0 Beat 3 did not hold during tweenDelay: {t_s0_b3_delay}"

                t_s0_b3_mid = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 3; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, tourTime: window.__film.E.tourTime, h: window.__film.E.st.circH, k: window.__film.E.st.circK, r: window.__film.E.st.circR };
                }""")
                assert t_s0_b3_mid["beat"] == 3 and 0.1 < t_s0_b3_mid["h"] < 2.95 and abs(t_s0_b3_mid["r"] - 5) < 1e-6, f"[{browser_name}] s0 Beat 3 did not shift smoothly: {t_s0_b3_mid}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_09c_s0_b3_shift.png"))

                t_s0 = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 4; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    const p = window.__film.E.sc._p;
                    return { beat: window.__film.E.beatIdx, h: window.__film.E.st.circH, k: window.__film.E.st.circK, r: window.__film.E.st.circR, ox: p.X(3), oy: p.Y(4) };
                }""")
                assert t_s0["beat"] == 3 and abs(t_s0["h"] - 3) < 1e-6 and abs(t_s0["k"] - 4) < 1e-6 and abs(t_s0["r"] - 5) < 1e-6, f"[{browser_name}] Tour s0 hero circle mismatch: {t_s0}"

                # Inter-station non-occluding Chapter Ribbon transition s0 -> s1
                cc_show = page.evaluate("""() => {
                    window.__film.finishTourStation();
                    window.__film.pause();
                    const el = document.getElementById('tour-chapter-card');
                    const r = el.getBoundingClientRect();
                    const sr = document.getElementById('stage').getBoundingClientRect();
                    return {
                        vis: window.__sim.getState().chapterCardVisible,
                        cls: el.classList.contains('show'),
                        title: document.getElementById('tcc-title').textContent,
                        kicker: document.getElementById('tcc-kicker').textContent,
                        h: r.height,
                        bottom: r.bottom,
                        stageTop: sr.top,
                        stageH: sr.height,
                    };
                }""")
                assert cc_show["vis"] and cc_show["cls"] and "2" in cc_show["kicker"], f"[{browser_name}] Chapter 2 ribbon did not appear: {cc_show}"
                assert cc_show["h"] < 140 and cc_show["bottom"] < cc_show["stageTop"] + cc_show["stageH"] * 0.42, f"[{browser_name}] Chapter ribbon occluded canvas center: {cc_show}"
                page.wait_for_timeout(340)  # let opacity transition complete
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_12_tour_chapter_card.png"))

                # Resume past gap into s1 and verify ribbon hides + Seam 1 (s0 end -> s1 start) < 1px
                cc_hide = page.evaluate("""() => {
                    window.__film.play();
                    window.__film.tick(0.95);
                    window.__film.pause();
                    window.__film.draw();
                    const p = window.__film.E.sc._p;
                    return { vis: window.__sim.getState().chapterCardVisible, cls: document.getElementById('tour-chapter-card').classList.contains('show'), sceneIdx: window.__sim.getState().sceneIdx, ox: p.X(3), oy: p.Y(4) };
                }""")
                assert not cc_hide["vis"] and not cc_hide["cls"] and cc_hide["sceneIdx"] == 1, f"[{browser_name}] Chapter ribbon did not hide on s1 entry: {cc_hide}"
                assert abs(cc_hide["ox"] - t_s0["ox"]) < 1.0 and abs(cc_hide["oy"] - t_s0["oy"]) < 1.0, f"[{browser_name}] Seam s0->s1 pixel jump: s0=({t_s0['ox']},{t_s0['oy']}) vs s1=({cc_hide['ox']},{cc_hide['oy']})"

                # s1 Beat 1 (5.5-11.0s): midpoint M(3,4) = hero centre O spotlight
                t_s1 = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 17; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, x1: window.__film.E.st.x1, y1: window.__film.E.st.y1, x2: window.__film.E.st.x2, y2: window.__film.E.st.y2 };
                }""")
                assert t_s1 == {"beat": 1, "x1": 6, "y1": 0, "x2": 0, "y2": 8}, f"[{browser_name}] Tour s1 hero chord mismatch: {t_s1}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_10_tour_hero_s1.png"))

                # Seam 2: s1 end (3,4) == s2 start (3,4)
                s1_end = sample_anchor(1, 32, 3, 4)
                s2_start = sample_anchor(2, 0, 3, 4)
                assert abs(s1_end["x"] - s2_start["x"]) < 1.0 and abs(s1_end["y"] - s2_start["y"]) < 1.0, f"[{browser_name}] Seam s1->s2 pixel jump: {s1_end} vs {s2_start}"

                # s2 Beat 1 (5.5-11.5s): hero bisector trace + ghost circle screenshot
                t_s2 = page.evaluate("""() => {
                    window.__film.startScene(2);
                    for (let i = 0; i < 17; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, mode: window.__film.E.st.mode, ax: window.__film.E.st.locusAx, ay: window.__film.E.st.locusAy, bx: window.__film.E.st.locusBx, by: window.__film.E.st.locusBy };
                }""")
                assert t_s2 == {"beat": 1, "mode": "bisector", "ax": 6, "ay": 0, "bx": 0, "by": 8}, f"[{browser_name}] Tour s2 hero bisector mismatch: {t_s2}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_11_tour_hero_s2.png"))

                # Seam 3: s2 end (0,0) == s3 start (0,0)
                s2_end = sample_anchor(2, 34, 0, 0)
                s3_start = sample_anchor(3, 0, 0, 0)
                assert abs(s2_end["x"] - s3_start["x"]) < 1.0 and abs(s2_end["y"] - s3_start["y"]) < 1.0, f"[{browser_name}] Seam s2->s3 pixel jump: {s2_end} vs {s3_start}"

                # s3 Beat 0 trap (-0.5) -> Beat 1 delayed rotation -> locked 90 deg (-2) -> Beat 2 foot O(3,4) to 3x+4y=0 (d=5)
                t_s3_trap = page.evaluate("""() => {
                    window.__film.startScene(3);
                    for (let i = 0; i < 4; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, m2: window.__film.E.st.m2, c1: window.__film.E.st.c1, c2: window.__film.E.st.c2 };
                }""")
                assert t_s3_trap["beat"] == 0 and abs(t_s3_trap["m2"] - (-0.5)) < 1e-6 and t_s3_trap["c1"] == 0 and t_s3_trap["c2"] == 0, f"[{browser_name}] s3 Beat 0 trap mismatch: {t_s3_trap}"
                t_s3_mid = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 10; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, m2: window.__film.E.st.m2 };
                }""")
                assert t_s3_mid["beat"] == 1 and -1.95 < t_s3_mid["m2"] < -0.55, f"[{browser_name}] s3 Beat 1 did not rotate smoothly: {t_s3_mid}"
                t_s3_lock = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 5; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, m2: window.__film.E.st.m2 };
                }""")
                assert t_s3_lock["beat"] == 1 and abs(t_s3_lock["m2"] - (-2)) < 1e-6, f"[{browser_name}] s3 Beat 1 did not lock at -2: {t_s3_lock}"
                t_s3_foot = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 13; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    const p = window.__film.E.sc._p;
                    return { beat: window.__film.E.beatIdx, m1: window.__film.E.st.m1, px: window.__film.E.st.px, py: window.__film.E.st.py, ox: p.X(3), oy: p.Y(4) };
                }""")
                assert t_s3_foot["beat"] == 2 and abs(t_s3_foot["m1"] - (-0.75)) < 1e-6 and t_s3_foot["px"] == 3 and t_s3_foot["py"] == 4, f"[{browser_name}] s3 Beat 2 foot mismatch: {t_s3_foot}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_12b_tour_s3_foot_d5.png"))

                # Seam 4: s3 end (3,4) == s4 start (3,4)
                s4_start = sample_anchor(4, 0, 3, 4)
                assert abs(t_s3_foot["ox"] - s4_start["x"]) < 1.0 and abs(t_s3_foot["oy"] - s4_start["y"]) < 1.0, f"[{browser_name}] Seam s3->s4 pixel jump: {t_s3_foot} vs {s4_start}"

                # s4 Beat 1 tangent at F(0,0) on Hero Circle O(3,4), r=5
                t_s4_tan = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 20; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, cx: window.__film.E.st.lineCx, cy: window.__film.E.st.lineCy, lineB: window.__film.E.st.lineB };
                }""")
                assert t_s4_tan["beat"] == 1 and t_s4_tan["cx"] == 3 and t_s4_tan["cy"] == 4 and abs(t_s4_tan["lineB"]) < 1e-6, f"[{browser_name}] s4 Beat 1 tangent mismatch: {t_s4_tan}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_12c_tour_s4_hero_tangent.png"))

                # s4 Beat 2 (11.5-17.5s, delay 0.6s, dur 2.2s): hold at 0 -> tween -> settle at 6.25 (diameter)
                t_s4_delay = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 4; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, lineB: window.__film.E.st.lineB };
                }""")
                assert t_s4_delay["beat"] == 2 and abs(t_s4_delay["lineB"]) < 1e-6, f"[{browser_name}] s4 Beat 2 did not hold during delay: {t_s4_delay}"
                t_s4_mid = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 3; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, lineB: window.__film.E.st.lineB };
                }""")
                assert t_s4_mid["beat"] == 2 and 0.1 < t_s4_mid["lineB"] < 6.15, f"[{browser_name}] s4 Beat 2 did not tween smoothly: {t_s4_mid}"
                t_s4_end = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 7; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    const p = window.__film.E.sc._p;
                    return { beat: window.__film.E.beatIdx, lineB: window.__film.E.st.lineB, ox: p.X(3), oy: p.Y(4) };
                }""")
                assert t_s4_end["beat"] == 2 and abs(t_s4_end["lineB"] - 6.25) < 1e-6, f"[{browser_name}] s4 Beat 2 did not settle at 6.25: {t_s4_end}"

                # Seam 5: s4 end (3,4) == s5 start (3,4)
                s5_start = sample_anchor(5, 0, 3, 4)
                assert abs(t_s4_end["ox"] - s5_start["x"]) < 1.0 and abs(t_s4_end["oy"] - s5_start["y"]) < 1.0, f"[{browser_name}] Seam s4->s5 pixel jump: {t_s4_end} vs {s5_start}"

                # s5 Beat 0 (0-6.0s): Thales on Hero Circle B(6,0)-C(0,8) docked at A(0,0)
                t_s5_thales = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 11; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, ax: window.__film.E.st.locusAx, by: window.__film.E.st.locusBy };
                }""")
                assert t_s5_thales == {"beat": 0, "ax": 6, "by": 8}, f"[{browser_name}] s5 Beat 0 Thales hero mismatch: {t_s5_thales}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_13_tour_s5_thales_hero.png"))

                # s5 Beat 2 (12.0-18.0s): inflated incircle + 3 perpendicular tangent radii
                s5_end = sample_anchor(5, 35, 3, 4)
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_13b_tour_s5_incircle.png"))

                # Seam 6: s5 end (3,4) == s6 start (3,4)
                s6_start = sample_anchor(6, 0, 3, 4)
                assert abs(s5_end["x"] - s6_start["x"]) < 1.0 and abs(s5_end["y"] - s6_start["y"]) < 1.0, f"[{browser_name}] Seam s5->s6 pixel jump: {s5_end} vs {s6_start}"

                # s6 Beat 2 (12.0-19.0s, delay 0.9s, dur 2.8s): hold during delay -> mid-morph -> settled (-2.5, 5)
                t_s6_delay = page.evaluate("""() => {
                    window.__film.startScene(6);
                    for (let i = 0; i < 25; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, cx: window.__film.E.st.cx, cy: window.__film.E.st.cy };
                }""")
                assert t_s6_delay["beat"] == 2 and abs(t_s6_delay["cx"]) < 1e-6, f"[{browser_name}] s6 Beat 2 did not hold during tweenDelay: {t_s6_delay}"
                t_s6_mid = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 4; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { beat: window.__film.E.beatIdx, cx: window.__film.E.st.cx, cy: window.__film.E.st.cy };
                }""")
                assert t_s6_mid["beat"] == 2 and -2.45 < t_s6_mid["cx"] < -0.05, f"[{browser_name}] s6 Beat 2 did not tween smoothly: {t_s6_mid}"
                t_s6_end = page.evaluate("""() => {
                    window.__film.play();
                    for (let i = 0; i < 5; i++) window.__film.tick(0.5);
                    window.__film.pause();
                    window.__film.draw();
                    return { cx: window.__film.E.st.cx, cy: window.__film.E.st.cy };
                }""")
                assert abs(t_s6_end["cx"] - (-2.5)) < 1e-6 and abs(t_s6_end["cy"] - 5) < 1e-6, f"[{browser_name}] s6 Beat 2 did not settle at (-2.5, 5): {t_s6_end}"
                wait_frames(page, 3)
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_14_tour_s6_obtuse_twist.png"))

                # 8b. V5.6/V5.7 Tour Zero-Occlusion & Left-Side Unibird Audit across ALL 7 stations x ALL 22 tour beats (2 timestamps each)
                tour_beats_ok = 0
                shot_targets = {
                    (0, 1, 0.85): "v57_tour_s0_b1.png",
                    (4, 0, 0.85): "v57_tour_s4_b0.png",
                    (6, 2, 0.85): "v57_tour_s6_b2.png",
                }
                for si in range(7):
                    n_beats = page.evaluate("""(si) => {
                        window.__film.startScene(si);
                        window.__film.pause();
                        const tl = window.__film.getTourTimeline(window.__film.E.sc.id, 'zh');
                        return (tl && tl.cues) ? tl.cues.length : 0;
                    }""", si)
                    for bi in range(n_beats):
                        for frac in (0.35, 0.85):
                            occ = page.evaluate("""({si, bi, frac}) => {
                                const f = window.__film;
                                f.enterTourCue(bi);
                                const tl = f.getTourTimeline(f.E.sc.id, 'zh');
                                const cue = tl.cues[bi];
                                const dur = Math.max(0.2, (cue.tEnd || 0) - (cue.tStart || 0));
                                f.E.t = dur * frac;
                                f.pause();
                                f.draw();
                                window.__sim.stepTutorMotion(0.75);
                                return {
                                    ...window.__sim.getTutorOcclusion(),
                                    plotArea: f.E.sc._p ? f.E.sc._p.a : null,
                                };
                            }""", {"si": si, "bi": bi, "frac": frac})
                            ov = occ["overlap"]
                            assert ov["labelArea"] == 0 and ov["tickArea"] == 0 and ov["uiArea"] == 0, (
                                f"[{browser_name}] V5.7 tour occlusion s{si} b{bi} @{frac}: overlap={ov}, tutor={occ['tutor']}"
                            )
                            assert occ["plotArea"] and occ["tutor"]["x"] < occ["plotArea"]["x"], (
                                f"[{browser_name}] V5.7 Unibird not on left side s{si} b{bi} @{frac}: x={occ['tutor']['x']} vs plotLeft={occ['plotArea']['x'] if occ['plotArea'] else None}"
                            )
                            assert occ["tutor"]["facing"] == 1, (
                                f"[{browser_name}] V5.7 left Unibird should face right s{si} b{bi} @{frac}: facing={occ['tutor']['facing']}"
                            )
                            if browser_name == "chromium" and (si, bi, frac) in shot_targets:
                                wait_frames(page, 2)
                                page.screenshot(path=str(SHOTS_DIR / shot_targets[(si, bi, frac)]))
                        tour_beats_ok += 1
                assert tour_beats_ok == 22, f"[{browser_name}] Expected 22 tour beats checked, got {tour_beats_ok}"

                # Exit Tour and confirm consoleMode restores to full
                page.evaluate("() => window.__sim.toggleTour(false)")
                wait_frames(page, 3)
                exit_state = page.evaluate("() => ({ tourCinema: window.__sim.getState().tourCinema, consoleMode: window.__sim.getState().consoleMode, ccVis: window.__sim.getState().chapterCardVisible })")
                assert not exit_state["tourCinema"] and exit_state["consoleMode"] == "full" and not exit_state["ccVis"], f"[{browser_name}] Tour exit failed to restore state: {exit_state}"

                # 8c. V5.6/V5.7 Real Mouse Drag E2E Audit across all 7 stations (mutates state + syncs slider input & .sval text + zero pan)
                def drag_handle_real(handle_id, dx_px, dy_px):
                    info = page.evaluate("""(hid) => {
                        const c = document.getElementById('screen');
                        const r = c.getBoundingClientRect();
                        const hs = window.__sim.getHandles();
                        const h = hs.find(item => item.id === hid);
                        return h ? { x: r.left + h.x, y: r.top + h.y, wx: h.wx, wy: h.wy } : null;
                    }""", handle_id)
                    assert info is not None, f"[{browser_name}] Handle {handle_id} not found"
                    page.mouse.move(info["x"], info["y"])
                    page.mouse.down()
                    for step in range(1, 5):
                        page.mouse.move(info["x"] + dx_px * step / 4, info["y"] + dy_px * step / 4)
                    page.mouse.up()
                    wait_frames(page, 3)

                def slider_info(key):
                    return page.evaluate("""(k) => {
                        const wrap = document.querySelector(`#controls .slider[data-slider-key="${k}"]`);
                        if (!wrap) return null;
                        const inp = wrap.querySelector('input[type="range"]');
                        const out = wrap.querySelector('.sval');
                        return { val: inp ? Number(inp.value) : null, text: out ? out.textContent.trim() : '' };
                    }""", key)

                def slider_val(key):
                    inf = slider_info(key)
                    return inf["val"] if inf else None

                def assert_slider_synced(key, expected, ctx_label):
                    inf = slider_info(key)
                    assert inf is not None, f"[{browser_name}] {ctx_label}: missing slider '{key}'"
                    assert abs(inf["val"] - expected) < 1e-6, f"[{browser_name}] {ctx_label}: slider '{key}' val {inf['val']} != {expected}"
                    assert inf["text"] != "" and str(round(expected * 100) / 100).rstrip("0").rstrip(".") in inf["text"].replace("−", "-"), (
                        f"[{browser_name}] {ctx_label}: slider '{key}' label '{inf['text']}' mismatch expected {expected}"
                    )

                def read_st():
                    return page.evaluate("() => ({ ...window.__film.E.st, view: window.__sim.getView() })")

                real_drag_ok = 0
                # s0: g0-shift drag 'A' and 'P'
                page.evaluate("() => { window.__sim.goTo(0, 0); window.__sim.applyPreset('g0-shift'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("A", 42, -32)
                after = read_st()
                assert (after["circH"] != before["circH"] or after["circK"] != before["circK"]), f"[{browser_name}] s0 drag A failed: {before} -> {after}"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s0 drag A panned canvas: {after['view']}"
                assert_slider_synced("circH", after["circH"], "s0 drag A")
                assert_slider_synced("circK", after["circK"], "s0 drag A")
                real_drag_ok += 1

                # s1: g1-segment drag 'A' (checks y1!) and 'B'
                page.evaluate("() => { window.__sim.goTo(1, 0); window.__sim.applyPreset('g1-segment'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("A", -24, -40)
                mid = read_st()
                assert mid["y1"] != before["y1"], f"[{browser_name}] s1 drag A y1 failed: {before['y1']} -> {mid['y1']}"
                assert_slider_synced("y1", mid["y1"], "s1 drag A")
                drag_handle_real("B", 38, -28)
                after = read_st()
                assert (after["x2"] != mid["x2"] or after["y2"] != mid["y2"]), f"[{browser_name}] s1 drag B failed"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s1 drag B panned canvas"
                assert_slider_synced("x2", after["x2"], "s1 drag B")
                assert_slider_synced("y2", after["y2"], "s1 drag B")
                real_drag_ok += 1

                # s2: g2-parabola drag 'F'
                page.evaluate("() => { window.__sim.goTo(2, 0); window.__sim.applyPreset('g2-parabola'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("F", 38, -28)
                after = read_st()
                assert (after["locusFocusX"] != before["locusFocusX"] or after["locusFocusY"] != before["locusFocusY"]), f"[{browser_name}] s2 drag F failed"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s2 drag F panned canvas"
                assert_slider_synced("locusFocusX", after["locusFocusX"], "s2 drag F")
                assert_slider_synced("locusFocusY", after["locusFocusY"], "s2 drag F")
                real_drag_ok += 1

                # s3: g3-perp drag 'M2'
                page.evaluate("() => { window.__sim.goTo(3, 0); window.__sim.applyPreset('g3-perp'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("M2", 0, -48)
                after = read_st()
                assert after["kineticDemo"] is False and after["m2"] != before["m2"], f"[{browser_name}] s3 drag M2 failed: {before['m2']} -> {after['m2']}, kin={after['kineticDemo']}"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s3 drag M2 panned canvas"
                assert_slider_synced("m2", after["m2"], "s3 drag M2")
                real_drag_ok += 1

                # s4: g4-standard drag 'O', then g4-general drag 'O'
                page.evaluate("() => { window.__sim.goTo(4, 0); window.__sim.applyPreset('g4-standard'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("O", -36, -24)
                after = read_st()
                assert (after["circH"] != before["circH"] or after["circK"] != before["circK"]), f"[{browser_name}] s4 standard drag O failed"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s4 standard drag O panned canvas"
                assert_slider_synced("circH", after["circH"], "s4 standard drag O")
                assert_slider_synced("circK", after["circK"], "s4 standard drag O")
                page.evaluate("() => { window.__sim.applyPreset('g4-general'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("O", 44, -36)
                after = read_st()
                assert (after["D"] != before["D"] or after["E"] != before["E"]), f"[{browser_name}] s4 general drag O failed: D={before['D']}->{after['D']}, E={before['E']}->{after['E']}"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s4 general drag O panned canvas"
                real_drag_ok += 1

                # s5: g5-concyclic drag 'U'
                page.evaluate("() => { window.__sim.goTo(5, 0); window.__sim.applyPreset('g5-concyclic'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("U", -36, -32)
                after = read_st()
                assert after["kineticDemo"] is False and (after["extUx"] != before["extUx"] or after["extUy"] != before["extUy"]), f"[{browser_name}] s5 drag U failed"
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s5 drag U panned canvas"
                assert_slider_synced("extUx", after["extUx"], "s5 drag U")
                assert_slider_synced("extUy", after["extUy"], "s5 drag U")
                real_drag_ok += 1

                # s6: g6-right drag 'A' and 'B' (left of x=2 AND vertically y!=0 — matching user screenshot!)
                page.evaluate("() => { window.__sim.goTo(6, 0); window.__sim.applyPreset('g6-right'); }")
                wait_frames(page, 3)
                before = read_st()
                drag_handle_real("A", -30, -30)
                mid = read_st()
                assert (mid["ax"] != before["ax"] or mid["ay"] != before["ay"]), f"[{browser_name}] s6 drag A failed"
                assert_slider_synced("ax", mid["ax"], "s6 drag A")
                assert_slider_synced("ay", mid["ay"], "s6 drag A")
                # Drag B way left (past x=2) and downward (by != 0)
                drag_handle_real("B", -140, 60)
                after = read_st()
                assert after["bx"] < 2 and after["by"] != 0, f"[{browser_name}] s6 drag B left+down failed: bx={after['bx']}, by={after['by']}"
                assert_slider_synced("bx", after["bx"], "s6 drag B")
                assert_slider_synced("by", after["by"], "s6 drag B")
                assert abs(after["view"]["panX"]) < 1e-6 and abs(after["view"]["panY"]) < 1e-6, f"[{browser_name}] s6 drag panned canvas"
                page.evaluate("() => window.__sim.stepTutorMotion(0.8)")
                wait_frames(page, 2)
                s6_occ = page.evaluate("() => ({ occ: window.__sim.getTutorOcclusion(), pa: window.__film.E.sc._p.a })")
                assert s6_occ["occ"]["tutor"]["x"] < s6_occ["pa"]["x"], f"[{browser_name}] s6 Lab Unibird not on left: {s6_occ}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v57_lab_s6_left_bird_drag.png"))
                real_drag_ok += 1
                assert real_drag_ok == 7

                # 8b. V5.9 Four Centres: 0-centre allowed, decoupled Pts & Lines groups, independent per-centre lines, all 12 lines ON, EN zero CJK leak
                page.evaluate("() => { window.__sim.goTo(6, 0); window.__sim.applyPreset('g6-construct'); }")
                wait_frames(page, 4)
                btn_info = page.evaluate("""() => {
                    const out = {};
                    ['O', 'I', 'G', 'H', 'ALL'].forEach(k => {
                        const b = document.querySelector(`[data-centre="${k}"]`);
                        const dot = b ? b.querySelector('.c-dot') : null;
                        const lb = document.querySelector(`[data-centre-line="${k}"]`);
                        const bar = lb ? lb.querySelector('.c-line') : null;
                        out[k] = b ? {
                            pressed: b.getAttribute('aria-pressed'),
                            dotBg: dot ? getComputedStyle(dot).backgroundColor : '',
                            linePressed: lb ? lb.getAttribute('aria-pressed') : null,
                            lineBg: bar ? getComputedStyle(bar).backgroundColor : '',
                        } : null;
                    });
                    return out;
                }""")
                assert all(btn_info[k] is not None and btn_info[k]["linePressed"] is not None for k in ('O', 'I', 'G', 'H', 'ALL')), f"[{browser_name}] missing dual centre buttons: {btn_info}"
                dot_colors = {btn_info[k]["dotBg"] for k in ('O', 'I', 'G', 'H')}
                line_colors = {btn_info[k]["lineBg"] for k in ('O', 'I', 'G', 'H')}
                assert len(dot_colors) == 4 and dot_colors == line_colors, f"[{browser_name}] dot/line colors mismatched: dots={dot_colors}, lines={line_colors}"
                assert btn_info["O"]["pressed"] == "true" and btn_info["O"]["linePressed"] == "true" and btn_info["I"]["pressed"] == "false", f"[{browser_name}] g6-construct initial toggle bad: {btn_info}"

                # Clicking sole active centre O turns it OFF -> 0 centres, 0 lines!
                page.click('[data-centre="O"]')
                wait_frames(page, 3)
                st_zero = read_st()
                assert not any(st_zero[f"show{k}"] for k in ('O', 'I', 'G', 'H')) and not any(st_zero[f"line{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] zero-centre toggle failed: {st_zero}"
                cap_zero = page.evaluate("() => (document.querySelector('.construct-caption') || {}).textContent || ''")
                assert "未選擇四心" in cap_zero, f"[{browser_name}] zero-centre caption bad: {cap_zero!r}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v59_s6_zero_centres.png"))

                # Turn O back on (point + line) and verify step slider 4 & caption lock in sync
                page.click('[data-centre="O"]')
                wait_frames(page, 2)
                page.click('[data-centre-line="O"]')
                wait_frames(page, 2)
                def set_step(n):
                    page.evaluate("""(val) => {
                        const inp = document.querySelector('[data-slider-key="constrStep"] input[type="range"]');
                        inp.value = String(val);
                        inp.dispatchEvent(new Event('input', { bubbles: true }));
                    }""", n)
                    wait_frames(page, 3)
                set_step(4)
                cap4 = page.evaluate("() => (document.querySelector('.construct-caption') || {}).textContent || ''")
                assert cap4.startswith("4. "), f"[{browser_name}] step 4 caption desync: {cap4!r}"

                # Click Pts ALL on -> all 4 pts & all 4 lines ON; click Pts ALL again -> 0 pts & 0 lines
                page.click('[data-centre="ALL"]')
                wait_frames(page, 2)
                st_all = read_st()
                assert all(st_all[f"show{k}"] and st_all[f"line{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] Pts ALL ON failed: {st_all}"
                page.click('[data-centre="ALL"]')
                wait_frames(page, 2)
                st_none = read_st()
                assert not any(st_none[f"show{k}"] or st_none[f"line{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] Pts ALL OFF failed: {st_none}"

                # EN mode zero CJK leak inside dual groups + caption
                page.evaluate("() => window.__sim.setLanguage('en')")
                wait_frames(page, 3)
                en_s6_cjk = page.evaluate("""() => {
                    const re = /[\\u4e00-\\u9fff]/;
                    const bad = [];
                    document.querySelectorAll('[data-centre], [data-centre-line], .centre-dual-wrap, .centre-grp-lbl, .construct-caption').forEach(el => {
                        if (re.test(el.textContent || '')) bad.push(el.className + ':' + el.textContent.trim().slice(0, 30));
                        if (re.test(el.getAttribute('aria-label') || '')) bad.push(el.className + '[aria]:' + el.getAttribute('aria-label'));
                    });
                    return bad;
                }""")
                assert len(en_s6_cjk) == 0, f"[{browser_name}] EN s6 dual controls CJK leak: {en_s6_cjk}"
                page.evaluate("() => window.__sim.setLanguage('zh')")
                wait_frames(page, 2)

                # Points-only mode on g6-obtuse (starts with 4 pts ON & 0 lines ON!)
                page.evaluate("() => window.__sim.applyPreset('g6-obtuse')")
                wait_frames(page, 4)
                st_po = read_st()
                assert all(st_po[f"show{k}"] for k in ('O', 'I', 'G', 'H')) and not any(st_po[f"line{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] points-only default bad: {st_po}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v59_s6_points_only_4.png"))

                # Independent per-centre lines: toggle ONLY O and H lines while keeping all 4 pts visible
                page.click('[data-centre-line="O"]')
                wait_frames(page, 2)
                page.click('[data-centre-line="H"]')
                wait_frames(page, 3)
                st_oh = read_st()
                assert st_oh["lineO"] is True and st_oh["lineH"] is True and not st_oh["lineI"] and not st_oh["lineG"], f"[{browser_name}] independent O+H lines bad: {st_oh}"
                assert all(st_oh[f"show{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] toggling lines altered pts: {st_oh}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v59_s6_obtuse_pts4_linesOH.png"))

                # Lines ALL ON -> ALL 4 lines ON simultaneously (12 construction lines!)
                page.click('[data-centre-line="ALL"]')
                wait_frames(page, 4)
                st_12 = read_st()
                assert all(st_12[f"show{k}"] and st_12[f"line{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] Lines ALL ON failed: {st_12}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v59_s6_all_pts_all_lines.png"))
                # Lines ALL OFF -> restores points-only cleanly
                page.click('[data-centre-line="ALL"]')
                wait_frames(page, 2)
                st_back = read_st()
                assert all(st_back[f"show{k}"] for k in ('O', 'I', 'G', 'H')) and not any(st_back[f"line{k}"] for k in ('O', 'I', 'G', 'H')), f"[{browser_name}] Lines ALL OFF failed: {st_back}"

                # 8d. V5.10 Real Mouse Drag Zero-Flicker Audit on S6 obtuse (Option 1: zero camera drift, zero dock wipe, zero facing flip)
                page.evaluate("() => { window.__sim.goTo(6, 0); window.__sim.applyPreset('g6-obtuse'); }")
                wait_frames(page, 4)
                def_obt_fit = page.evaluate("() => document.getElementById('btn-zoom-fit').classList.contains('needs-fit')")
                assert not def_obt_fit, f"[{browser_name}] V5.10 g6-obtuse at 100% zoom should not trigger needs-fit"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v510_s6_default_obtuse.png"))

                page.evaluate("""() => {
                    const f = window.__film;
                    Object.assign(f.E.st, {
                        ax: -8, ay: -6, bx: 12, by: -2, cx: 16, cy: 12,
                        showO: true, showI: true, showG: true, showH: true,
                        lineO: true, lineI: true, lineG: true, lineH: true,
                        showAll: true, euler: 1,
                    });
                    f.E.mastery.s6 = 'explored';
                    f.api.refresh();
                    f.draw();
                }""")
                wait_frames(page, 3)
                page.click("#btn-zoom-fit")
                wait_frames(page, 4)
                snap0 = page.evaluate("""() => {
                    const f = window.__film;
                    const p = f.E.sc._p;
                    const c = document.getElementById('screen');
                    const r = c.getBoundingClientRect();
                    const h = window.__sim.getHandles().find(item => item.id === 'B');
                    window.__v510PillRef = document.querySelector('#dock-pills-1 .dock-pill');
                    const tOcc = window.__sim.getTutorOcclusion();
                    return {
                        sx: p.sx, x0: p.x0, y0: p.y0,
                        view: window.__sim.getView(),
                        facing: tOcc && tOcc.tutor ? tOcc.tutor.facing : null,
                        bx: r.left + h.x, by: r.top + h.y,
                    };
                }""")
                page.mouse.move(snap0["bx"], snap0["by"])
                page.mouse.down()
                wait_frames(page, 2)
                drag_offsets = [
                    (18, -8), (32, -16), (32, -16), (32, -16),
                    (-14, 14), (-38, 22), (-62, 10), (-62, 10),
                    (-22, -18), (12, -12), (24, -4), (24, -4),
                ]
                for idx, (dx, dy) in enumerate(drag_offsets):
                    page.mouse.move(snap0["bx"] + dx, snap0["by"] + dy)
                    wait_frames(page, 1)
                    cur = page.evaluate("""() => {
                        const f = window.__film;
                        const p = f.E.sc._p;
                        const tOcc = window.__sim.getTutorOcclusion();
                        return {
                            sx: p.sx, x0: p.x0, y0: p.y0,
                            view: window.__sim.getView(),
                            facing: tOcc && tOcc.tutor ? tOcc.tutor.facing : null,
                            samePill: document.querySelector('#dock-pills-1 .dock-pill') === window.__v510PillRef,
                        };
                    }""")
                    assert abs(cur["sx"] - snap0["sx"]) < 1e-9 and abs(cur["x0"] - snap0["x0"]) < 1e-9 and abs(cur["y0"] - snap0["y0"]) < 1e-9, (
                        f"[{browser_name}] V5.10 scale/bounds flickered on drag step {idx}: {snap0} vs {cur}"
                    )
                    assert abs(cur["view"]["zoom"] - snap0["view"]["zoom"]) < 1e-9 and abs(cur["view"]["panX"] - snap0["view"]["panX"]) < 1e-9 and abs(cur["view"]["panY"] - snap0["view"]["panY"]) < 1e-9, (
                        f"[{browser_name}] V5.10 view drifted on drag step {idx}: {snap0['view']} vs {cur['view']}"
                    )
                    assert cur["samePill"], f"[{browser_name}] V5.10 dock DOM was wiped/rebuilt during drag step {idx}"
                    assert cur["facing"] == snap0["facing"], f"[{browser_name}] V5.10 Unibird facing flipped during drag step {idx}: {snap0['facing']} -> {cur['facing']}"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v510_s6_obtuse_fit_drag.png"))
                page.mouse.up()
                wait_frames(page, 3)
                after_up = page.evaluate("() => ({ view: window.__sim.getView(), sx: window.__film.E.sc._p.sx })")
                assert abs(after_up["sx"] - snap0["sx"]) < 1e-9 and abs(after_up["view"]["zoom"] - snap0["view"]["zoom"]) < 1e-9 and abs(after_up["view"]["panX"] - snap0["view"]["panX"]) < 1e-9 and abs(after_up["view"]["panY"] - snap0["view"]["panY"]) < 1e-9, (
                    f"[{browser_name}] V5.10 Option 1 viewport jumped on pointerup: {snap0} vs {after_up}"
                )

                # 9. EN mode zero CJK leak (skip #btn-lang label '繁中')
                page.evaluate("() => { window.__sim.setLanguage('en'); window.__sim.goTo(5, 0); window.__sim.applyPreset('g5-incircle'); }")
                wait_frames(page, 3)
                cjk_leak = page.evaluate("""() => {
                    const re = /[\\u4e00-\\u9fff]/;
                    const bad = [];
                    document.querySelectorAll('button, h1, h2, .dock-tag, .stage-scale, #sceneinfo').forEach(el => {
                        if (el.offsetParent === null) return;
                        if (el.id !== 'btn-lang' && re.test(el.textContent || '')) bad.push((el.id || el.className) + ':' + el.textContent.trim().slice(0, 20));
                        for (const attr of ['aria-label', 'data-tip']) {
                            const v = el.getAttribute(attr) || '';
                            if (re.test(v)) bad.push((el.id || el.className) + '[' + attr + ']:' + v.slice(0, 20));
                        }
                    });
                    return { lang: document.documentElement.lang, bad };
                }""")
                assert cjk_leak["lang"] == "en" and len(cjk_leak["bad"]) == 0, f"[{browser_name}] EN CJK leak: {cjk_leak}"

                # 10. Desktop 1440x900 sanity
                page.set_viewport_size({"width": 1440, "height": 900})
                page.evaluate("() => window.__sim.setLanguage('zh')")
                wait_frames(page, 4)
                assert_layout_clean(page, f"{browser_name}-1440-s5")

                # 11. Mobile 390x844: 2 clean rows, 5 >=44px tool btns, collapsed #stage-zoom, Tour Occlusion, Theatre Mode
                page.set_viewport_size({"width": 390, "height": 844})
                page.evaluate("() => { window.__sim.goTo(0, 0); }")
                wait_frames(page, 5)
                assert_layout_clean(page, f"{browser_name}-390-s0")
                mob = page.evaluate("""() => {
                    const topBtns = ['#btn-tour', '#btn-handbook', '#btn-quiz', '#btn-telemetry-toggle', '#btn-theatre']
                        .map(sel => {
                            const el = document.querySelector(sel);
                            const r = el.getBoundingClientRect();
                            return { sel, w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 && r.height > 0 };
                        });
                    const zTog = getComputedStyle(document.getElementById('btn-zoom-toggle')).display;
                    return { topBtns, zoomCollapsed: zTog !== 'none' };
                }""")
                assert all(b["visible"] and b["w"] >= 44 and b["h"] >= 44 for b in mob["topBtns"]), f"[{browser_name}] mobile buttons <44px: {mob['topBtns']}"
                assert mob["zoomCollapsed"], f"[{browser_name}] mobile #stage-zoom should be collapsed"
                if browser_name == "chromium":
                    page.screenshot(path=str(SHOTS_DIR / "v5_07_mobile_390_compact.png"))

                # Mobile Tour zero-occlusion spot check (s0 beat 1 & s2 beat 0)
                page.evaluate("() => window.__sim.toggleTour(true)")
                for msi, mbi in ((0, 1), (2, 0)):
                    m_occ = page.evaluate("""({si, bi}) => {
                        const f = window.__film;
                        f.startScene(si);
                        f.enterTourCue(bi);
                        const tl = f.getTourTimeline(f.E.sc.id, 'zh');
                        const cue = tl.cues[bi];
                        f.E.t = Math.max(0.2, (cue.tEnd - cue.tStart) * 0.85);
                        f.pause();
                        f.draw();
                        window.__sim.stepTutorMotion(0.75);
                        return window.__sim.getTutorOcclusion();
                    }""", {"si": msi, "bi": mbi})
                    mov = m_occ["overlap"]
                    assert mov["labelArea"] == 0 and mov["tickArea"] == 0, f"[{browser_name}] mobile tour occlusion s{msi} b{mbi}: {mov}"
                    if browser_name == "chromium" and msi == 0:
                        wait_frames(page, 2)
                        page.screenshot(path=str(SHOTS_DIR / "v57_mob_tour.png"))
                page.evaluate("() => window.__sim.toggleTour(false)")
                wait_frames(page, 3)

                page.click("#btn-theatre")
                wait_frames(page, 4)
                tm = check_theatre_metrics(page, browser_name, "390")
                page.click("#btn-theatre-exit")
                wait_frames(page, 3)

                assert len(console_errors) == 0, f"[{browser_name}] console errors: {console_errors}"
                assert len(page_errors) == 0, f"[{browser_name}] page errors: {page_errors}"
                assert len(failed_reqs) == 0, f"[{browser_name}] failed requests: {failed_reqs}"

                report["browsers"][browser_name] = {
                    "ok": True,
                    "topH": round(shell["topH"], 1),
                    "stageRatio": round(shell["stageRatio"], 3),
                    "consoleHeights": [round(h_full, 1), round(h_sliders, 1), round(h_hidden, 1)],
                    "aspectScenariosOk": aspect_ok,
                    "tourOcclusionBeatsOk": tour_beats_ok,
                    "realDragStationsOk": real_drag_ok,
                    "theatreClearRatio": round(tm["clearRatio"], 3),
                    "consoleErrors": 0,
                    "pageErrors": 0,
                    "failedRequests": 0,
                }
                context.close()
                browser.close()
    finally:
        httpd.shutdown()

    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
