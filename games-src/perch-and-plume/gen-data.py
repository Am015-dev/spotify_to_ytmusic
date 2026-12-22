#!/usr/bin/env python3
"""Re-runnable: writes src/data.js (the 170-bird roster, bonus cards, round goals) from the tables below. Original names only.
   python3 games-src/perch-and-plume/gen-data.py"""
import json, pathlib, random
D = pathlib.Path(__file__).resolve().parent
R = random.Random(342)
# (base, habitats, diet pool, nest, egg range, wing size range, power pool, points bias)
BASES = [
 ("Warbler", "F", ["grub"], "bowl", (2, 4), (18, 24), ["tuckDraw", "laySelf", "draw1", "pEgg", None], 0),
 ("Woodpecker", "F", ["grub", "seed"], "cavity", (2, 4), (38, 50), ["cacheS:seed", "gainF:grub", "laySelf", None], 1),
 ("Nuthatch", "F", ["seed", "grub"], "cavity", (2, 4), (20, 27), ["cacheF:seed", "cacheS:seed", "tuckEgg"], 0),
 ("Owl", "FG", ["rodent"], "cavity", (1, 3), (90, 120), ["hunt:75", "huntDie:rodent", None], 3),
 ("Jay", "F", ["seed", "berry"], "bowl", (2, 4), (38, 45), ["cacheS:seed", "allFood:seed", "wFeeder:seed", "gainS:seed"], 1),
 ("Thrush", "FG", ["grub", "berry"], "bowl", (2, 4), (28, 34), ["gainF:berry", "tuckFood:berry", "wFood:berry:2", "laySelf"], 1),
 ("Tanager", "F", ["berry", "grub"], "bowl", (2, 3), (25, 30), ["gainF:berry", "pFood:berry", "wDraw:2"], 1),
 ("Kinglet", "F", ["grub"], "bowl", (3, 5), (15, 18), ["tuckDraw", "flock", "laySelf"], 0),
 ("Treecreeper", "F", ["grub"], "cavity", (2, 4), (17, 21), ["gainF:grub", "draw1", "pTuck:F"], 0),
 ("Vireo", "F", ["grub", "berry"], "bowl", (2, 3), (22, 25), ["tuckDraw", "wDraw:1", None], 1),
 ("Lark", "G", ["seed", "grub"], "ground", (3, 5), (30, 35), ["laySelf", "layNest:ground", "pEgg", "flock"], 0),
 ("Pipit", "G", ["grub"], "ground", (3, 5), (24, 28), ["tuckEgg", "laySelf", "gainF:grub"], 0),
 ("Bunting", "G", ["seed"], "bowl", (2, 4), (20, 24), ["gainF:seed", "flock", "tuckDraw", "allFood:seed"], 0),
 ("Quail", "G", ["seed", "berry"], "ground", (4, 6), (32, 38), ["laySelf", "layNest:ground", "wLaySelf:2"], 0),
 ("Kestrel", "G", ["rodent", "grub"], "cavity", (2, 4), (55, 62), ["hunt:40", "huntDie:rodent", "gainF:rodent"], 2),
 ("Harrier", "GW", ["rodent"], "ground", (1, 3), (100, 120), ["hunt:65", "huntDie:rodent", None], 3),
 ("Meadowlark", "G", ["grub", "seed"], "ground", (2, 4), (36, 40), ["layNest:ground", "pEgg", "wDraw:2"], 1),
 ("Finch", "GF", ["seed"], "bowl", (3, 5), (18, 23), ["tuckDraw", "flock", "gainF:seed", "allDraw"], 0),
 ("Shrike", "G", ["rodent", "grub"], "bowl", (2, 4), (30, 34), ["cacheS:rodent", "hunt:35", "huntDie:grub"], 1),
 ("Dove", "GF", ["seed"], "platform", (1, 3), (42, 48), ["gainF:seed", "pEgg", "wFeeder:seed", None], 1),
 ("Heron", "W", ["fish"], "platform", (2, 4), (130, 170), ["hunt:75", "huntDie:fish", None], 3),
 ("Rail", "W", ["grub", "seed"], "ground", (3, 5), (32, 40), ["laySelf", "tuckEgg", "flock"], 0),
 ("Grebe", "W", ["fish", "grub"], "platform", (2, 4), (55, 70), ["gainF:fish", "pFood:fish", "draw1"], 1),
 ("Teal", "W", ["seed", "grub"], "ground", (4, 6), (55, 62), ["flock", "laySelf", "allDraw"], 1),
 ("Plover", "WG", ["grub"], "ground", (2, 4), (40, 48), ["tuckDraw", "draw1", "wDraw:2"], 0),
 ("Kingfisher", "W", ["fish"], "cavity", (2, 4), (48, 58), ["gainF:fish", "cacheF:fish", "huntDie:fish", "trade"], 1),
 ("Bittern", "W", ["fish", "rodent"], "ground", (2, 4), (100, 115), ["huntDie:fish", "hunt:50", None], 2),
 ("Sandpiper", "W", ["grub"], "ground", (3, 4), (34, 40), ["flock", "tuckDraw", "pTuck:W"], 0),
 ("Tern", "W", ["fish"], "ground", (1, 3), (75, 85), ["gainF:fish", "wFood:fish:2", "cacheS:fish"], 2),
 ("Coot", "W", ["seed", "grub"], "platform", (4, 6), (60, 70), ["laySelf", "layNest:platform", "draw1"], 1),
 ("Swallow", "WG", ["grub"], "bowl", (3, 5), (30, 34), ["flock", "tuckDraw", "pTuck:G", "wPlay:W"], 0),
 ("Crane", "WG", ["seed", "grub"], "ground", (1, 2), (180, 220), ["wPlay:G", "wBonus", None], 4),
 ("Hawk", "FGW", ["rodent"], "platform", (1, 3), (90, 110), ["hunt:75", "huntDie:rodent", "wBonus"], 3),
 ("Wren", "FGW", ["grub"], "star", (3, 5), (14, 18), ["laySelf", "tuckEgg", "pEgg", "wPlay:F"], 0),
 ("Crow", "FGW", ["*"], "platform", (2, 4), (85, 100), ["cacheS:rodent", "trade", "wFeeder:grub", "allDraw"], 1),
 ("Sparrow", "FG", ["seed", "grub"], "star", (3, 5), (20, 23), ["flock", "gainF:seed", "pFood:seed", "layNest:star"], 0),
 ("Waxwing", "FG", ["berry"], "bowl", (2, 4), (27, 30), ["gainF:berry", "wFeeder:berry", "allFood:berry"], 1),
 ("Oriole", "FG", ["berry", "grub"], "bowl", (2, 4), (28, 32), ["wFood:berry:2", "gainS:berry", "wDraw:2"], 2),
 ("Swift", "GW", ["grub"], "star", (2, 3), (36, 42), ["draw1", "tuckDraw", "wPlay:G"], 1),
 ("Egret", "WG", ["fish", "grub"], "platform", (2, 4), (90, 100), ["huntDie:fish", "wLayNest:platform", None], 3),
]
ADJ = ["Amber", "Ashen", "Bramble", "Cinder", "Copper", "Dawn", "Dusk", "Ember", "Fern", "Frost", "Gilded", "Hazel", "Hollow", "Juniper", "Lantern",
       "Marsh", "Mist", "Moss", "Nettle", "Opal", "Pebble", "Pine", "Quill", "Rush", "Rust", "Saffron", "Sedge", "Silver", "Slate", "Sorrel",
       "Thistle", "Tidal", "Umber", "Velvet", "Willow", "Wisp", "Cobalt", "Briar", "Clover", "Larch", "Meadow", "Russet", "Smoke", "Sun", "Storm"]
FOODS = ["grub", "seed", "fish", "berry", "rodent"]
names, birds = set(), []
def nm(base):
    while True:
        a = R.choice(ADJ); n = a + " " + base
        if n not in names: names.add(n); return n
per = [3] * len(BASES)   # 40 bases x 3 = 120 birds
for bi, (base, hab, diet, nest, er, wr, pows, bias) in enumerate(BASES):
    for k in range(per[bi]):
        pw = pows[k % len(pows)] if k < len(pows) else R.choice(pows)
        ncost = R.choice([1, 1, 2, 2, 2, 3]) if bias < 3 else R.choice([2, 3, 3])
        if diet == ["*"]: cost = ["*"] * ncost
        else:
            cost = [R.choice(diet) for _ in range(ncost)]
            if ncost >= 2 and R.random() < .25: cost[-1] = "*"
            if ncost == 1 and len(diet) > 1 and R.random() < .35: cost = ["|".join(diet[:2])]
        h = hab
        if len(hab) > 1 and R.random() < .3: h = hab[0]
        eggs = R.randint(*er); ws = R.randint(*wr)
        pts = max(0, min(9, ncost + bias + R.choice([0, 0, 1, -1]) + (2 if pw is None else 0) + (1 if eggs <= 2 else 0) - (1 if len(h) == 3 else 0)))
        kind = None; x = None
        if pw:
            parts = pw.split(":"); kind = parts[0]; x = parts[1:] if len(parts) > 1 else []
        birds.append({"id": "", "n": nm(base), "h": h, "c": cost, "p": pts, "nest": nest, "e": eggs, "ws": ws, "pw": kind, "x": x or []})
# 50 further birds, one new species each (its drawing: src/birdkit.js, by species word). Designed by us; no published card list was used.
# (name, habitats, food, points, nest, eggs, wings cm, power)
NEW = [
 ("Mist Cuckoo", "FG", "grub", 3, "bowl", 3, 42, "roam"), ("Dune Stork", "GW", "fish grub *", 6, "platform", 2, 178, "roam"),
 ("Marsh Blackbird", "GW", "seed|grub", 2, "bowl", 3, 33, "roam"), ("Brook Wagtail", "FGW", "grub", 1, "cavity", 4, 27, "roam"),
 ("Clover Mockingbird", "FG", "grub berry", 4, "bowl", 3, 35, "echo"), ("Briar Catbird", "F", "berry", 2, "bowl", 3, 28, "echo"),
 ("Frost Magpie", "FG", "* *", 4, "star", 3, 60, "mimic:F"), ("Harbour Grackle", "GW", "* seed", 3, "platform", 3, 44, "mimic:W"),
 ("Storm Raven", "FGW", "rodent * *", 5, "platform", 3, 125, "mimic:G"), ("Wisp Starling", "G", "*", 1, "cavity", 4, 39, "mimic:G"),
 ("Sun Hummingbird", "FG", "grub|berry", 3, "bowl", 2, 11, "share"), ("Willow Phoebe", "F", "grub", 2, "platform", 4, 27, "share"),
 ("Pebble Turnstone", "W", "grub seed", 3, "ground", 3, 53, "share"),
 ("Hazel Grosbeak", "F", "seed berry", 4, "bowl", 3, 32, "fewest:F:berry"), ("Meadow Bobolink", "G", "seed", 3, "ground", 4, 28, "fewest:G:seed"),
 ("Larch Turkey", "FG", "seed berry *", 7, "ground", 5, 135, "fewest:F:grub"), ("Tidal Stilt", "W", "grub", 3, "ground", 3, 73, "fewest:W:card"),
 ("Fern Parakeet", "F", "seed berry", 3, "cavity", 4, 52, "swap"), ("Harbour Gull", "W", "*", 2, "star", 3, 122, "swap"),
 ("Quarry Roadrunner", "G", "rodent|grub grub", 5, "platform", 3, 56, "eggFood:1"), ("Dawn Goose", "GW", "seed seed", 4, "ground", 5, 145, "eggFood:1"),
 ("Copper Pheasant", "G", "seed *", 3, "ground", 6, 74, "eggFood:2"), ("Pine Grouse", "F", "seed berry", 4, "ground", 5, 68, "eggFood:1"),
 ("Tidal Puffin", "W", "fish", 4, "cavity", 2, 58, "eggFood:2"),
 ("Frost Swan", "W", "seed seed *", 7, "platform", 3, 205, "payTuck:seed"), ("Harbour Pelican", "W", "fish fish", 5, "platform", 2, 215, "payTuck:fish"),
 ("Slate Pintail", "W", "seed", 2, "ground", 5, 86, "payTuck:seed"),
 ("Dawn Spoonbill", "W", "fish grub seed", 6, "platform", 2, 127, "fan"), ("Brook Avocet", "W", "grub grub", 4, "ground", 3, 72, "fan"),
 ("Dune Curlew", "GW", "grub grub", 4, "ground", 3, 88, "sift"), ("Lantern Merganser", "W", "fish *", 4, "cavity", 5, 64, "sift"),
 ("Storm Dipper", "W", "grub", 2, "star", 4, 28, "sift"), ("Sedge Snipe", "W", "grub seed", 4, "ground", 3, 43, "sift"),
 ("Ember Cardinal", "F", "seed berry", 3, "bowl", 4, 31, "layAll:bowl"), ("Ridge Partridge", "G", "seed grub", 3, "ground", 6, 49, "layAll:ground"),
 ("Frost Chickadee", "F", "seed", 1, "cavity", 5, 20, "layAll:cavity"), ("Quarry Cormorant", "W", "fish *", 4, "platform", 4, 132, "layAll:platform"),
 ("Sun Robin", "FG", "grub berry", 2, "star", 4, 37, "layAny"), ("Dawn Bluebird", "G", "grub berry", 3, "cavity", 4, 32, "layAny"),
 ("Smoke Titmouse", "F", "seed grub", 2, "cavity", 5, 24, "layAny"), ("Umber Woodcock", "FG", "grub grub", 4, "ground", 4, 46, "layAny"),
 ("Dusk Flycatcher", "F", "grub", 2, "cavity", 3, 34, "either:grub:berry"), ("Amber Hoopoe", "G", "grub", 2, "cavity", 4, 45, "either:grub:seed"),
 ("Mist Loon", "W", "fish fish", 6, "ground", 2, 119, "either:fish:grub"), ("Rust Ibis", "W", "fish|grub seed", 4, "platform", 3, 94, "either:fish:seed"),
 ("Smoke Nightjar", "FG", "grub grub", 4, "ground", 2, 56, "pickF"), ("Brook Osprey", "W", "fish fish", 5, "platform", 3, 158, "pickF"),
 ("Ridge Vulture", "FGW", "", 1, "star", 2, 172, "pHunt"), ("Quarry Falcon", "G", "rodent rodent", 5, "platform", 3, 104, "pHunt"),
 ("Ridge Eagle", "FGW", "rodent rodent rodent", 9, "platform", 2, 204, None),
]
for n, h, c, p, nest, e, ws, pw in NEW:
    kind, *x = pw.split(":") if pw else [None]
    birds.append({"id": "", "n": n, "h": h, "c": c.split(), "p": p, "nest": nest, "e": e, "ws": ws, "pw": kind, "x": x})
assert len(birds) == 170 and len({b["n"].split(" ")[-1] for b in birds[120:]} | {b[0] for b in BASES}) == 90   # every new bird is a species of its own
for b in birds:
    b["id"] = b["n"].lower().replace(" ", "-")
assert len({b["id"] for b in birds}) == len(birds)
def word(i, n, what, w): return (i, n, "Birds named after " + what + ": " + ", ".join(w), {"t": "word", "w": w}, [[3, 3], [5, 7]])
BONUS = [
 ("small-wings", "Little Wings", "Birds with wings under 30 cm across", {"t": "ws", "lt": 30}, [[4, 3], [6, 7]]),
 ("big-wings", "Broad Wings", "Birds with wings over 65 cm across", {"t": "ws", "gt": 65}, [[4, 3], [6, 7]]),
 ("bowl-keeper", "Bowl Keeper", "Birds with a bowl nest", {"t": "nest", "n": "bowl"}, [[4, 4], [6, 7]]),
 ("hollow-keeper", "Hollow Keeper", "Birds with a cavity nest", {"t": "nest", "n": "cavity"}, [[4, 4], [6, 7]]),
 ("ground-keeper", "Ground Keeper", "Birds with a ground nest", {"t": "nest", "n": "ground"}, [[4, 4], [6, 7]]),
 ("ledge-keeper", "Ledge Keeper", "Birds with a platform nest", {"t": "nest", "n": "platform"}, [[4, 4], [6, 7]]),
 ("angler", "River Angler", "Birds that eat fish", {"t": "eats", "f": "fish"}, [[2, 3], [4, 8]]),
 ("seed-saver", "Seed Saver", "Birds that eat seed", {"t": "eats", "f": "seed"}, [[2, 3], [4, 8]]),
 ("mouser", "Field Mouser", "Birds that eat rodents", {"t": "eats", "f": "rodent"}, [[2, 3], [4, 8]]),
 ("berry-picker", "Berry Picker", "Birds that eat berries", {"t": "eats", "f": "berry"}, [[2, 3], [4, 8]]),
 ("grub-digger", "Grub Digger", "Birds that eat grubs", {"t": "eats", "f": "grub"}, [[3, 3], [5, 7]]),
 ("woodland", "Woodland Walker", "Birds that live only in the forest", {"t": "only", "h": "F"}, [[3, 3], [5, 7]]),
 ("prairie", "Prairie Walker", "Birds that live only in the grassland", {"t": "only", "h": "G"}, [[3, 3], [5, 7]]),
 ("marsh", "Marsh Walker", "Birds that live only in the wetland", {"t": "only", "h": "W"}, [[3, 3], [5, 7]]),
 ("bargain", "Bargain Watcher", "Birds worth 3 points or less", {"t": "pts", "le": 3}, "1"),
 ("brood", "Full Nests", "Birds holding 4 or more eggs", {"t": "eggs", "ge": 4}, "3"),
 ("hoarder", "Pantry Keeper", "Birds whose power caches food", {"t": "power", "k": ["cacheS", "cacheF", "huntDie"]}, [[2, 3], [4, 7]]),
 ("flock-friend", "Flock Friend", "Birds whose power tucks cards", {"t": "power", "k": ["tuckDraw", "tuckEgg", "tuckFood", "flock", "hunt", "pTuck", "payTuck"]}, [[2, 3], [4, 7]]),
 ("even-rows", "Even Rows", "Birds in your shortest row", {"t": "rows"}, "2"),
 ("sketchbook", "Full Sketchbook", "Bird cards still in your hand at the end", {"t": "hand"}, [[4, 3], [7, 7]]),
 ("anything-goes", "Anything Goes", "Birds with an any-food space in their cost", {"t": "wild"}, "2"),
 ("one-dish", "One Dish", "Birds that need exactly 1 food", {"t": "single"}, [[3, 3], [5, 7]]),
 word("paintbox", "Paintbox", "a colour", ["Amber", "Copper", "Cobalt", "Gilded", "Rust", "Russet", "Saffron", "Silver", "Slate", "Umber"]),
 word("herbarium", "Herbarium", "a plant", ["Bramble", "Briar", "Clover", "Fern", "Hazel", "Juniper", "Larch", "Moss", "Nettle", "Pine", "Sedge", "Sorrel", "Thistle", "Willow", "Rush"]),
 word("sky-diary", "Sky Diary", "light or weather", ["Dawn", "Dusk", "Frost", "Mist", "Storm", "Sun"]),
 word("map-maker", "Map Maker", "a landscape", ["Marsh", "Meadow", "Tidal", "Harbour", "Ridge", "Brook", "Quarry", "Dune"]),
]
GOALS = [
 ("birds-F", "Birds in your forest", {"t": "birds", "h": 0}), ("birds-G", "Birds in your grassland", {"t": "birds", "h": 1}), ("birds-W", "Birds in your wetland", {"t": "birds", "h": 2}),
 ("eggs-F", "Eggs in your forest", {"t": "eggsIn", "h": 0}), ("eggs-G", "Eggs in your grassland", {"t": "eggsIn", "h": 1}), ("eggs-W", "Eggs in your wetland", {"t": "eggsIn", "h": 2}),
 ("nest-bowl", "Bowl nests with an egg", {"t": "nestEgg", "n": "bowl"}), ("nest-cavity", "Cavity nests with an egg", {"t": "nestEgg", "n": "cavity"}),
 ("nest-ground", "Ground nests with an egg", {"t": "nestEgg", "n": "ground"}), ("nest-platform", "Platform nests with an egg", {"t": "nestEgg", "n": "platform"}),
 ("sets", "Full egg sets (1 per row)", {"t": "sets"}), ("total", "Birds in play", {"t": "total"}),
 ("eggs-bowl", "Eggs in bowl nests", {"t": "eggsNest", "n": "bowl"}), ("eggs-cavity", "Eggs in cavity nests", {"t": "eggsNest", "n": "cavity"}),
 ("eggs-ground", "Eggs in ground nests", {"t": "eggsNest", "n": "ground"}), ("eggs-platform", "Eggs in platform nests", {"t": "eggsNest", "n": "platform"}),
]
# 8 double-sided goal tiles: a game uses 4 tiles, each on a random side
TILES = [["birds-F", "eggs-F"], ["birds-G", "eggs-G"], ["birds-W", "eggs-W"], ["nest-bowl", "eggs-bowl"], ["nest-cavity", "eggs-cavity"], ["nest-ground", "eggs-ground"], ["nest-platform", "eggs-platform"], ["sets", "total"]]
assert sorted(sum(TILES, [])) == sorted(g[0] for g in GOALS) and len(BONUS) == 26
out = {"birds": birds, "bonus": [dict(id=a, n=b, txt=c, test=d, sc=e) for a, b, c, d, e in BONUS], "goals": [dict(id=a, n=b, test=c) for a, b, c in GOALS], "tiles": TILES}
js = "// GENERATED by gen-data.py (do not edit by hand): 170 original birds, bonus cards, round goals.\nvar PP_DATA = " + json.dumps(out, separators=(",", ":")) + ";\nif (typeof module !== 'undefined') module.exports = PP_DATA;\n"
(D / "src" / "data.js").write_text(js)
from collections import Counter
print("birds", len(birds), "powers", Counter(b["pw"] for b in birds).most_common(8), "pts avg", sum(b["p"] for b in birds) / len(birds))
for t in BONUS[-6:]:
    k = t[3]; print(t[0], sum(1 for b in birds if (k["t"] == "wild" and "*" in b["c"]) or (k["t"] == "single" and len(b["c"]) == 1) or (k["t"] == "word" and b["n"].split(" ")[0] in k["w"])))
