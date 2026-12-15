"""Play both paths in Chromium using the game's manual clock."""
import shutil
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000/"


def journey(browser, full):
    width, height = (1280, 720) if full else (390, 844)
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(URL + "?manual")
    evaluate = page.evaluate
    evaluate("document.fonts.ready")
    evaluate("Snd.on = false")  # Clip playback uses real time.

    def advance(seconds):
        evaluate("time => adv(time)", seconds)
        assert not errors, errors

    def walk(seconds):
        page.mouse.move(width * 0.91, height * 0.84)
        page.mouse.down()
        advance(seconds)
        page.mouse.up()

    def tap(point):
        page.touchscreen.tap(*evaluate(point))
        advance(0.05)

    def choose(text):
        options = evaluate("G.night.prompt?.options")
        assert options and text in options, (text, options)
        tap(f"promptLayout(G.night.prompt).map(a=>[a.x,a.y])[{options.index(text)}]")

    advance(0.1)
    tap(f"coverButtons().map(a=>[a.x,a.y])[{0 if full else 1}]")
    if full:
        advance(5)
        for _ in range(6):
            walk(25)
            if evaluate("G.night.active"):
                break
    advance(12)
    assert evaluate("G.night.active && !G.lock")
    if not full:
        walk(1.2)
        tap("[sx(1965),sy(6)]")
        advance(1.35)
        tap("[sx(2050),sy(21)]")
        assert evaluate("G.night.wet === 1 && G.night.change.length === 1")

    walk(14)
    if full:
        choose("walk around")
    else:
        choose("ride it")
        advance(2.2)
        for i in range(4):
            for _ in range(30):
                if evaluate(f"G.night.cartX >= BUMPS[{i}]-32"):
                    break
                advance(0.08)
            page.touchscreen.tap(130, 310)
            advance(0.3)
        advance(9)
        assert evaluate("G.night.cleared === 4")
    advance(1)
    walk(22)
    if full:
        choose("keep walking")
    else:
        choose("pull the curtain")
        advance(1.5)
        page.keyboard.press("3")
        advance(5)
        page.keyboard.press("2")
        advance(7)
        assert evaluate("G.night.review?.length === 4")
        choose("try again")
        advance(13)
        assert evaluate("G.night.review?.length === 4")
        choose("tape them in")
        advance(0.3)
        assert evaluate("new Set(G.night.photos).size === 4 && book.open")
        page.mouse.move(width * 0.33, height * 0.51)
        page.mouse.down()
        page.mouse.move(width * 0.45, height * 0.58, steps=15)
        page.mouse.up()
        tap("bookTools().map(a=>[a.x,a.y])[2]")
        assert evaluate("G.night.strokes.length === 1 && G.night.stickers.length === 1")
        tap("bookTools().map(a=>[a.x,a.y])[4]")

    advance(1)
    walk(20)
    choose("send jess" if full else "duck")
    advance(27)
    assert evaluate("G.night.pizza && !!G.night.shoe") == full
    choose("side B" if full else "side A")
    advance(1)
    page.keyboard.press("f")
    assert evaluate("G.night.listening") == (1 if full else 2)
    if not full:
        walk(1.65)
        tap("[sx(G.night.lou.x),sy(-12)]")
        assert evaluate("G.night.cat")
        page.keyboard.press("p")
        clock = evaluate("RT")
        advance(3)
        assert evaluate("G.paused") and evaluate("RT") == clock
        page.keyboard.press("h")
        page.reload()
        advance(0.1)
        page.keyboard.press("c")
        advance(0.1)
        assert evaluate("G.night.cat && G.night.photos.length === 4 && G.night.listening === 2")
        assert evaluate("G.night.strokes.length === 1 && G.night.stickers.length === 1")
    walk(15)
    if full:
        choose("keep walking")
    else:
        choose("feet in")
        advance(4)
        for length in (3, 4, 5):
            for key in "13231"[:length]:
                page.keyboard.press(key)
                advance(0.27)
            advance(6)
        assert evaluate("G.night.pool.free")
        page.keyboard.press("Enter")
    advance(5)
    walk(19)
    choose("every friday" if full else "stay quiet")
    advance(15)
    assert evaluate("!!G.night.race")
    page.touchscreen.tap(130, 330)
    if not full:
        for _ in range(22):
            advance(0.2)
            page.keyboard.press("Space")
    advance(26)
    assert evaluate("book.open && G.night.finished")
    assert evaluate("book.checkpoint === null")
    assert evaluate("G.night.won") == (not full)
    with page.expect_download() as download:
        tap("bookTools().map(a=>[a.x,a.y])[3]")
    assert download.value.path().read_bytes().startswith(b"\x89PNG")
    tap("bookTools().map(a=>[a.x,a.y])[4]")
    assert evaluate("state === 'title'")
    page.reload()
    advance(0.1)
    page.keyboard.press("b")
    advance(0.1)
    assert evaluate("book.open && book.page.finished")
    assert not errors, errors
    page.close()
    print(f"Passed {width} x {height}")


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which("chromium"))
        journey(browser, full=False)
        journey(browser, full=True)
        browser.close()
