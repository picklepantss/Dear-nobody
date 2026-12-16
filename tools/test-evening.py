"""Take two walks in Chromium. Use the game clock and real pointer and key events."""
import math
import shutil
import sys

from playwright.sync_api import sync_playwright


URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000/"


def journey(browser, edit):
    width, height = (390, 844) if edit else (1280, 720)
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(URL + ("&" if "?" in URL else "?") + "manual")
    evaluate = page.evaluate

    def check(expr):
        assert not errors, errors
        assert evaluate("!!(" + expr + ")"), (expr, evaluate(
            "[RT,G.cleo.x,G.lock,G.margin?.p.key,book.open && book.page.key,G.said.map(a=>a.text)]"))

    def advance(seconds):
        evaluate("seconds => adv(seconds)", seconds)
        assert not errors, errors

    def reach(expr, seconds=60):
        # Avoid rendering thousands of intermediate frames. Stop at an open book.
        evaluate(f"""() => {{
            for(let i=0;i<{seconds}*60 && !book.open && !G.paused && !({expr});i++){{
                RT+=1/60; update(1/60);
            }}
            adv(.016);
        }}""")
        check(expr)

    def key(code):
        page.keyboard.press(code)
        advance(.08)

    def stroke(points):
        page.mouse.move(*points[0])
        page.mouse.down()
        for pt in points[1:]:
            page.mouse.move(*pt, steps=2)
        page.mouse.up()
        advance(.1)

    def setup():
        evaluate("document.fonts.ready")
        evaluate("Snd.on=false")
        advance(.5)

    setup()
    if edit:
        stroke([(148 + 39*math.cos(i*.2), 338 + 31*math.sin(i*.2)) for i in range(32)])
        advance(1.7)
        check("lastFigure().kind==='cat' && lastFigure().tune.every(Number.isFinite)")
        x, y, s = evaluate("""() => {
            const a=G.jess,h=headAt(a);
            return [sx(h.x),sy(h.y),Math.hypot(a.headM.a,a.headM.b)*K];
        }""")
        stroke([(x-15*s,y-15*s),(x-21*s,y-34*s),(x-5*s,y-21*s)])
        check("G.night.marks.jess.lines.length && G.night.marks.cleo.lines[0].counter")
        page.touchscreen.tap(width//2, int(height*.92))
        advance(8)
        key("b")
        check("book.page.key==='angels'")
        key("e")
        x, y = evaluate("""() => {
            const h=headAt(book.actors[1]),l=paperLayout();
            return [l.x+(h.x-15*2.15)*l.k,l.y+(h.y-15*2.15)*l.k];
        }""")
        stroke([(x,y),(x-3,y-5)])
        check("!G.night.marks.jess.lines.length")
        key("z")
        check("G.night.marks.jess.lines.length")
        key("b")
        reach("G.cue")
        key("Space")
        reach("G.margin?.p.key==='late'")
        key("Space")
        check("G.scribbled && G.margin.p.cross")
        reach("G.curfew")
        advance(.8)
        x, y, w = evaluate("[G.curfew.box.x,G.curfew.box.y,G.curfew.box.w]")
        stroke([(x-w*.7,y+4),(x+w*.6,y-4)])
        check("G.curfew.p.cross")
        reach("G.cue && G.cleo.paper")
        key("c")
        check("book.page.key==='snap' && book.page.image.startsWith('data:image/jpeg')")
        key("t")
        page.keyboard.type("for the yearbook")
        key("Enter")
        check("book.page.caption==='for the yearbook'")
        key("Space")
        check("!book.page.strokes.length")
        stroke([(185,310),(192,320),(198,304)])
        check("book.page.strokes.length===1")
        with page.expect_download() as download:
            key("s")
        assert download.value.path().read_bytes().startswith(b"\x89PNG")
        key("b")
        x, y = evaluate("[sx(headAt(G.cleo).x),sy(headAt(G.cleo).y)]")
        stroke([(x,y),(x+7,y+35),(x+20,y+102)])
        advance(.3)
        check("!G.cleo.paper && G.cleo.flyer && G.cleo.damp")
    else:
        key("Enter")
        advance(3)
        key("f")
        reach("G.night.active", 150)
        check("!skyPages().length && !G.night.leaves.find(p=>p.key==='curfew').cross")

    reach("G.night.active && !G.lock")
    if edit:
        reach("G.cleo.x>2100")
        stroke([(182,220),(239,191),(184,272),(265,201),(255,261)])
        check("skyPages().length===2")
    reach("G.cleo.x>3320")
    advance(.4)
    check("G.candid && G.candid.p.key==='snap'")
    reach("G.margin?.p.key==='pizza'")
    if edit:
        key("Space")
        reach("G.cleo.x>3760")
        key("e")
        check("G.night.cat && G.night.confessed")
        key("p")
        key("h")
        check("state==='title' && book.checkpoint")
        page.reload()
        setup()
        key("c")
        check("G.night.cat && skyPages().length===2 && G.night.marks.jess.lines.length")
        reach("G.cleo.x>4170")
        key("e")
        check("G.night.water")
        stroke([(110,400),(150,500),(210,490)])
        advance(.55)
        check("G.night.water.notes.some(n=>n.blue && n.heard)")
        key("Enter")

    reach("G.night.earbuds", 75)
    if edit:
        x, y = evaluate("budPoint(G.jess)")
        u, v = evaluate("budPoint(G.cleo)")
        stroke([(x,y),((x+u)/2,(y+v)/2+60),(u,v)])
        check("G.night.listening")
    else:
        key("Enter")
        check("!G.night.listening && !G.night.soaked && !G.night.confessed")
    reach("G.night.stay")
    if edit:
        x, y = evaluate("[paradeSpots()[0].x,paradeSpots()[0].y]")
        page.touchscreen.tap(round(x),round(y))
        check("G.played.f.kind==='cat'")
        key("c")
        key("b")
        stroke([(42,215),(70,224),(159,225)])
        advance(3.5)
        check("paradeSpots().length===3 && lastFigure().kind==='whale'")
    key("Enter")
    advance(13)
    check("G.night.finished && book.open && book.page.key==='home' && !book.checkpoint")
    check("book.index===book.pages.length-1 && book.page.ten===" + str(edit).lower())
    if edit:
        key("ArrowLeft")
        check("book.page.key==='snap'")
    page.reload()
    setup()
    key("b")
    check("book.old && book.pages.at(-1).skyline")
    if edit:
        check("book.pages.some(p=>p.caption==='for the yearbook' && p.image && p.strokes.length===1)")
        check("book.pages.find(p=>p.key==='water').ripples.length")
    print(width, "complete,", evaluate("book.pages.length"), "diary pages restored")
    page.close()


with sync_playwright() as engine:
    chrome = engine.chromium.launch(executable_path=shutil.which("chromium"))
    for edited in (True, False):
        journey(chrome, edited)
    chrome.close()
