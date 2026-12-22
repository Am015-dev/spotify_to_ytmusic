#!/usr/bin/env python3
"""Writes campaign.json (the journey "The Lesser Smudge", JOURNEY.md). python3 games-src/perch-and-plume/gen-campaign.py"""
import json, pathlib
D = pathlib.Path(__file__).resolve().parent
cast = {
 "ottilie": {"name": "Aunt Ottilie", "portrait": "portrait-ottilie.webp", "emoji": "🧓", "color": "#4f7a45"},
 "pip": {"name": "Pip", "portrait": "portrait-pip.webp", "emoji": "🔭", "color": "#c9a443"},
 "mags": {"name": "Mags", "portrait": "portrait-mags.webp", "emoji": "👒", "color": "#b8423a"},
 "tobias": {"name": "Tobias", "portrait": "portrait-tobias.webp", "emoji": "📷", "color": "#3f8193"},
 "corvin": {"name": "Corvin Ashdown", "portrait": "portrait-corvin.webp", "emoji": "🐦‍⬛", "color": "#2a2a33"},
 "delphine": {"name": "Delphine Reedly", "portrait": "portrait-delphine.webp", "emoji": "🎣", "color": "#2f6f8f"},
 "barnaby": {"name": "Lord Barnaby Quill", "portrait": "portrait-barnaby.webp", "emoji": "🧐", "color": "#7a5a32"},
 "flock": {"name": "Rival Flock", "portrait": "portrait-corvin.webp", "emoji": "🐦", "color": "#3f4a5a"}}
# how well the rivals play, [Easy, Medium, Hard]: 0 loose, 1 easy, 2 normal, 3 hard, parts of a step by chance (src/ai.js)
SK = {"c1": [.25, .55, 1], "c2": [0, .2, .8], "n1": [.2, .5, 1.1], "n2": [.2, .35, .9], "c3": [.25, .55, 1.1], "c4": [.2, .3, 1], "c5": [.1, .22, .6], "c6": [.2, .6, 1.15], "n3": [.35, .65, 1.35],
      "c7": [.3, .6, 1.5], "c8": [.3, .7, 1.4], "c9": ["easy", "normal", "hard"], "n4": [.35, .6, 1.5], "n5": [.6, 1.15, 2], "c10": [.3, .65, 1.6]}
W = {"type": "win", "value": None, "text": "Win the year."}
sc = lambda v: {"text": "Score %d or more" % v, "test": {"k": "score", "op": ">=", "v": v}}
by = lambda v: {"text": "Win by %d or more" % v, "test": {"k": "margin", "op": ">=", "v": v}}
k = lambda t, key, v: {"text": t, "test": {"k": key, "op": ">=", "v": v}}
# id, region, title, rival, how he plays, taste, skill [easy, medium, hard] (tests/camp-sim.js), set-up for everybody, card (line, new, after), goal, stars, boss (taunt, praise)
# The set-up rules live in src/journey-rules.js and are the same for every seat. The story's words: journey-story.json.
CH = [
 ("c1", 1, "First Feathers", "pip", "Cheerful. Plays whatever he holds.", None, SK["c1"], {"rounds": 2}, ("Your notebook is empty. Pip next door wants to fill his first.", "A short year: two rounds.", "Your first pages are full. Pip comes along."), W, (sc(20), by(5)), None),
 ("c2", 1, "A Busy Forest", "pip", "Cheerful. Grabs the dice he likes.", None, SK["c2"], {"rounds": 3, "rule": {"bird": "feeder"}}, ("Pip waits for the Smudge at the birdfeeder.", "Everybody starts with one bird in the forest. Three rounds.", "The woods are loud with your birds."), {"type": "custom", "k": "forest", "value": 3, "text": "Win with 3 or more birds in your forest."}, (sc(45), by(5)), None),
 ("n1", 1, "The Old Teapot", "ottilie", "Kind. Eats biscuits while she thinks.", None, SK["n1"], {"rounds": 3, "goalSide": "blue"}, ("Aunt Ottilie knows every bird. She does not want to talk about one.", "Friendly round goals: everybody counts for themselves.", "There was an eggshell in the teapot."), W, (sc(40), by(5)), None),
 ("n2", 1, "The Heavy Fish", "mags", "Patient. Counts everything twice.", "goals", SK["n2"], {"rule": {"bonus": 1}}, ("Mags brings the post. One letter is stuck at the bottom.", "Four rounds, and one more bonus card for everybody.", "The fish is still sitting on the letter."), W, (sc(55), k("Earn 8 or more bonus points", "bonus", 8)), None),
 ("c3", 1, "Corvin's Egg Hoard", "corvin", "Sly and short-sighted. Lays eggs every chance he gets.", "eggs", SK["c3"], {"goals": ["eggs-G", "eggs-F", "eggs-W", "sets"]}, ("Corvin Ashdown collects eggs. He takes you for a teapot.", "Boss: all four round goals count eggs.", "Corvin opens the gate to the marsh."), W, (k("Have 12 or more eggs", "eggs", 12), by(10)), ("My basket overflows, as always.", "Hmph. Your nests were fuller than mine.")),
 ("c4", 2, "Reed Beds", "mags", "Patient. Chases the round goals.", "goals", SK["c4"], {}, ("Mags brings post to every nest. The Smudge never gets any.", "Mags goes for the round goals. Keep an eye on them.", "Mags waves you on along the boardwalk."), W, (sc(55), k("Earn 10 or more goal points", "goals", 10)), None),
 ("c5", 2, "Three at the Shore", "mags", "Patient and tidy.", "goals", SK["c5"], {"extra": [("tobias", "big", SK["c5"])]}, ("Tobias has a photograph of the Smudge. He says.", "Three players at one feeder.", "Tobias has eighty pictures of his own wing."), dict(W, text="Win against both rivals."), (sc(55), by(5)), None),
 ("c6", 2, "Only Water", "tobias", "Calm. Collects big birds slowly.", "big", SK["c6"], {"cubes": [7, 6, 5, 4]}, ("A storm took the umbrellas, the sandwiches and an hour of light.", "Everybody has one turn less in every round.", "The rain has stopped. Something blue is in the puddle."), W, (sc(45), k("Have 9 or more birds", "birds", 9)), None),
 ("n3", 2, "A Sharp Picture", "tobias", "Calm. Waits for the big ones.", "big", SK["n3"], {"rule": {"big": 3}}, ("You look different today. Tobias thinks it is a hat.", "Only birds worth 3 points or more are in the deck.", "Tobias has a sharp picture at last."), W, (sc(60), by(5)), None),
 ("c7", 2, "Delphine's Fish Run", "delphine", "Quick. Fills the water first.", "water", SK["c7"], {"rule": {"bird": "water", "food": {"fish": 2}}}, ("Delphine Reedly had the Smudge on the hook. THIS long.", "Boss: everybody starts with a water bird and 2 fish.", "Delphine rows you across to the meadows."), W, (sc(60), by(5)), ("The marsh rewards the quick.", "You out-fished me. Well done.")),
 ("c8", 3, "Under the Blue", "corvin", "Sly. Plans every egg.", "eggs", SK["c8"], {"rule": {"bird": "nest", "eggs": 2}}, ("Corvin says the blue teapot is chipped.", "Everybody starts with one nest and 2 eggs in it.", "Corvin sends you up to the Hall."), W, (sc(60), by(10)), None),
 ("c9", 3, "The Rival Flock", "flock", "Steady. Takes dice, lays eggs, dances on roofs.", None, None, {"solo": True, "rule": {"bird": "water"}}, ("The wild flock has seen a lamp in the long grass.", "The Rival Flock plays by its own cards. You start with one water bird.", "A window of the Hall is open."), dict(W, text="Beat the Rival Flock."), (sc(60), by(10)), None),
 ("n4", 3, "Pip Keeps a Secret", "pip", "Has practised with a sheep.", "forest", SK["n4"], {"rule": {"cards": 2}}, ("Pip has told nobody. Only the Flock, and Mags, and a sheep.", "Everybody starts with 2 more birds in hand.", "Pip is still your friend. He was not sure."), W, (sc(60), by(5)), None),
 ("n5", 3, "No Biscuits Today", "ottilie", "Forty years in the field, and it shows.", "bonus", SK["n5"], {}, ("Aunt Ottilie has something to say. After the game.", "Nothing new. Your aunt plays as well as she can.", "The paint stays at home."), W, (sc(65), by(5)), None),
 ("c10", 3, "The County Notebook", "barnaby", "Grand. Hunts bonus cards.", "bonus", SK["c10"], {"extra": [("mags", "goals", SK["c10"])]}, ("Lord Quill has won the County Notebook nine years running.", "Boss: the plain game against the two best.", "Page one has a picture now."), dict(W, text="Win the County Notebook."), (sc(65), by(10)), ("Nine years and counting.", "Ten years was greedy. Well earned.")),
]
chapters = []
for cid, act, title, who, pers, taste, skill, su, st, goal, stars, boss in CH:
    o = {"name": cast[who]["name"], "portrait": cast[who]["portrait"], "emoji": cast[who]["emoji"], "cast": who, "personality": pers, "aiLevel": "normal", "aiStyle": taste or "standard", "taste": taste, "skill": skill}
    if boss: o["taunt"], o["praise"] = boss
    if who == "flock": o["levels"] = SK["c9"]
    su = dict(su); ex = [{"name": cast[w]["name"], "face": w, "lvl": "normal", "taste": t, "skill": s} for w, t, s in su.pop("extra", [])]
    su["n"] = su["players"] = 2 + len(ex)
    if ex: su["extra"] = ex
    d = {"id": cid, "act": act, "title": title, "boss": bool(boss), "opponent": o, "setup": su, "twist": None, "goal": goal, "hints": act == 1,
         "stars": [{"text": "Meet the goal", "test": {"k": "won"}}, stars[0], stars[1]],
         "easier": {"twist": None, "setup": {}, "maxStars": 2, "text": "The rivals play more gently."},
         "unlock": [{"type": "portrait", "id": who, "text": cast[who]["name"] + "'s portrait"}] if boss else [], "stop": dict(zip(("line", "new", "after"), st))}
    if cid == "c3": d["unlock"].append({"type": "act", "id": "2", "text": "Summer on the Saltmarsh"})
    if cid == "c7": d["unlock"].append({"type": "act", "id": "3", "text": "Autumn on the High Meadows"})
    chapters.append(d)
camp = {"game": "perch-and-plume", "title": "The Lesser Smudge", "version": 2, "journey": True, "cast": cast,
        "acts": [{"act": 1, "title": "Spring in the Larchwood", "blurb": "Learn the rows and start your engine."},
                 {"act": 2, "title": "Summer on the Saltmarsh", "blurb": "Sharper rivals and round goals that matter."},
                 {"act": 3, "title": "Autumn on the High Meadows", "blurb": "The best collectors, playing their best."}],
        "twists": [],
        "chapters": chapters}
(D / "campaign.json").write_text(json.dumps(camp, indent=1, ensure_ascii=False) + "\n")
print("chapters", len(chapters))
