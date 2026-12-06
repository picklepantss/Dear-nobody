import sys, re, json; sys.path.insert(0, ".")
from lib import *
from concurrent.futures import ThreadPoolExecutor
def strhash(s):
    h = 2166136261
    for ch in s: h ^= ord(ch); h = (h * 16777619) & 0xffffffff
    return h
def b36(n):
    d = "0123456789abcdefghijklmnopqrstuvwxyz"; o = ""
    while n: o = d[n % 36] + o; n //= 36
    return o or "0"
def vokey(s): return "v" + b36(strhash(re.sub(r"[^a-z0-9]", "", s.lower())))
V = {"cleo": "Achernar", "jess": "Leda", "dad": "Umbriel", "toby": "Puck"}
BASE = {
 "narr": "Cleo, a 13 year old girl, murmuring to her diary as she walks alone at night. Dry, deadpan, quietly amused, relaxed, a little lazy. Young light voice, close to the mic, natural, never a presenter, never perky. ",
 "cleo": "Cleo, a 13 year old girl talking out loud to people on a quiet street at night. Careful, curious, a little serious, dry and understated. Young light voice, natural, not acted-up. ",
 "jess": "Jess, a 13 year old girl, laid back, outgoing, tomboyish, overconfident. Relaxed, slightly husky kid's voice, lower in pitch, a lazy easy drawl with a smirk in it. Unbothered and cool, never perky, never nerdy, never crisp or precise, not a presenter. Sounds like a kid, not an adult. ",
 "dad": "Mr. Pickett, a warm goofy suburban dad fixing a bike in his garage, calling down the driveway. Cheerful, a bit gravelly, dad-joke energy, projecting his voice. ",
 "toby": "Toby, an excited 9 year old boy, small and high-voiced, full of energy, giggly and loud. Clearly a young child, not a teenager, not an adult. "}
# (who, written text, spoken text or None, direction)
L = [
 # the walk to jess's is silent. at the garage cleo speaks first; he answers without looking up from the bike
 ("cleo", "hi mr. pickett.", "Hi, Mister Pickett.", "Polite, small, a bit shy, saying hello to her friend's dad across his driveway."),
 ("dad", "hi, cleopatra.", "Hi, Cleopatra.", "Warm and absent-minded, not looking up from the bike he is fixing. Fond, easy, a little sing-song on the nickname. Not shouted."),
 ("dad", "she said two minutes. an hour ago.", None, "Dry and amused, weary, calling from the garage. Beat between the sentences."),
 ("cleo", "JESS!", "JEEESS!", "Yelling up at a bedroom window from the lawn. Loud, drawn out, impatient."),
 ("jess", "i'm coming, i'm coming!", "I'm coming, I'm COMING!", "SHOUTED loudly from upstairs to someone outside, hurrying, half-dressed, a bit annoyed at being rushed. Loud and fast, the second one louder still."),
 # jess on the path, one shoe on, hopping into the other
 ("jess", "ugh. this shoe is too small.", "Ugh. This shoe is too small.", "A kid hopping on one foot, cramming her foot into a sneaker. Effortful 'ugh' with a grunt in it, then the complaint, breathless and straining, mid-struggle."),
 ("cleo", "hurry up. we'll miss the ice cream truck.", "Hurry up. We'll miss the ice cream truck.", "Impatient but not mean, a little worried, standing on the pavement waiting."),
 ("jess", "we won't miss it.", None, "Breezy, overconfident, not even looking up from her shoe."),
 ("cleo", "just untie it first.", "Just untie it first.", "Patient, sensible, a little exasperated, the obvious solution."),
 ("jess", "that takes longer.", "That takes longer.", "Flat certainty, a kid's logic, straining at the shoe while she says it."),
 ("jess", "done.", "Done.", "Pleased with herself, one word, right after stamping her foot down."),
 ("cleo", "that's not on.", "That's not on.", "Deadpan, looking at the crushed heel. Matter of fact."),
 ("jess", "it's on enough.", "It's on enough.", "Unbothered, a shrug in the voice, a grin."),
 ("jess", "bye dad!", "Bye, Dad!", "Yelled over her shoulder, sing-song, careless."),
 ("cleo", "bye mr. pickett!", "Bye, Mister Pickett!", "Called out across a driveway, friendly."),
 ("dad", "bye girls. home by nine.", "Bye, girls. Home by nine.", "Called out without looking up from his work, absent-minded, busy."),
 # on the way to the park: toby's house
 ("jess", "wanna ding dong ditch toby?", "Wanna ding-dong-ditch Toby?", "A mischievous idea that just came to her, sly and grinning, low, conspiratorial."),
 ("cleo", "um.", "Um.", "A small, hesitant sound. Not sure about this at all."),
 ("cleo", "i don't know.", "I don't know.", "Quiet, doubtful, careful. She wants a plan first."),
 ("jess", "come on. one ring.", "Come on. One ring.", "Coaxing, easy, cheeky, already sure she has won."),
 ("toby", "RAAAH!", "RAAAAAH!", "Jumping out of a bush to scare two older girls. A loud, gleeful roar, a monster noise from a little boy."),
 ("cleo", "AAH!", "AAAAH!", "A real SCREAM, high, loud and short: a girl who just got jumped at in the dark. An open-mouthed 'AAAH', not a gasp, not a 'huh'."),
 ("jess", "AAH!", "AAAAH!", "A real SCREAM, loud and short, totally caught off guard, a bit lower and rougher than her friend's. An open-mouthed 'AAAH', not a gasp."),
 ("toby", "got you! i got you!", "Got you! I got you!", "Delighted with himself, laughing, bouncing, triumphant, a little out of breath. Pure glee."),
 # pokes: tapping someone
 ("cleo", "hm?", "Hm?", "A small curious sound, noticing something."),
 ("cleo", "what.", "What.", "Flat, unimpressed, not a question."),
 ("jess", "what?", "What?", "Quick and defensive."),
 ("jess", "hey!", "Hey!", "Mock outrage, short."),
 ("dad", "hm?", "Hm?", "Distracted, looking up from his work."),
 ("dad", "who goes there.", "Who goes there.", "Mock-stern, like a castle guard, playing a bit."),
]
def one(job):
    i, (who, text, spoken, note) = job
    key = vokey(text if who == "narr" else who + ":" + text); voice = V["cleo" if who == "narr" else who]
    say = spoken or text[0].upper() + text[1:]; ins = BASE[who] + "This line: " + note
    takes = []
    for t in range(5):
        f = f"takes/{key}_{t}"
        try:
            d = tts(say, voice, ins, f)
            r = listen(f + ".wav", f"Listen. Intended words: '{say}'. Intended character and delivery: {ins}\nAnswer in ONE line, exactly: WORDS_OK=<yes/no: are the spoken words the intended words and nothing extra or missing; ignore punctuation> | FIT=<1-10, how well the delivery matches, be harsh> | HEARD=<what you heard> | NOTE=<8 words max>")
            ok = "WORDS_OK=yes" in r.replace(" ", "").replace("Yes", "yes").replace("WORDS_OK=yes", "WORDS_OK=yes"); m = re.search(r"FIT\s*=\s*(\d+)", r); fit = int(m.group(1)) if m else 0
            takes.append((ok, fit, -d, t, r.strip()))
            if ok and fit >= 8: break
        except Exception as e: takes.append((False, 0, 0, t, "ERR " + str(e)))
    best = max(takes)
    return {"key": key, "who": who, "text": text, "take": best[3], "ok": best[0], "fit": best[1], "dur": -best[2], "note": best[4], "n": len(takes)}
only = sys.argv[1:]
jobs = [j for j in enumerate(L) if not only or j[1][1] in only]
with ThreadPoolExecutor(3) as ex: res = list(ex.map(one, jobs))
old = {}
try: old = {r["key"]: r for r in json.load(open("res.json"))}
except Exception: pass
for r in res: old[r["key"]] = r
json.dump(list(old.values()), open("res.json", "w"), indent=1)
for r in res: print(f'{r["who"]:5} {r["text"][:34]:34} take{r["take"]}/{r["n"]} ok={r["ok"]} fit={r["fit"]} {r["dur"]:.1f}s | {r["note"][-110:]}')
