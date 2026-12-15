"""Render Draftroom in Chromium, drive each tab, and save the submission screenshots.

    python3 tools/screenshots.py

No model, no network: the page is served from this folder with Python's http.server.
"""
from __future__ import annotations

import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "screenshots"


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def main() -> int:
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--grid", default="", help="optional converted GRID dataset to capture too")
    args = parser.parse_args()
    port = free_port()
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(ROOT)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{port}/"
    deadline = time.time() + 15
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(base, timeout=1) as response:
                if response.status == 200:
                    break
        except Exception:
            time.sleep(0.1)
    OUT.mkdir(exist_ok=True)
    errors: list[str] = []
    try:
        with sync_playwright() as p:
            browser = None
            for name in ("chromium", "firefox"):
                try:
                    browser = getattr(p, name).launch()
                    print(f"browser: {name}")
                    break
                except Exception as exc:
                    print(f"{name} unavailable: {exc}".splitlines()[0])
            if browser is None:
                raise SystemExit("no browser available")
            page = browser.new_page(viewport={"width": 1500, "height": 1000})
            page.on("console", lambda message: message.type == "error" and errors.append(message.text))
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(base, wait_until="networkidle")
            page.wait_for_timeout(500)
            page.screenshot(path=OUT / "draft.png")

            # Ban six champions (the first six draft steps are bans), then pick one with a role,
            # so the board shows a real draft in progress.
            for _ in range(6):
                page.locator(".champion:not([disabled])").first.click()
                page.wait_for_timeout(120)
            page.locator(".champion:not([disabled])").first.click()
            page.wait_for_timeout(200)
            page.locator(".role-choice button[data-role]:not([disabled])").first.click()
            page.wait_for_timeout(250)
            print("next action:", page.locator(".next-action").inner_text())
            print("winbar:", page.locator(".our-chance").inner_text())
            page.screenshot(path=OUT / "draft-in-progress.png")

            page.click("#tab-scout")
            page.wait_for_timeout(300)
            print("scout heading:", page.locator("#scout-content h2").inner_text())
            page.screenshot(path=OUT / "scout.png", full_page=True)
            page.click("#tab-macro")
            page.wait_for_timeout(300)
            page.screenshot(path=OUT / "macro.png", full_page=True)
            page.click("#tab-insights")
            page.wait_for_timeout(300)
            print("report lines:", len(page.locator("#report-text").inner_text().splitlines()))
            page.screenshot(path=OUT / "insights.png")

            if args.grid:
                page.click("#tab-draft")
                page.wait_for_timeout(200)
                page.set_input_files("#dataset-file", args.grid)
                page.wait_for_timeout(900)
                page.screenshot(path=OUT / "draft-grid.png")
                page.click("#tab-scout")
                page.wait_for_timeout(700)
                page.screenshot(path=OUT / "scout-grid.png", full_page=True)
                page.click("#tab-macro")
                page.wait_for_timeout(600)
                page.screenshot(path=OUT / "macro-grid.png", full_page=True)
                print("grid banner:", page.locator("#dataset-banner").inner_text()[:70])

            phone = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
            phone.goto(base, wait_until="networkidle")
            phone.wait_for_timeout(400)
            phone.screenshot(path=OUT / "phone.png")
            phone.close()
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
    if errors:
        print("CONSOLE ERRORS:")
        for error in errors:
            print(" -", error)
        return 1
    print("no console errors")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
