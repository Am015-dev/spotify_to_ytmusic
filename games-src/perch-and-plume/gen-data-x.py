#!/usr/bin/env python3
"""Writes src/data-x.js (the birds, bonus cards and goals of the add-on boxes) from boxes/x1.txt .. and the tables below.
   A line: name ; habitats ; food ; points ; nest ; egg limit ; wings cm (0 = cannot fly) ; beak (L, R, LR, N = to the front) ; power:args
   Functions and numbers follow the published boxes line by line (counted in tests/box-mix.js). Every name and picture is ours."""
import json, pathlib
D = pathlib.Path(__file__).resolve().parent
def birds(box):
    out = []
    for line in (D / "boxes" / (box + ".txt")).read_text().splitlines():
        if not line.strip() or line[0] == "~": continue
        n, h, c, p, nest, e, ws, bk, pw = [x.strip() for x in line.split(";")]
        pw, _, mark = pw.partition("!")   # !h = a hunter, although other birds with this power are not
        kind, *x = pw.split(":") if pw else [None]
        b = {"id": n.lower().replace(" ", "-"), "n": n, "h": h, "c": c.split(), "p": int(p), "nest": nest, "e": int(e), "ws": int(ws), "bk": bk, "pw": kind, "x": x, "box": box}
        if b["ws"] == 0: b["fl"] = 1
        if mark == "h": b["hu"] = 1
        out.append(b)
    assert len({b["id"] for b in out}) == len(out)
    return out
def minis(box):   # the hummingbirds of box x6: ~name ; group ; gift ; beak. They live in every row, are worth 0, have no nest and the smallest wings of all
    return [dict(id=x[0][1:].lower().replace(" ", "-"), n=x[0][1:], g=x[1], ben=x[2], bk=x[3], h="FGW", c=[], p=0, nest="none", e=0, ws=1, pw=None, x=[], box=box, mini=1)
            for x in ([y.strip() for y in l.split(";")] for l in (D / "boxes" / (box + ".txt")).read_text().splitlines() if l[:1] == "~")]
# bonus cards: id, name, text, test, scoring (a string = points per hit, a list = steps)
BONUS = {
 "x1": [("three-course", "Three Courses", "Birds that cost 3 food", {"t": "cost", "n": 3}, [[2, 3], [4, 6]]),
  ("crowded", "Crowded Nests", "Birds with tucked cards behind them", {"t": "tucked"}, [[4, 3], [7, 6]]),
  ("many-homes", "Many Homes", "Birds that can live in more than one habitat", {"t": "homes"}, [[4, 4], [6, 7]]),
  ("mixed-row", "Mixed Row", "Different power colours in your best row (no power counts as white)", {"t": "rowColours"}, "2"),
  ("mixed-column", "Mixed Columns", "Columns with 3 different power colours (no power counts as white)", {"t": "colColours"}, "3")],
 "x2": [("nest-sets", "Nest Collector", "Sets of the 4 nest types (a star nest is any one type)", {"t": "nestSets"}, [[1, 3], [2, 8]]),
  ("nest-pairs", "Matching Nests", "Points for columns with matching nests: a pair 1, all three 3", {"t": "nestCols"}, "1"),
  ("forest-run", "Forest Line-up", "Birds in a line in your forest, wings growing or shrinking", {"t": "wingRun", "h": 0}, [[3, 3], [4, 5], [5, 8]]),
  ("prairie-run", "Prairie Line-up", "Birds in a line in your grassland, wings growing or shrinking", {"t": "wingRun", "h": 1}, [[3, 3], [4, 5], [5, 8]]),
  ("marsh-run", "Marsh Line-up", "Birds in a line in your wetland, wings growing or shrinking", {"t": "wingRun", "h": 2}, [[3, 3], [4, 5], [5, 8]])],
 "x3": [("full-nests", "Full House", "Birds with a full nest", {"t": "fullNests"}, [[5, 4], [7, 7]]),
  ("card-finders", "Card Finders", "Birds whose power draws or scores bonus cards", {"t": "bonusBirds"}, "3"),
  ("forest-nests", "Forest Nests", "Different nest types in your forest (each star nest is one more type)", {"t": "nestTypes", "h": 0}, [[2, 3], [4, 5], [5, 8]]),
  ("prairie-nests", "Prairie Nests", "Different nest types in your grassland (each star nest is one more type)", {"t": "nestTypes", "h": 1}, [[2, 3], [4, 5], [5, 8]]),
  ("marsh-nests", "Marsh Nests", "Different nest types in your wetland (each star nest is one more type)", {"t": "nestTypes", "h": 2}, [[2, 3], [4, 5], [5, 8]]),
  ("forest-steps", "Forest Steps", "Birds in a line in your forest, points growing or shrinking", {"t": "pointRun", "h": 0}, [[3, 3], [4, 5], [5, 8]]),
  ("prairie-steps", "Prairie Steps", "Birds in a line in your grassland, points growing or shrinking", {"t": "pointRun", "h": 1}, [[3, 3], [4, 5], [5, 8]]),
  ("marsh-steps", "Marsh Steps", "Birds in a line in your wetland, points growing or shrinking", {"t": "pointRun", "h": 2}, [[3, 3], [4, 5], [5, 8]]),
  ("pellets", "Full Larder", "Fish and rodents stored on your birds", {"t": "storedKinds", "f": ["fish", "rodent"]}, [[2, 3], [4, 6]]),
  ("small-nests", "Small Families", "Birds with room for 2 eggs or fewer", {"t": "small", "le": 2}, [[5, 3], [8, 7]]),
  ("winter-store", "Winter Store", "Food left in your supply at the end", {"t": "foodLeft"}, [[4, 4], [7, 7]])],
 "x6": [("%s-lover" % g, "%s Friend" % w, "How high your %s token stands" % g, {"t": "trkOne", "g": g}, [[3, 3], [6, 4], [10, 6]]) for g, w in (("bee", "Bee"), ("mango", "Mango"), ("emerald", "Emerald"), ("topaz", "Topaz"), ("brilliant", "Brilliant"))] +
  [("side-by-side", "Side by Side", "Your five track tokens close together: at most 2 points between the highest and the lowest 6 points, 3 between them 3 points", {"t": "trkSpread"}, [[1, 3], [2, 6]]),
  ("wing-beats", "Wing Beats", "Steps with a hummingbird that your track tokens have reached", {"t": "trkSeen"}, "1"),
  ("garden-pride", "Garden Pride", "Track tokens that stand at 4 points or more", {"t": "trkHigh"}, "2")],
}
# goals two and two: the sides of one tile (which goal lies on which back is ours)
GOALS = {
 "x1": [[("supply", "Food in your supply", {"t": "supply"}), ("inhand", "Birds in your hand", {"t": "inhand"})],
  [("over-4", "Birds worth more than 4", {"t": "worth", "gt": 4}), ("no-egg", "Birds without an egg", {"t": "noEgg"})],
  [("one-row", "Birds in your fullest row", {"t": "oneRow"}), ("columns", "Full columns", {"t": "columns"})],
  [("browns", "Birds with a brown power", {"t": "colour", "c": ["brown"]}), ("whites", "Birds with a white or no power", {"t": "colour", "c": ["white", None]})],
  [("tucked", "Birds with tucked cards", {"t": "tucked"}), ("food-cost", "Food on your birds' cards", {"t": "foodCost"})]],
 "x2": [[("grubs", "Grubs your birds eat", {"t": "eaten", "f": ["grub"]}), ("small-worth", "Birds worth 3 or less", {"t": "worth", "le": 3})],
  [("berry-seed", "Berries and seeds your birds eat", {"t": "eaten", "f": ["berry", "seed"]}), ("no-goal", "No goal: keep your cube", {"t": "none"})],
  [("rodent-fish", "Rodents and fish your birds eat", {"t": "eaten", "f": ["rodent", "fish"]}), ("cubes-play", "Cubes on Play a bird", {"t": "cubesPlay"})],
  [("beak-left", "Birds that look left", {"t": "beak", "d": "L"}), ("beak-right", "Birds that look right", {"t": "beak", "d": "R"})]],
 "x6": [[("odd-points", "Birds worth 1, 3, 5, 7 or 9", {"t": "worth", "par": 1}), ("even-points", "Birds worth 0, 2, 4, 6 or 8", {"t": "worth", "par": 0})],
  [("t-bee", "Steps of your bee token", {"t": "trk", "g": "bee"}), ("t-mango", "Steps of your mango token", {"t": "trk", "g": "mango"})],
  [("t-emerald", "Steps of your emerald token", {"t": "trk", "g": "emerald"}), ("t-topaz", "Steps of your topaz token", {"t": "trk", "g": "topaz"})],
  [("t-brilliant", "Steps of your brilliant token", {"t": "trk", "g": "brilliant"}), ("t-points", "Points on your track", {"t": "trkPts"})],
  [("nest-room", "Room for eggs", {"t": "eggLimit"}), ("all-values", "Different points on your birds", {"t": "diffPts"})]],
}
# the six goal tiles of the pair map (which goal lies on which back is ours)
PAIR = [[("m-forest", "Tokens in the forest", "F"), ("m-row", "Tokens in one row of the map", "row")], [("m-prairie", "Tokens in the grassland", "G"), ("m-rows", "Rows with your token", "rows")],
  [("m-marsh", "Tokens in the wetland", "W"), ("m-pairs", "Tokens on pairs", "pairs")], [("m-edge", "Tokens on the edge", "edge"), ("m-inner", "Tokens off the edge", "inner")],
  [("m-nest", "Tokens on nests", "nest"), ("m-total", "Tokens on the map", "total")], [("m-food", "Tokens on food", "food"), ("m-few", "Fewest on bonus spaces", "fewBonus")]]
NAMES = {"x1": "Old World birds", "x2": "Southern Isles", "x3": "Eastern birds", "x5": "Regional birds", "x6": "Hummingbird Garden"}
ids = {b["id"] for b in json.loads((D / "src" / "data.js").read_text().split("var PP_DATA = ")[1].split(";\nif")[0])["birds"]}
out = {}
for box in NAMES:
    bs = birds(box); dup = ids & {b["id"] for b in bs}; assert not dup, dup; ids |= {b["id"] for b in bs}
    out[box] = {"n": NAMES[box], "birds": bs, "bonus": [dict(id=a, n=b, txt=c, test=d, sc=e, box=box) for a, b, c, d, e in BONUS.get(box, [])],
                "goals": [dict(id=a, n=b, test=c, box=box) for t in GOALS.get(box, []) for a, b, c in t], "tiles": [[g[0] for g in t] for t in GOALS.get(box, [])]}
mi = minis("x6"); assert len(mi) == 40 and not ids & {b["id"] for b in mi}; out["x6"]["minis"] = mi
out["x3"]["pair"] = {"goals": [dict(id=a, n=b, test={"t": "m", "k": k}, box="x3") for t in PAIR for a, b, k in t], "tiles": [[g[0] for g in t] for t in PAIR]}
(D / "src" / "data-x.js").write_text("// GENERATED by gen-data-x.py (do not edit by hand): birds, bonus cards and goals of the add-on boxes.\nvar PP_DATAX = " + json.dumps(out, separators=(",", ":")) + ";\nif (typeof module !== 'undefined') module.exports = PP_DATAX;\n")
print({k: (len(v["birds"]), len(v["bonus"]), len(v["goals"])) for k, v in out.items()})
