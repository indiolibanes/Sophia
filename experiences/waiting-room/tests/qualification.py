"""Deterministic WebGL qualification of the corrected mascot and the climax.

Uses a locally generated derivative; captures stay on the runner. This is a
desktop browser with a mobile viewport, not physical-device or artistic approval.
"""
from pathlib import Path
from math import isfinite
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).resolve().parents[1] / "dist" / "index.html").as_uri()
WAKE, WEND, CINE = 25.2, 42.8, 83.8
with TemporaryDirectory() as captures, sync_playwright() as p:
    browser = p.chromium.launch(args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    for width, height in [(960, 600), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height}, locale="pt-BR",
                                is_mobile=width == 390, has_touch=width == 390, device_scale_factor=1)
        page.add_init_script("globalThis.__WAITING_ROOM_QA__ = true")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(PAGE)
        page.wait_for_function("window.state && state().ready && window.qaSnapshot", timeout=180000)
        page.click("#play")
        page.click("#play")  # Pause the clock; seek() draws the real scene synchronously.
        page.wait_for_function("qaSnapshot().loadedClips.length === 7", timeout=60000)
        audio = page.evaluate("qaSnapshot()")
        assert set(audio["loadedClips"]) == {"0", "1", "2", "3", "4", "5", "engine"}
        assert all(isfinite(v) and 0 < v <= 1.15 for v in audio["clipPeaks"].values()), audio["clipPeaks"]
        page.click("#sound")
        assert page.evaluate("qaSnapshot().masterGain") == 0
        page.click("#sound")
        assert page.evaluate("qaSnapshot().masterGain") == 1
        print(width, "decoded sample peaks", audio["clipPeaks"], flush=True)

        def seek(t):
            page.evaluate("(t) => seek(t)", t)
            return page.evaluate("qaSnapshot()")

        def capture(name):
            colors = page.evaluate("""() => {
                const source=document.querySelector('#viewport canvas');
                const sample=document.createElement('canvas'); sample.width=32; sample.height=32;
                const ctx=sample.getContext('2d'); ctx.drawImage(source,0,0,32,32);
                const b=ctx.getImageData(0,0,32,32).data, colors=new Set();
                for(let i=0;i<b.length;i+=4) colors.add([b[i],b[i+1],b[i+2]].join(','));
                return colors.size;
            }""")
            assert colors > 12, (name, colors)
            page.screenshot(path=str(Path(captures) / f"{width}-{name}.png"))

        seek(2.8)
        capture("waiting-room")
        closure = []
        for t in [4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5.0, 6.65, 6.8, 7.0, 7.2]:
            q = seek(t)
            assert q["blink"] and all(isfinite(v) and 0 <= v <= 1 for v in q["blink"]), q
            closure.append(max(q["blink"]))
        assert max(closure) > .9 and min(closure) < .1, closure
        seek(4.7)
        capture("blink-half")
        seek(5.0)
        capture("blink-full")
        seek(15.45)
        capture("faint-transition")
        seek(17.5)
        capture("faint")
        for t in [WAKE + .8, WAKE + 2.4, WAKE + 2.8, WAKE + 3.3, WAKE + 4, WAKE + 4.5]:
            q = seek(t)
            assert q["blink"] and all(isfinite(v) for v in q["blink"])
        seek(WAKE + 11)
        many = page.evaluate("qaSnapshot()")
        assert many["parent"] == "void" and many["otherBirds"] == 10
        capture("memories")
        one = seek(WAKE + 17)
        assert one["bird"] == many["bird"] and one["birdVisible"] and one["otherBirds"] == 0
        capture("surviving-memory")
        page.evaluate("hop({at:2})")
        carry = page.evaluate("qaSnapshot()")
        assert carry["bird"] == one["bird"] and carry["parent"] == "void" and carry["otherBirds"] == 0
        capture("crossing")
        page.evaluate("cabinTest({suited:true,suitT:9,caught:true})")
        cabin = page.evaluate("qaSnapshot()")
        assert cabin["bird"] == one["bird"] and cabin["parent"] == "cabin" and cabin["birdVisible"]
        capture("cabin")
        assert page.locator("#nextbtn").is_visible()
        page.click("#nextbtn")
        assert page.evaluate("state().mode") == "cine"
        assert page.evaluate("""async () => {
          const loaded=await document.fonts.load('80px "Rubik Glitch"');
          return loaded.length>0 && document.fonts.check('80px "Rubik Glitch"') &&
            /SIL OPEN FONT LICENSE/i.test(document.querySelector('#font-license').textContent);
        }""")
        for elapsed, digit in enumerate([5, 4, 3, 2, 1, 0]):
            seek(WEND + 3.55 + elapsed)
            count = page.locator("#count")
            assert count.is_visible() and count.inner_text() == str(digit)
            assert "Rubik Glitch" in count.evaluate("(e) => getComputedStyle(e).fontFamily")
            box = count.bounding_box()
            assert box and box["x"] >= 0 and box["x"] + box["width"] <= width + 1, box
        capture("countdown")
        seek(WEND + 13)
        capture("liftoff")
        first = seek(WEND + 21.85)
        later = seek(WEND + 22.5)
        assert first["bird"] == later["bird"] == one["bird"]
        assert later["parent"] == "cabin" and later["birdVisible"] and abs(first["yaw"] - later["yaw"]) > .03
        assert "onde" in page.locator("#cap").inner_text().lower()
        capture("destination")
        seek(WEND + 25)
        capture("saturn")
        seek(CINE)
        assert not page.locator("#nextbtn").is_visible()
        capture("finale")
        page.evaluate("filmTest(3)")
        capture("optional-reading")
        page.evaluate("filmTest(12)")
        capture("optional-recreation")
        assert not errors, errors
        print(width, "qualification passed: blink weights", closure, "same bird, countdown, font, launch, Saturn, films", flush=True)
        page.close()
    browser.close()
