"""Optional real-browser check: hop every block by keyboard, board, suit up, launch and watch the film scenes.

Run `npm run build` first. Requires Python Playwright with Chromium.
"""
import math
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

SHOTS = Path(__file__).resolve().parents[1] / "dist"


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# the models are separate files, so the page is served as it is online, not opened from disk
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(SHOTS)))
threading.Thread(target=server.serve_forever, daemon=True).start()
PAGE = f"http://127.0.0.1:{server.server_port}/index.html"
SURFACES = [(0, 0), (0.3, -1.55), (-0.45, -2.9), (0.25, -4.2), (0.85, -5.5),
            (0.05, -6.7), (-0.6, -8.0), (0, -9.3), (0, -11.0)]

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width": 380, "height": 300}, locale="pt-BR")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(PAGE)

    def until(condition, seconds=180, polling=200):
        page.wait_for_function(condition, timeout=seconds * 1000, polling=polling)

    until("window.state && state().ready")
    page.click("#play")
    for i in range(1, len(SURFACES)):
        page.evaluate(f"hop({{at:{i - 1}}})")
        here = page.evaluate("state()")
        x, z = SURFACES[i]
        heading = math.atan2(-(x - here["x"]), -(z - here["z"]))
        page.evaluate(f"hop({{at:{i - 1},h:{heading},face:{heading}}})")
        page.keyboard.down("w")
        until(f"Math.hypot(state().x-({here['x']}), state().z-({here['z']}))>0.3", polling=20)
        page.keyboard.press("Space")
        until(f"state().at>={i}", polling=20)
        page.keyboard.up("w")
        print("jump", i, "ok", flush=True)
    page.click("#go")
    until('state().mode=="cabin"')
    print("boarded", flush=True)
    until("state().suited")
    page.screenshot(path=str(SHOTS / "cabin.png"))
    until('state().mode=="cine"', seconds=600)  # the ship leaves on its own
    until('state().mode=="end"', seconds=900)
    print("launched; errors:", errors)
    page.click("#nextbtn")
    until('state().mode=="filmEnd"', seconds=400)
    print("film scenes played; errors:", errors)

    page.set_viewport_size({"width": 880, "height": 520})
    for name, script in [("room", "seek(7)"), ("faint", "seek(17.5)"), ("blocks", "hop({at:2})"), ("pad", "hop({at:8})")]:
        page.evaluate(script)
        page.wait_for_timeout(2500)
        page.evaluate(script)
        page.wait_for_timeout(1500)
        page.screenshot(path=str(SHOTS / f"{name}.png"))
    print("errors:", errors)
    browser.close()
    assert not errors
