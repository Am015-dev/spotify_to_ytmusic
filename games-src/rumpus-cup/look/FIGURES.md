# The figures: who builds what (28 Dec)
Every card of content/cards.json that has its own name gets its own clay figure; two cards with one name share one figure. Read DESIGN.md first, all 25 rules hold.
- One file per set, `look/fig-<set>.js`, max 60 KB. It adds figures with the parts of figures.js (`RCF`: legs, arm, grin, body lumps); key = card id. figures.js itself belongs to the stage worker: need a new part? Put it into your own file.
- Team colours (body or largest piece; a figure may have other colours, the badge frame carries the team colour too): shore mint #2fc3a4, kitchen red #d8321f, orchestra chocolate #7a4527,
  toybox yellow #f7a90f, attic pale lilac #d9d0f2, weather slate near black #39404f, garden lime #b9d532 with earth brown, driftwood (the stand-in) cream #e8d6b0. Never the grass green or the lake blue.
- The trial's ten stay where they are cards: Pool Pig (id beginner), Cod in Wellies (regular), Sideways Crab (lookout), Grumpy Toaster (oven), Auntie Boo (attic). Pool Pig keeps its pink: everybody starts with it.
- One big idea and one own knock per figure, the joke comes from the thing itself and from what the card DOES (a souffle collapses, a shy doll hides). Under 8,000 triangles, bench version under 3,000.
- Names, people and characters that belong to somebody are forbidden.
- Prove it: `proof/figures/<set>.jpg`, all of the set in a row with name and strength, and the same row at 60 px height; under 300 KB. Known at 60 px or rebuilt.
- On the stage since 28 Dec: `RCF.shapes` presses every figure at two finenesses (raft and bench), no file needs its own bench version. A knock is { say (45 letters), hit, d, fly: [height, spin], me, him }; the forms me/it and a/b are read too. Tilted figures are lifted so they lie on the raft, flat ones are never wider than the raft.
