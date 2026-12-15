"""Static bundle and HTTP checks for Draftroom.

    python3 -m pytest tests/test_static.py -q

The Node suite covers the draft engine, the model and the scouting maths. These checks cover
what a judge's browser needs: files that exist and agree, no third-party script at load time,
and a static server that serves the page and the dataset.
"""
from __future__ import annotations

import json
import re
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "data" / "sample_matches.json"


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


@pytest.fixture(scope="module")
def server():
    port = free_port()
    process = subprocess.Popen(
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
    else:
        process.terminate()
        pytest.fail("the static server did not start")
    yield base
    process.terminate()
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()


def fetch(url: str):
    try:
        with urllib.request.urlopen(url, timeout=5) as response:
            headers = {key.lower(): value for key, value in response.headers.items()}
            return response.status, headers, response.read()
    except urllib.error.HTTPError as error:  # pragma: no cover - only on a failure
        headers = {key.lower(): value for key, value in error.headers.items()}
        return error.code, headers, error.read()


def test_required_files_exist():
    for relative in [
        "index.html",
        "styles.css",
        "favicon.svg",
        "src/app.js",
        "src/boot.js",
        "src/draft.js",
        "src/map.js",
        "src/scout.js",
        "src/winprob.js",
        "data/champions.js",
        "data/sample_matches.json",
        "tools/make_sample_data.mjs",
        "LICENSE",
        "README.md",
        "SUBMISSION.md",
        "docs/METHODOLOGY.md",
        "docs/TOOLING.md",
        "docs/DEMO-SCRIPT.md",
        "docs/USER-ACTIONS.md",
        "docs/GRID-IMPORT.md",
        ".junie/guidelines.md",
        ".idea/.gitignore",
        "tests/draft.test.mjs",
        "tests/scout.test.mjs",
        "tests/winprob.test.mjs",
    ]:
        assert (ROOT / relative).exists(), f"{relative} is missing"


def test_license_is_mit():
    # LICENSE must read as plain MIT so GitHub detects it in the About section; the third-party
    # notices live in NOTICE.md, and this checks that they were not lost in the move.
    text = (ROOT / "LICENSE").read_text(encoding="utf-8")
    assert text.startswith("MIT License")
    assert "Permission is hereby granted" in text
    assert "Riot Games" not in text, "NOTICE.md carries the notices; LICENSE stays plain MIT"
    notices = (ROOT / "NOTICE.md").read_text(encoding="utf-8")
    assert "Riot Games" in notices, "The champion-name notice must stay somewhere in the repository."
    assert "GRID" in notices
    assert "redistribution" in notices.lower(), "the GRID licence limit must be stated"


def test_page_has_no_third_party_assets():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'type="module" src="src/boot.js"' in html
    assert not re.search(r'<script[^>]+src="https?://', html)
    assert not re.search(r'<link[^>]+href="https?://', html)
    assert "Sample dataset" in html
    assert "Riot artwork" in html


def test_no_todo_left_in_published_files():
    for path in [
        ROOT / "index.html",
        ROOT / "styles.css",
        ROOT / "src" / "app.js",
        ROOT / "src" / "draft.js",
        ROOT / "src" / "scout.js",
        ROOT / "src" / "winprob.js",
        ROOT / "src" / "map.js",
        ROOT / "README.md",
        ROOT / "SUBMISSION.md",
    ]:
        assert "TODO" not in path.read_text(encoding="utf-8"), path


def test_dataset_is_synthetic_and_complete():
    data = json.loads(DATASET.read_text(encoding="utf-8"))
    assert data["meta"]["dataset"] == "synthetic"
    assert "No GRID data" in data["meta"]["note"]
    assert data["meta"]["seed"] == 20260115
    assert len(data["series"]) == 12
    games = [game for series in data["series"] for game in series["games"]]
    assert len(games) == 36
    for game in games:
        assert len(game["picks"]) == 5
        assert len(game["bans"]) == 5
        assert game["result"] in {"win", "loss"}
        assert game["objectives"]["firstBlood"]
        assert game["junglePath"]


def test_dataset_players_belong_to_their_team():
    data = json.loads(DATASET.read_text(encoding="utf-8"))
    rosters = {}
    for team in data["teams"]:
        rosters[team["id"]] = {player["id"]: player["role"] for player in team["players"]}
    for series in data["series"]:
        roster = rosters[series["teamId"]]
        for game in series["games"]:
            for pick in game["picks"]:
                assert pick["player"] in roster, pick
                assert roster[pick["player"]] == pick["role"], pick


def test_static_server_serves_page_and_dataset(server):
    status, headers, body = fetch(server)
    assert status == 200
    assert "text/html" in headers.get("content-type", "")
    assert b"Draftroom" in body
    status, headers, body = fetch(f"{server}data/sample_matches.json")
    assert status == 200
    assert "application/json" in headers.get("content-type", "")
    assert json.loads(body)["meta"]["dataset"] == "synthetic"


def test_every_module_loads(server):
    for path in [
        "styles.css",
        "src/boot.js",
        "src/app.js",
        "src/draft.js",
        "src/scout.js",
        "src/winprob.js",
        "src/map.js",
        "data/champions.js",
    ]:
        status, _, body = fetch(f"{server}{path}")
        assert status == 200, path
        assert body, path


def test_no_secret_or_local_path_is_published():
    pattern = re.compile(r"(/workspace/|/home/|api[_-]?key\s*[:=]|sk-[A-Za-z0-9]{10,})")
    for path in list(ROOT.glob("*.json")) + list(ROOT.glob("src/*.js")) + list(ROOT.glob("data/*.js")):
        assert not pattern.search(path.read_text(encoding="utf-8")), path
