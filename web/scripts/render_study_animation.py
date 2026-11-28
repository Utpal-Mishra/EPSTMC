"""Render the source-linked federal-land AI study with original motion graphics."""
import base64
import json
import math
from pathlib import Path
import subprocess
import sys
import tempfile
import wave

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
WIDTH, HEIGHT, FPS = 960, 540, 24
NAVY, PANEL, TEAL, GOLD, PAPER, MUTED = "#101f29", "#19343e", "#67dec3", "#ffca7a", "#f5f0e6", "#a4b9bf"
FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")
FONTS = {
    "small": ImageFont.truetype(str(FONT_DIR / "DejaVuSans-Bold.ttf"), 16),
    "date": ImageFont.truetype(str(FONT_DIR / "DejaVuSans.ttf"), 23),
    "heading": ImageFont.truetype(str(FONT_DIR / "DejaVuSans-Bold.ttf"), 37),
    "hero": ImageFont.truetype(str(FONT_DIR / "DejaVuSans-Bold.ttf"), 52),
}

# Each event ID binds narration and artwork to the cited case study.
BEATS = [
    (None, "AI on federal land", "A news case study", "How did the United States move from an A I infrastructure plan to site negotiations and congressional oversight? Follow five events across three separate tracks."),
    ("policy-baseline", "The federal plan", "Executive Order 14141", "In January twenty twenty-five, Executive Order fourteen one forty-one set out a plan for A I infrastructure on federal sites. A policy plan does not establish that a facility was built."),
    ("doe-rfi", "DOE asks for input", "Request for information", "In April, the Department of Energy asked industry how A I infrastructure could be developed on its land, including energy needs. The request did not award a lease."),
    ("policy-change", "The framework changes", "Executive Order 14318", "In July, a new executive order prioritised data centre permitting and revoked the January order. The original plan no longer described the policy framework in this study."),
    ("lease-negotiations", "Savannah River", "Negotiations opened", "In July twenty twenty-six, the National Nuclear Security Administration selected Amentum for phased lease negotiations at Savannah River. The proposed data centre and energy project had no final lease award in the cited announcement."),
    ("oversight-request", "Congress asks BLM", "Oversight request", "In November, Senator Heinrich asked the Bureau of Land Management about legal authorities, proposals, and eligible land. That request concerned a different agency pathway from the Savannah River negotiations."),
    (None, "What to watch next", "An official BLM response", "An official response could clarify which authorities and review process B L M uses. The timeline verifies that the question was asked. A response and project completion were outside the verified evidence in this study."),
]

def clamp(value):
    return max(0, min(1, value))

def ease(value):
    value = clamp(value)
    return value * value * (3 - 2 * value)

def icon(draw, kind, x, y, t, color):
    grow = ease(t * 1.6)
    def line(points, shade=color, width=4):
        draw.line([(x + px, y + py) for px, py in points], fill=shade, width=width, joint="curve")

    if kind == 0:
        for row in range(3):
            shift = (1 - ease(t * 2 - row * .24)) * 48
            yy = y - 48 + row * 38 + shift
            draw.rounded_rectangle((x - 89, yy, x + 89, yy + 30), 7, PANEL, color, 3)
            for column in range(4):
                xx = x - 65 + column * 17
                draw.ellipse((xx, yy + 12, xx + 6, yy + 18), fill=GOLD if (int(t * 4) + row) % 4 == column else color)
    elif kind in (1, 3):
        line([(-62, 64), (-62, -66), (34, -66), (62, -37), (62, 64), (-62, 64)])
        line([(34, -66), (34, -37), (62, -37)])
        for i in range(3):
            extent = 86 * ease(t * 2.8 - i * .24)
            line([(-42, -28 + i * 26), (-42 + extent, -28 + i * 26)])
        if kind == 3:
            line([(-88, 51), (79 * grow - 9, -47 * grow + 51)], GOLD, 5)
            line([(70 * grow - 6, -47 * grow + 37), (79 * grow - 9, -47 * grow + 51), (70 * grow - 6, -47 * grow + 64)], GOLD, 4)
    elif kind == 2:
        for i in range(3):
            yy = -48 + i * 48
            line([(-106, yy), (0, yy), (72, 0)])
            amount = (t * .75 + i * .25) % 1
            px = -106 + amount * 178
            py = yy if px < 0 else yy * (1 - px / 72)
            draw.ellipse((x + px - 6, y + py - 6, x + px + 6, y + py + 6), fill=GOLD)
        draw.rounded_rectangle((x + 64, y - 22, x + 108, y + 22), 6, PANEL, color, 3)
    elif kind == 4:
        offset = 25 * (1 - grow)
        for side in (-1, 1):
            xx = x + side * (62 + offset)
            draw.rounded_rectangle((xx - 28, y - 42, xx + 28, y + 42), 8, PANEL, color, 3)
            for yy in (-19, 0, 19):
                draw.line((xx - 14, y + yy, xx + 14, y + yy), fill=color, width=3)
        for i in range(5):
            xx = -29 + i * 14
            line([(xx, 0), (xx + 6, 0)], GOLD, 4)
    elif kind == 5:
        shift = math.sin(t * 2) * 22
        for i in range(4):
            line([(-65, -49 + 24 * i), (49, -49 + 24 * i)], MUTED, 2)
        draw.ellipse((x - 49 + shift, y - 51, x + 29 + shift, y + 27), outline=color, width=5)
        line([(17 + shift, 17), (70 + shift, 64)], color, 8)
    else:
        line([(-103, 35), (-47, 35), (4, -35), (90, -35)], color, 4)
        for i in range(6):
            xx = -44 + i * 25
            line([(xx, 35), (xx + 10, 35)], GOLD, 4)
        px = -103 + 193 * ((t * .35) % 1)
        py = 35 - 70 * clamp((px + 47) / 51)
        draw.ellipse((x + px - 6, y + py - 6, x + px + 6, y + py + 6), fill=PAPER)

def frame(index, elapsed, duration, events):
    img = Image.new("RGB", (WIDTH, HEIGHT), NAVY)
    d = ImageDraw.Draw(img)
    progress = clamp(elapsed / duration)
    track = index - 1
    # Three lanes denote evidence types. An unconnected line marks each lane.
    for yy, label in ((353, "POLICY"), (394, "PROJECT"), (435, "OVERSIGHT")):
        d.line((246, yy, 901, yy), fill="#395560", width=2)
        d.text((58, yy), label, fill=MUTED, font=FONTS["small"], anchor="lm")
    for y in range(119, 307, 20):
        shift = int((elapsed * 12 + index * 31) % 24)
        for x in range(480 - shift, 914, 24):
            if x >= 477:
                d.ellipse((x, y, x + 2, y + 2), fill="#395560")
    d.line((58, 77, 902, 77), fill="#395560", width=2)
    d.text((58, 51), "EPSTMC  /  NEWS STUDY", fill=TEAL, font=FONTS["small"], anchor="lm")
    _, title, strap, _ = BEATS[index]
    slide = round((1 - ease(elapsed * 2)) * 18)
    d.text((58, 125 + slide), events[track]["event_date"] if 0 <= track < len(events) else "2025–2026", font=FONTS["date"], fill=GOLD)
    d.text((58, 168 + slide), title, font=FONTS["heading"] if index else FONTS["hero"], fill=PAPER)
    d.text((58, 237 + slide), strap, font=FONTS["date"], fill=MUTED)
    icon(d, index, 704, 211, elapsed, GOLD if index in (4, 5) else TEAL)
    for event_index, y in enumerate((353, 353, 353, 394, 435)):
        if event_index > track:
            break
        x = 274 + 145 * event_index
        active = event_index == track
        radius = 7 + (4 * (1 + math.sin(elapsed * 4)) / 2 if active else 0)
        d.ellipse((x - radius, y - radius, x + radius, y + radius), fill=TEAL if y == 353 else GOLD)
        if active:
            d.line((x, y - 17, x, y - 30), fill=PAPER, width=2)
    overall = (index + progress) / len(BEATS)
    d.rectangle((58, 472, 902, 474), fill="#395560")
    d.rectangle((58, 471, 58 + 844 * overall, 475), fill=TEAL)
    return img

def stamp(seconds):
    ms = round(seconds * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"

def main(output):
    case = json.loads((ROOT / "worker/case-study.json").read_text())
    by_id = {event["id"]: event for event in case["timeline"]}
    events = [by_id[beat[0]] for beat in BEATS if beat[0]]
    with tempfile.TemporaryDirectory() as temp:
        path = Path(temp)
        durations = []
        for index, (_, _, _, narration) in enumerate(BEATS):
            source = path / f"{index}.txt"
            source.write_text(narration)
            audio = path / f"{index}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", f"flite=textfile={source}:voice=slt", "-af", "adelay=280,apad=pad_dur=0.65", "-ar", "24000", str(audio)], check=True)
            with wave.open(str(audio)) as handle:
                durations.append(handle.getnframes() / handle.getframerate())
        playlist = path / "audio.txt"
        playlist.write_text("".join(f"file '{path / f'{i}.wav'}'\n" for i in range(len(BEATS))))
        process = subprocess.Popen([
            "ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}",
            "-r", str(FPS), "-i", "-", "-f", "concat", "-safe", "0", "-i", str(playlist),
            "-c:v", "libx264", "-threads", "3", "-preset", "fast", "-crf", "28", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "32k", "-movflags", "+faststart", str(output),
        ], stdin=subprocess.PIPE)
        offset = 0
        captions = ["WEBVTT", ""]
        previous_frame = 0
        with process.stdin as stream:
            for index, duration in enumerate(durations):
                finish = offset + duration
                for frame_number in range(previous_frame, round(finish * FPS)):
                    elapsed = max(0, frame_number / FPS - offset)
                    picture = frame(index, elapsed, duration, events)
                    if index and elapsed < .55:
                        outgoing = frame(index - 1, durations[index - 1] + elapsed, durations[index - 1], events)
                        picture = Image.blend(outgoing, picture, ease(elapsed / .55))
                    stream.write(picture.tobytes())
                previous_frame = round(finish * FPS)
                sentences = BEATS[index][3].split(". ")
                total = sum(len(sentence) for sentence in sentences)
                cursor = offset + .28
                for sentence in sentences:
                    end = cursor + (duration - .93) * len(sentence) / total
                    captions += [f"{stamp(cursor)} --> {stamp(end)}", sentence.rstrip(".") + ".", ""]
                    cursor = end
                offset = finish
        if process.wait():
            raise RuntimeError("FFmpeg could not render the animation")
    movie = base64.b64encode(output.read_bytes()).decode()
    script_hash = subprocess.check_output(
        ["node", "--input-type=module", "-e", "import {readFileSync} from 'node:fs'; import {scriptFor} from './worker/media-model.js'; console.log((await scriptFor(JSON.parse(readFileSync('worker/case-study.json', 'utf8')))).hash);"],
        cwd=ROOT, text=True,
    ).strip()
    with tempfile.TemporaryFile() as thumbnail:
        frame(0, 1.5, durations[0], events).save(thumbnail, "JPEG", quality=82)
        thumbnail.seek(0)
        preview = base64.b64encode(thumbnail.read()).decode()
    metadata = {
        "id": case["id"],
        "scriptHash": script_hash,
        "poster": preview,
        "transcript": "\n\n".join(beat[3] for beat in BEATS),
        "captions": "\n".join(captions),
        "video": movie,
    }
    (ROOT / "worker/study-animation-data.json").write_text(json.dumps(metadata, separators=(",", ":")) + "\n")

if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
