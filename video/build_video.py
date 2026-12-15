"""Cut the demo video from the recorded clips, the narration and two cards.

    python3 video/build_video.py

Outputs `video/draftroom-demo.mp4` (H.264/AAC, 1280x720, under three minutes) and
`video/subtitles.srt`. The timeline below is the single source of truth for both the cut and the
subtitle timing, so a change to one line moves the picture, the voice and the caption together.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VIDEO = ROOT / "video"
CLIPS = VIDEO / "clips"
VO = VIDEO / "vo"
FFMPEG = "ffmpeg"

# (clip, scene seconds, narration file, subtitle)
TIMELINE = [
    ("card_title.png", 3.0, None, None),
    ("s1.webm", 9.0, "vo1.mp3", "A League coach keeps four spreadsheets before a match: pick and ban history, objective timings, jungle routes, and the draft itself. Fearless Draft breaks the second one by game three."),
    ("s2.webm", 13.9, "vo2.mp3", "Draftroom puts them on one board. Twenty steps, ten bans, ten picks. Every champion picked is gone for the rest of the series."),
    ("s3.webm", 12.8, "vo3.mp3", "Each move reprices the draft: blue at 53.3%, and the reasons are named — engage, frontline, scaling. Not a black box."),
    ("s4.webm", 16.0, "vo4.mp3", "Not a demo dataset: the official GRID feed for the 2026 LCS — 74 series, 210 games. Sentinels picked Jarvan IV in 8 of 43 games, with the denominator next to the rate."),
    ("s5.webm", 9.7, "vo5.mp3", "Their fearless record says what a ban is worth: 20 percentage points. With both teams loaded, the same table compares our pool with theirs."),
    ("s6.webm", 10.5, "vo6.mp3", "The macro view turns objective clocks into the first ten minutes. The feed has no ward or camp data — so the console says so instead of drawing a map."),
    ("s7.webm", 10.9, "vo7.mp3", "Verified: 44 engine tests, 9 bundle checks, and every converted game's winner matched against GRID's own metadata — 420 of 420."),
    ("s8.webm", 11.5, "vo8.mp3", "Part of this build was written by Junie, JetBrains' coding agent, in a recorded session: the head-to-head comparison and its tests. The rest is a static site."),
    ("card_outro.png", 8.0, "vo9.mp3", "Draftroom — draft, scouting and macro in one offline console, and it says where every number came from."),
]


def run(cmd: list[str]) -> None:
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        sys.stderr.write(" ".join(cmd) + "\n" + result.stderr[-3000:] + "\n")
        raise SystemExit(1)


def duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True,
        text=True,
    )
    return float(out.stdout.strip())


CARD_HTML = """<!doctype html><meta charset="utf-8">
<style>
  @font-face {{ font-family: Inter; src: local("DejaVu Sans"); }}
  html, body {{ margin: 0; width: 1440px; height: 810px; background: #F5F6F8; color: #101828;
    font-family: "Liberation Sans", system-ui, sans-serif; }}
  .wrap {{ position: relative; width: 100%; height: 100%; display: flex; flex-direction: column;
    justify-content: center; padding: 0 110px; box-sizing: border-box; }}
  .mark {{ width: 74px; height: 74px; border: 3px solid #06AED4; border-radius: 10px; margin-bottom: 34px; }}
  h1 {{ font-size: 92px; letter-spacing: -2px; margin: 0 0 18px; }}
  p.sub {{ font-size: 34px; color: #344054; margin: 0 0 46px; }}
  .meta {{ font-size: 23px; color: #667085; letter-spacing: 0.4px; }}
  .rule {{ position: absolute; left: 0; top: 0; width: 12px; height: 100%; background: #06AED4; }}
  .foot {{ position: absolute; bottom: 54px; left: 110px; right: 110px; display: flex; gap: 28px;
    font-size: 22px; color: #667085; }}
  code {{ font-family: "DejaVu Sans Mono", monospace; color: #0B4F63; }}
</style>
<div class="wrap">
  <div class="rule"></div>
  {body}
</div>
"""

TITLE_BODY = """
  <div class="mark"></div>
  <h1>Draftroom</h1>
  <p class="sub">A coach's console for Fearless Draft, scouting and the first ten minutes.</p>
  <div class="meta">Cloud9 &times; JetBrains &mdash; Sky's The Limit Hackathon 2026 &middot; Category 2 (LoL)</div>
"""

OUTRO_BODY = """
  <div class="mark"></div>
  <h1 style="font-size:74px">Draftroom</h1>
  <p class="sub">Draft, scouting and macro in one offline console.</p>
  <div class="meta"><code>github.com/jin010511/Draftroom</code></div>
  <div class="foot">
    <span>MIT licence</span><span>sample dataset + GRID converter</span>
    <span>not endorsed by Riot Games</span><span>built with JetBrains Junie</span>
  </div>
"""


def render_cards() -> None:
    from playwright.sync_api import sync_playwright

    cards = {"card_title.png": TITLE_BODY, "card_outro.png": OUTRO_BODY}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 810})
        for name, body in cards.items():
            html = CARD_HTML.format(body=body)
            tmp = VIDEO / f"{name}.html"
            tmp.write_text(html, encoding="utf-8")
            page.goto(f"file://{tmp}")
            page.wait_for_timeout(250)
            page.screenshot(path=str(VIDEO / name))
            tmp.unlink()
        browser.close()


def ass_time(seconds: float) -> str:
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    rest = seconds % 60
    return f"{hours}:{minutes:02d}:{rest:05.2f}"


def write_subtitles() -> Path:
    def ass_time(value: float) -> str:
        hours = int(value // 3600)
        minutes = int((value % 3600) // 60)
        rest = value % 60
        return f"{hours}:{minutes:02d}:{rest:05.2f}"

    def srt_time(value: float) -> str:
        hours = int(value // 3600)
        minutes = int((value % 3600) // 60)
        seconds = value % 60
        return f"{hours:02d}:{minutes:02d}:{int(seconds):02d},{int(round((seconds - int(seconds)) * 1000)):03d}"

    header = [
        "[Script Info]",
        "ScriptType: v4.00+",
        "PlayResX: 1280",
        "PlayResY: 720",
        "WrapStyle: 0",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, "
        "Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Sub,Liberation Sans,25,&H00FFFFFF,&H00FFFFFF,&H00101828,&H8C101828,0,0,0,0,100,100,0,0,"
        "3,2,0,2,90,90,26,1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    dialogues = []
    srt_blocks = []
    clock = 0.0
    index = 1
    for clip, seconds, vo, text in TIMELINE:
        start = clock
        clock += seconds
        if not text:
            continue
        end = start + seconds - 0.15
        subject = text.replace("\n", " ")
        dialogues.append(f"Dialogue: 0,{ass_time(start + 0.15)},{ass_time(end)},Sub,,0,0,0,,{subject}")
        srt_blocks.append(f"{index}\n{srt_time(start + 0.15)} --> {srt_time(end)}\n{subject}\n")
        index += 1
    ass = VIDEO / "subtitles.ass"
    ass.write_text("\n".join(header + dialogues) + "\n", encoding="utf-8")
    (VIDEO / "subtitles.srt").write_text("\n".join(srt_blocks), encoding="utf-8")
    return ass


def build() -> None:
    render_cards()
    ass = write_subtitles()

    def clip_path(name: str) -> Path:
        return (CLIPS / name) if name.endswith(".webm") else (VIDEO / name)

    inputs: list[str] = []
    for clip, _seconds, _vo, _text in TIMELINE:
        inputs += ["-i", str(clip_path(clip))]

    filters: list[str] = []
    concat_inputs: list[str] = []
    for index, (clip, seconds, _vo, _text) in enumerate(TIMELINE):
        filters.append(
            f"[{index}:v]scale=1280:720:force_original_aspect_ratio=decrease,"
            "pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=#F5F6F8,fps=30,"
            f"tpad=stop_mode=clone:stop_duration=8,trim=duration={seconds},setpts=PTS-STARTPTS[v{index}]"
        )
        concat_inputs.append(f"[v{index}]")
    filters.append("".join(concat_inputs) + f"concat=n={len(TIMELINE)}:v=1:a=0[base]")
    filters.append(f"[base]ass={ass},format=yuv420p[vout]")

    audio_labels: list[str] = []
    clock = 0.0
    video_count = len(TIMELINE)
    for clip, seconds, vo, _text in TIMELINE:
        start_ms = int(clock * 1000)
        clock += seconds
        if not vo:
            continue
        inputs += ["-i", str(VO / vo)]
        label = f"vox{len(audio_labels)}"
        filters.append(f"[{video_count + len(audio_labels)}:a]adelay={start_ms}|{start_ms},volume=1.0[{label}]")
        audio_labels.append(f"[{label}]")
    total = clock

    inputs += ["-i", str(VIDEO / "bgm.mp3")]
    bgm_index = video_count + len(audio_labels)
    filters.append(f"[{bgm_index}:a]volume=0.10,atrim=0:{total},afade=t=in:st=0:d=1,"
                   f"afade=t=out:st={max(0.0, total - 4)}:d=4[bgm]")
    filters.append("".join(audio_labels) + f"amix=inputs={len(audio_labels)}:normalize=0[vo]")
    filters.append("[vo][bgm]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[aout]")

    out = VIDEO / "draftroom-demo.mp4"
    cmd = [FFMPEG, "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
           "-map", "[vout]", "-map", "[aout]", "-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "medium",
           "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "160k",
           "-movflags", "+faststart", str(out)]
    run(cmd)
    print(f"wrote {out}  {duration(out):.1f}s  timeline {total:.1f}s")


if __name__ == "__main__":
    build()
