"""Play both a shared diary and an unedited walk in Chromium."""
import shutil
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000/"


def journey(browser, edit):
    width, height = (390, 844) if edit else (1280, 720)
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(URL + "?manual")
    evaluate = page.evaluate
    evaluate("document.fonts.ready")

    def advance(seconds):
        evaluate("seconds => adv(seconds)", seconds)
        assert not errors, errors

    def key(code):
        page.keyboard.press(code)
        advance(.1)

    def walk(seconds):
        page.keyboard.down("ArrowRight")
        advance(seconds)
        page.keyboard.up("ArrowRight")

    def stroke(*points, paper=True):
        layout = evaluate("paperLayout()" if paper else "marginLayout()")
        k = layout.get("k", layout.get("s"))
        for i, (x, y) in enumerate(points):
            page.mouse.move(layout["x"] + x*k, layout["y"] + y*k, steps=4 if i else 1)
            if i == 0:
                page.mouse.down()
        page.mouse.up()
        advance(.4)

    def check(expr):
        assert evaluate(expr), (expr, evaluate(
            "[G.cleo.x, G.lock, G.margin?.p.key, book.open && book.page.key, G.said.map(a=>a.text)]"))

    advance(.5)
    page.touchscreen.tap(width//2, int(height*.92))
    evaluate("Snd.on=false")
    advance(7)
    check("book.open && book.page.key === 'angels'")
    if edit:
        stroke((293,264),(279,216),(305,235),(322,250))
        stroke((351,250),(377,216),(373,262))
        check("G.night.marks.jess.lines.length===2 && G.night.marks.cleo.lines.length===2")
        key("e")
        stroke((66,534),(270,525))
        check("book.page.reply.includes('still read')")
        key("z")
        check("book.page.reply.includes('horns')")
        key("Enter")
        key("p")
        key("2")
        advance(2)
        check("G.margin?.p.key==='flyer' && G.night.marks.jess.lines.length===2")
        stroke((-180, 3),(-110, -5),(55,6),paper=False)
        check("G.margin.p.cross")
        advance(9)
        walk(9)
        check("G.margin?.p.key==='rain'")
        key("Space")
        advance(7)
    else:
        key("Enter")
        walk(123)
        advance(15)
        check("G.night.active && !G.lock")
        walk(9)
        advance(11)
    check("G.night.wet && !G.lock")
    walk(13)
    key("b")
    check("book.page.key==='booth'")
    key("b")
    walk(9)
    advance(16)
    check("book.open && book.page.key==='pizza'")
    if edit:
        stroke((57,144),(344,136))
        check("book.page.cross")
    key("Enter")
    advance(21)
    check("!G.lock && G.night.confessed===" + str(edit).lower())
    walk(1.7)
    if edit:
        key("e")
        advance(1)
        key("p")
        key("h")
        page.reload()
        key("c")
        advance(.5)
        check("G.night.cat && G.night.confessed && G.night.marks.cleo.lines.length")
    walk(6.3)
    advance(4)
    check("G.margin?.p.key==='water'")
    if edit:
        m = evaluate("marginLayout()")
        page.touchscreen.tap(m["x"], m["y"])
        advance(2.3)
        check("!!G.night.water")
        page.mouse.move(width*.25,height*.55)
        page.mouse.down()
        for i in range(9):
            page.mouse.move(width*(.26+i*.02),height*.6)
            advance(.075)
        page.mouse.up()
        check("G.night.water.notes.some(n=>n.blue)")
        key("b")
        check("book.page.ripples.length>1")
        key("b")
        key("Enter")
    advance(12)
    check("!G.lock && !!G.night.soaked===" + str(edit).lower())
    walk(11)
    advance(10)
    check("book.open && book.page.key==='bus'")
    if edit:
        stroke((128,312),(224,383),(334,312))
        check("G.night.listening && Music.bpm===84")
        key("z")
        check("!G.night.listening && Music.bpm===60")
        stroke((364,310),(212,396),(125,315))
    key("Enter")
    advance(16)
    walk(12)
    advance(22)
    check("book.open && G.night.finished && !book.checkpoint")
    if edit:
        check("book.page.strokes.length===2 && book.page.retort && G.night.listening")
    else:
        check("book.pages.length===9 && !book.pages.some(p=>p.cross)")
    with page.expect_download() as result:
        key("s")
    assert result.value.path().read_bytes().startswith(b"\x89PNG")
    key("b")
    page.reload()
    key("b")
    check("book.open && book.old && book.page.key==='angels'")
    if edit:
        check("book.page.strokes.length===2")
        page.set_viewport_size(dict(width=844,height=390))
        key("r")
        key("ArrowDown")
        check("book.read && paperLayout().y < 0")
        stroke((150,310),(175,310))
        check("book.page.strokes.length===3")
    assert not errors, errors
    print(width, "passed")
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
    for edit in (True, False):
        journey(browser, edit)
    browser.close()
