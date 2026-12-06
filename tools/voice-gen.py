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
V = {"cleo": "Achernar", "jess": "Leda", "dad": "Umbriel"}
BASE = {
 "narr": "Cleo, a 15 year old tomboy, murmuring to her diary as she walks alone at night. Dry, deadpan, quietly amused, relaxed, a little lazy. Young light voice, close to the mic, natural, never a presenter, never perky. ",
 "cleo": "Cleo, a 15 year old tomboy talking out loud to people on a quiet street at night. Dry, deadpan, understated, quick. Young light voice, natural, not acted-up. ",
 "jess": "Jess, a 13 year old girl, laid back, outgoing, tomboyish, overconfident. Relaxed, slightly husky kid's voice, lower in pitch, a lazy easy drawl with a smirk in it. Unbothered and cool, never perky, never nerdy, never crisp or precise, not a presenter. Sounds like a kid, not an adult. ",
 "dad": "Mr. Pickett, a warm goofy suburban dad fixing a bike in his garage, calling down the driveway. Cheerful, a bit gravelly, dad-joke energy, projecting his voice. "}
# (who, written text, spoken text or None, direction)
L = [
 ("narr", "i'm cleo. hi.", None, "Small and offhand, slightly awkward, like a tiny wave."),
 ("narr", "i'm walking to jess's. i do this most evenings. it's basically my job.", None, "Casual. The last sentence mock-serious, as if it really were a job."),
 ("narr", "this lamp turns on every time i walk past. i think it likes me.", None, "Quietly pleased with herself, a little smug on the last sentence."),
 ("narr", "i don't step on that crack. not superstitious. it knows what it did.", None, "A deadpan grudge. The last sentence low and dead serious."),
 ("narr", "that's jess's house. her dad lives in the garage. mostly.", "That's Jess's house. Her dad lives in the garage... mostly.", "Fond and dry. A small beat before 'mostly'."),
 ("narr", "anyway. this is cleo.", None, "Putting on a mock-grand movie-trailer narrator voice, a teen doing a bit, enjoying herself."),
 ("narr", "and this is my story.", None, "Bigger, mock-epic, like the hero line of a movie trailer, building up."),
 ("narr", "my.", "MY!", "One word, loud, heroic, defiant, declared to the sky. Short and punchy."),
 ("narr", "story.", "STORY!", "One word, loud, heroic, triumphant, declared to the sky. Punchy start."),
 ("narr", "...fine. our story.", "...Fine. Our story.", "Grudging, flat, defeated, with a tiny hidden smile."),
 ("dad", "CLEOPATRA!", "CLEOPATRAAA!", "Bellowing a delighted greeting across the driveway like a sports announcer. Big and drawn out."),
 ("cleo", "hi mr. pickett.", "Hi, Mister Pickett.", "Polite, small, a bit embarrassed by the nickname, amused."),
 ("dad", "she said two minutes. an hour ago.", None, "Dry and amused, weary, calling from the garage. Beat between the sentences."),
 ("cleo", "classic.", None, "One dry amused word."),
 ("cleo", "JESS!", "JEEESS!", "Yelling up at a bedroom window from the lawn. Loud, drawn out, impatient."),
 ("jess", "i'm coming!", "I'm COMING!", "Shouted from upstairs inside a house, hurried, a bit annoyed."),
 ("jess", "okay okay okay i'm here!", "Okay okay okay, I'm here!", "Out of breath, bursting out of the front door, very fast."),
 ("cleo", "you're in socks.", None, "A flat observation."),
 ("jess", "i'm in progress.", None, "Defensive, with great dignity."),
 ("jess", "whoa— whoa—", "Whoa! Whoa-oa!", "Wobbling, hopping on one foot, about to fall over. Alarmed and breathy."),
 ("cleo", "need a hand?", None, "Amused, teasing, in no hurry."),
 ("jess", "nope. athlete.", "Nope. Athlete.", "Strained with effort, proud while clearly struggling."),
 ("jess", "come ON.", "Come ONNN.", "Through gritted teeth, yanking a shoe on, straining."),
 ("jess", "ha!", "HA!", "One triumphant bark of victory."),
 ("cleo", "wrong foot.", None, "Flat, matter of fact."),
 ("jess", "it's the right foot.", "It's the RIGHT foot.", "Indignant."),
 ("cleo", "exactly.", None, "Dry, one word, patient."),
 ("jess", "...it'll stretch.", "...It'll stretch.", "Quieter, stubborn, refusing to admit she is wrong."),
 ("jess", "don't move.", None, "Bossy, concentrating, leaning on her friend for balance."),
 ("cleo", "i'm not moving.", None, "Patient and flat."),
 ("jess", "you're moving a bit.", None, "An accusing mutter, strained, mid-effort."),
 ("jess", "done. perfect. let's go.", "Done. Perfect. Let's go.", "Brisk, breathless, triumphant, already leaving."),
 ("cleo", "your heel.", None, "Flat, pointing it out."),
 ("jess", "it's a style.", None, "Breezy, completely unbothered."),
 ("cleo", "bye mr. pickett!", "Bye, Mister Pickett!", "Called out across a driveway, friendly."),
 ("jess", "bye dad!", "Bye, Dad!", "Yelled over her shoulder, sing-song, careless."),
 ("dad", "bye girls. home by nine.", "Bye, girls. Home by nine.", "Called out without looking up from his work, absent-minded, busy."),
 ("dad", "...that's fine.", "...That's fine.", "Quiet, to himself, flat and resigned, right after dropping his wrench. Not projecting."),
 ("jess", "and jess.", "And JESS.", "Butting in, pointed, teasing and a little annoyed."),
 ("jess", "OUR story. jerk.", "OUR story, jerk!", "Fast, loud, indignant, interrupting her friend. Hit the word OUR hard. 'jerk' thrown straight on the end with no pause, fond and teasing."),
 ("jess", "two for one pizza.", "Two-for-one pizza.", "Reading a flyer stuck to her friend's face. Deadpan, genuinely interested."),
 ("cleo", "mmf.", "Mmmph.", "A short muffled annoyed grunt with her mouth closed, a wet flyer stuck over her face."),
 ("jess", "we're keeping this.", None, "Delighted and decisive, trying not to laugh."),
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
