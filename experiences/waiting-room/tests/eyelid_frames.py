"""Capture authored eyelid intervals for private, frame-by-frame visual QA.

Run npm run build first; requires Python Playwright and Chromium.
This samples the timeline, not the isolated model or a physical phone.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
OUT = DIST / "eyelid-frames"
FPS = 60
# Absolute active times from renderCine and renderWake (WAKE = 25.2).
INTERVALS = {
    "periodic-blink": (3.35, 3.65),
    "distress-close": (4.35, 5.1),
    "distress-open": (6.55, 7.3),
    "collapse": (14.85, 16.4),
    "wake-open": (27.55, 28.55),
    "wake-blink": (28.95, 29.75),
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 1080})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((DIST / "index.html").as_uri())
    page.wait_for_function("window.state && state().ready")
    page.click("#play")
    page.click("#play")  # pause active time before seeking
    for label, (start, end) in INTERVALS.items():
        folder = OUT / label
        folder.mkdir(parents=True, exist_ok=True)
        for i in range(round(start * FPS), round(end * FPS) + 1):
            page.evaluate("(t) => seek(t)", i / FPS)
            page.screenshot(path=str(folder / f"{i:05d}.png"))
        print(label, "captured", flush=True)
    browser.close()
    assert not errors, errors
