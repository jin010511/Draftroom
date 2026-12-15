"""Record the demo clips for the submission video.

Each scene is its own browser context so the clip can be placed on the narration timeline;
the cursor is drawn by a small overlay because Playwright's video does not render a pointer.

    python3 tools/demo_capture.py --out video/clips --grid /path/to/lcs2026.json
"""
from __future__ import annotations

import argparse
import json
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

CURSOR = """
(() => {
  const style = document.createElement('style');
  style.textContent = `
    #demo-cursor { position: fixed; width: 16px; height: 16px; border-radius: 50%;
      background: rgba(6, 174, 212, 0.95); box-shadow: 0 0 0 5px rgba(6, 174, 212, 0.22),
      0 1px 4px rgba(0,0,0,0.35); z-index: 2147483647; pointer-events: none;
      transform: translate(-50%, -50%); left: -40px; top: -40px; }
  `;
  const start = () => {
    document.head.append(style);
    const dot = document.createElement('div');
    dot.id = 'demo-cursor';
    document.body.append(dot);
    window.addEventListener('mousemove', (event) => {
      dot.style.left = event.clientX + 'px';
      dot.style.top = event.clientY + 'px';
    }, { passive: true });
  };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
"""


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


class Stage:
    """A page plus a mouse that visibly travels between targets."""

    def __init__(self, browser, context, page):
        self.browser = browser
        self.context = context
        self.page = page

    def move_to(self, selector: str, steps: int = 18, settle: float = 0.15):
        box = self.page.locator(selector).first.bounding_box()
        if not box:
            return
        self.page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, steps=steps)
        self.page.wait_for_timeout(int(settle * 1000))

    def click(self, selector: str, settle: float = 0.6):
        self.move_to(selector)
        self.page.locator(selector).first.click()
        self.page.wait_for_timeout(int(settle * 1000))

    def glide(self, x: float, y: float, steps: int = 30, settle: float = 0.2):
        self.page.mouse.move(x, y, steps=steps)
        self.page.wait_for_timeout(int(settle * 1000))

    def fill_time(self, started: float, target: float, start_xy=(720, 520)):
        """Keep the scene alive with small mouse movement until it lasts `target` seconds."""
        x, y = start_xy
        direction = 1
        while time.time() - started < target:
            x += 26 * direction
            if x > 900 or x < 520:
                direction *= -1
            self.page.mouse.move(x, y + (12 if direction > 0 else -12), steps=12)
            self.page.wait_for_timeout(420)


def open_scene(browser, base: str, out: Path, name: str):
    context = browser.new_context(
        viewport={"width": 1440, "height": 810},
        record_video_dir=str(out),
        record_video_size={"width": 1440, "height": 810},
        device_scale_factor=1,
    )
    context.add_init_script(CURSOR)
    page = context.new_page()
    page.goto(base, wait_until="networkidle")
    page.wait_for_timeout(700)
    return Stage(browser, context, page), context


def close_scene(stage: Stage, context, out: Path, name: str) -> Path:
    video = stage.page.video
    context.close()
    saved = Path(video.path())
    target = out / f"{name}.webm"
    saved.replace(target)
    return target


def scene_board(browser, base, out):
    """S1: the console at rest, a coach looking at the board."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s1")
    page = stage.page
    page.evaluate("window.scrollTo(0, 0)")
    stage.move_to("#blue-board", settle=0.4)
    stage.glide(700, 300, steps=40, settle=0.4)
    stage.glide(1150, 250, steps=30, settle=0.3)
    stage.move_to(".winbar", settle=0.6)
    stage.glide(720, 560, steps=30, settle=0.3)
    page.wait_for_timeout(800)
    stage.fill_time(started, 9.0, (720, 560))
    return close_scene(stage, context, out, "s1")


def scene_draft(browser, base, out):
    """S2: six bans and a pick, with the fearless counter moving."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s2")
    page = stage.page
    for _ in range(6):
        stage.click(".champion:not([disabled])", settle=0.45)
    stage.page.fill("#pool-search", "Sejuani")
    page.wait_for_timeout(300)
    stage.click(".champion:not([disabled])", settle=0.5)
    page.wait_for_timeout(200)
    page.locator(".role-choice").scroll_into_view_if_needed()
    page.wait_for_timeout(350)
    stage.click(".role-choice button[data-role='JNG']", settle=0.7)
    stage.move_to("#blue-board", settle=0.8)
    stage.move_to(".fearless", settle=0.8)
    page.wait_for_timeout(500)
    stage.fill_time(started, 13.8, (700, 470))
    return close_scene(stage, context, out, "s2")


def scene_model(browser, base, out):
    """S3: the win model and its named reasons — one pick each side, so contributions exist."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s3")
    page = stage.page
    for _ in range(6):
        stage.click(".champion:not([disabled])", settle=0.12)
    stage.page.fill("#pool-search", "Sejuani")
    page.wait_for_timeout(150)
    stage.click(".champion:not([disabled])", settle=0.3)
    page.locator(".role-choice").scroll_into_view_if_needed()
    page.wait_for_timeout(250)
    stage.click(".role-choice button[data-role='JNG']", settle=0.4)
    page.evaluate("window.scrollTo(0, 0)")
    stage.page.fill("#pool-search", "Jinx")
    page.wait_for_timeout(200)
    stage.click(".champion:not([disabled])", settle=0.3)
    page.locator(".role-choice").scroll_into_view_if_needed()
    page.wait_for_timeout(250)
    stage.click(".role-choice button[data-role='BOT']", settle=0.4)
    page.evaluate("window.scrollTo(0, 0)")
    stage.page.fill("#pool-search", "")
    page.wait_for_timeout(200)
    page.evaluate("const d = document.querySelector('.breakdown'); if (d) d.open = true;")
    page.wait_for_timeout(400)
    stage.move_to(".winbar", settle=0.7)
    for selector in [".breakdown li", ".our-chance", ".impact"]:
        try:
            stage.move_to(selector, settle=0.5)
        except Exception:
            pass
    page.wait_for_timeout(1400)
    stage.fill_time(started, 12.6, (700, 470))
    return close_scene(stage, context, out, "s3")


def scene_grid(browser, base, out, grid_path: Path):
    """S4: load the converted GRID feed, then scout a real opponent."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s4")
    page = stage.page
    stage.move_to("#load-dataset", settle=0.2)
    page.set_input_files("#dataset-file", str(grid_path))
    page.wait_for_timeout(1200)
    stage.move_to("#dataset-banner", settle=0.6)
    stage.click("#tab-scout", settle=0.9)
    stage.move_to("#scout-content .data-table", settle=1.6)
    page.mouse.wheel(0, 150)
    page.wait_for_timeout(2200)
    stage.move_to("#load-dataset", settle=0.4)
    page.mouse.wheel(0, 120)
    page.wait_for_timeout(2000)
    stage.fill_time(started, 16.2, (620, 420))
    return close_scene(stage, context, out, "s4")


def scene_fearless(browser, base, out, grid_path: Path):
    """S5: the fearless record and the head-to-head table."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s5")
    page = stage.page
    page.set_input_files("#dataset-file", str(grid_path))
    page.wait_for_timeout(1000)
    stage.click("#tab-scout", settle=0.8)
    page.mouse.wheel(0, 700)
    page.wait_for_timeout(1000)
    stage.move_to("#scout-content .panel:nth-of-type(4)", settle=0.6)
    page.mouse.wheel(0, 320)
    page.wait_for_timeout(1500)
    stage.fill_time(started, 9.8, (620, 460))
    return close_scene(stage, context, out, "s5")


def scene_macro(browser, base, out, grid_path: Path):
    """S6: the macro clock, and the fields the feed does not have."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s6")
    page = stage.page
    page.set_input_files("#dataset-file", str(grid_path))
    page.wait_for_timeout(1000)
    stage.click("#tab-macro", settle=0.9)
    stage.move_to(".timeline", settle=0.8)
    page.mouse.wheel(0, 420)
    page.wait_for_timeout(1200)
    stage.fill_time(started, 10.6, (640, 440))
    return close_scene(stage, context, out, "s6")


def scene_method(browser, base, out, grid_path: Path):
    """S7: what is verified — the Method tab over the GRID banner."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s7")
    page = stage.page
    page.set_input_files("#dataset-file", str(grid_path))
    page.wait_for_timeout(900)
    stage.click("#tab-method", settle=0.8)
    stage.move_to("#panel-method .method-grid", settle=1.2)
    page.mouse.wheel(0, 260)
    page.wait_for_timeout(1800)
    stage.fill_time(started, 11.0, (640, 440))
    return close_scene(stage, context, out, "s7")


def scene_build(browser, base, out, grid_path: Path):
    """S8: the report a coach leaves with."""
    started = time.time()
    stage, context = open_scene(browser, base, out, "s8")
    page = stage.page
    page.set_input_files("#dataset-file", str(grid_path))
    page.wait_for_timeout(900)
    stage.click("#tab-insights", settle=0.9)
    stage.move_to("#report-text", settle=0.8)
    page.mouse.wheel(0, 500)
    page.wait_for_timeout(1300)
    page.mouse.wheel(0, 400)
    page.wait_for_timeout(1600)
    stage.fill_time(started, 11.8, (640, 440))
    return close_scene(stage, context, out, "s8")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="video/clips")
    parser.add_argument("--grid", required=True, help="converted GRID dataset JSON")
    parser.add_argument("--only", default="", help="comma separated scene names")
    args = parser.parse_args()
    out = (ROOT / args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    grid_path = Path(args.grid).resolve()
    if not grid_path.exists():
        raise SystemExit(f"no dataset at {grid_path}")

    port = free_port()
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(ROOT)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{port}/"
    for _ in range(80):
        try:
            with urllib.request.urlopen(base, timeout=1) as response:
                if response.status == 200:
                    break
        except Exception:
            time.sleep(0.1)

    scenes = {
        "s1": lambda b: scene_board(b, base, out),
        "s2": lambda b: scene_draft(b, base, out),
        "s3": lambda b: scene_model(b, base, out),
        "s4": lambda b: scene_grid(b, base, out, grid_path),
        "s5": lambda b: scene_fearless(b, base, out, grid_path),
        "s6": lambda b: scene_macro(b, base, out, grid_path),
        "s7": lambda b: scene_method(b, base, out, grid_path),
        "s8": lambda b: scene_build(b, base, out, grid_path),
    }
    wanted = [name for name in (args.only.split(",") if args.only else list(scenes)) if name]
    made = {}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for name in wanted:
                path = scenes[name](browser)
                made[name] = str(path)
                print(f"{name}: {path}")
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
    (out / "clips.json").write_text(json.dumps(made, indent=2), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
