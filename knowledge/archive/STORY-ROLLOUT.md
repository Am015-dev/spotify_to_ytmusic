# Story rollout (M4): every other game, one at a time, after the owner approves the Gloamwar pilot

Built from STORY-AUDIT.md. Same recipe for every game (STORY-BIBLE-STANDARD.md):
1. **Opus** writes `<game>/STORY-BIBLE.md` + the story data (premise, cast, reversal, briefs, outros, choices, echoes) and passes
   `node scripts/story-lint.js <game>`. The story never changes rules: each existing scenario twist gets a cause.
2. **Haiku** wires it: reuses Gloamwar's `src/story.js` pattern (beat cards, briefing, Journal, opening) with the game's art slots,
   adds the 4 story scenarios, and lists the slots in ASSET-SLOTS.md. Shared parts move into the shell only after a second game proves them.
3. Gate (same as Gloamwar): story-lint OK, the game's tests, chapters/scenarios green, phone + PC contact sheets looked at,
   blind tester through the beats, monkey 3 seeds 0 errors.

Effort: **S** = rewrite text on top of a working campaign (2-3 h), **M** = new premise and cast over existing chapters (3-4 h),
**L** = no story or campaign at all, write from zero and wire a campaign (5-6 h). Fix the clashing names in NAMES-REGISTRY.md as you go.

## Order (worst story and biggest audience first; skip anything the owner pauses)
| # | Game | Audit | Effort | Writer / wirer | 3-line pitch (original, concrete) |
|---|---|---|---|---|---|
| 1 | via-tessera | 0 | L | Opus / Haiku | A mosaic-layer's daughter must finish the bathhouse floor her father left half done before the magistrate's opening feast.<br>The rival guild is laying the same floor at night and taking the credit by day.<br>Twist: her father isn't dead, he's working for the rival, because they pay in medicine for her mother. |
| 2 | meadowfold | 2 | L | Opus / Haiku | A retired ferryman turns a flooded water meadow into a nature reserve to stop the mill owner draining it for sheep.<br>Each season a new animal comes back and someone from the village takes a side.<br>Twist: the mill owner's grandmother was the one who kept the meadow wild; her notebook proves it. |
| 3 | ochre-horizon | 9 | L | Opus / Haiku | Three families of a melting-ice cooperative race a mining firm to green a thawed valley before the firm's lease starts.<br>Every tile is a season of work; the firm's surveyor is the cooperative founder's son.<br>Twist: the lease is forged, and the son forged it to save the valley from a worse buyer. |
| 4 | nebula-aces | 19 | M | Opus / Haiku | A salvage pilot flies escort for a convoy of grain barges because her sister is on the last one.<br>The raiders are the colony's old navy, unpaid for six years.<br>Twist: the admiral she's escorting for owes the raiders that pay, and ordered the convoy as bait. |
| 5 | vinegrave | 19 | M | Opus / Haiku | A botanist with a museum deadline and a guide who lost his brother in the ruins map an overgrown temple island.<br>A rival scholar keeps arriving one ruin earlier.<br>Twist: the rival is following the brother's notes, and the brother is alive and living in the temple. |
| 6 | redline-rally | 20 | M | Opus / Haiku | A mechanic gets one season in the team's spare car after the star driver walks out mid-contract.<br>The star comes back driving for the rival team, and wants her seat back.<br>Twist: the team sold the star's car to fund hers; the final race decides who keeps a job. |
| 7 | emberclimb | 22 | M | Opus / Haiku | Four climbers who don't trust each other take a tower job: carry an ember up before the gatekeeper seals the top.<br>Each one wants the reward for a different reason (debt, a cure, a bet, a grave).<br>Twist: the gatekeeper is sealing the tower to stop the ember, which burns the town below when it's lit. |
| 8 | sands-of-qamar | 22 | M (+ Journey mode) | Opus / Haiku | A well-digger's son goes to the market city to win a water licence for his village.<br>The licence auction is rigged by two brothers who own every cistern.<br>Twist: the brothers dug his village's well; it failed because they bribed the surveyor. Journey stages get one-line beats per region. |
| 9 | sunglaze | 25 | S | Opus / Haiku | A tile-glazer bids to glaze the summer palace against the kiln that has had the contract for forty years.<br>Each commission is a room; the old kiln's owner sabotages the clay.<br>Twist: the owner is going blind and needs an heir, not a rival. Rename Tamsin (clash). |
| 10 | hollowbough | 26 | S | Opus / Haiku | Settlers under a giant oak must get through the winter that the title promises.<br>Make the winter arrive at the midpoint and change the rules; Thistle wants the valley shut because her people starved last time strangers came. |
| 11 | rampart-and-vine | 26 | S | Opus / Haiku | A wine-grower's widow claims an empty valley before the Baron's old deeds do.<br>Seed the Baron from chapter 1; the reversal is that the deeds are real and her husband sold them. |
| 12 | tidewake | 26 | S | Opus / Haiku | A lighthouse keeper races a toll-taker across a strait to keep her light from being sold.<br>Give the toll-taker a reason (the strait drowned his crew when the light was out). Rename Ysolde (clash). |
| 13 | twin-thrones | 26 | S | Opus / Haiku | Two heirs split a kingdom; seed the "old king alive" twist in chapters 3 and 6 so the finale lands. Vary rival voices. |
| 14 | stitchwise | 27 | S | Opus / Haiku | A quilter enters ten fairs to win back her mother's prize quilt, sold to pay a debt; Wren and Marden's grudge becomes the spine. |
| 15 | thornbound | 27 | S | Opus / Haiku | Make the dead king and the Reedfolk concrete: a marsh heir who wants the crown to stop the draining of her marsh. Rename Quill. |
| 16 | wildmark | 28 | S | Opus / Haiku | Show the frost and the fire on screen: the Ash Warden burned the slopes after the frost killed his herd; Bram (rename) fences for timber. |
| 17 | cauldron-fair | 29 | S | Opus / Haiku | Give the player a reason for the Golden Ladle: Granny Hask's recipe book, staked and lost by her son at last year's fair. |
| 18 | lantern-dive | 29 | S | Opus / Haiku | Name the carvers and pay off the sunken road; give each diver a want. Drop the "lantern" motif (six games use it). |
| 19 | perch-and-plume | 29 | S | Opus / Haiku | A naturalist must fill the notebook before the moor is sold; Lord Quill (rename) is the buyer and the birds are the evidence. |
| 20 | vale-of-banners | 30 | S | Opus / Haiku | Haskel should escalate between his two appearances; Odo stops advising and starts competing in act 3. |
| 21 | doorkick-dungeon | 31 | S | Opus / Haiku | Explain the Delve (who runs it, why yearly) and show Wrenna's plan in chapter 5 so the finale is a reveal. |
| 22 | onyx-atelier | 32 | S | Opus / Haiku | Give the apprentice a reason for the throne (the guild seized her master's workshop) and make the Guild Master a person. |
| 23 | deep-signal | 32 | S | Opus / Haiku | Split the single logbook voice into four crew voices; cut filler entries. |
| 24 | final-approach | 34 | S | Opus / Haiku | Explain Kade and the "list of eight" by act 2; chapters 1-9 stop being rule lessons. |
| 25 | wickdeep | 34 | S | Opus / Haiku | Cut the generic "dark eats light" ending and the side-quest drift; keep the bell choice. Rename Hobb (clash with Gloamwar). |
| 26 | crown-city-smash | 36 | S | Opus / Haiku | State Cortexa's motive; make each rule twist a monster's doing, not an announcement. |
| 27 | kaiten-kitchen | 36 | S | Opus / Haiku | Give Mina a want (the shop's lease) and something at stake for Suzu. Rename Odile (clash). |
| 28 | shipwreck-isle | 37 | S | Opus / Haiku | Explain the curse; give the human cast lines and wants; the opponents speak as people, not mood-nouns. |
| 29 | short-fuse | 41 | S | Opus / Haiku | Give the Clockmaker a motive and the finale a reversal. Rename Quill. |
| 30 | wildhaven, eternal-decks | not audited (added after M1) | audit first (S) | Opus | Run the M1 audit on each, then slot them into this table. |

Not in this plan: mainhattan-nightrun (the orchestrator owns it), mainhattan-overdrive (do not edit), gloamwar (the pilot).

## Cost guard
One game per worker, one worker at a time, ~4 h each with milestones (bible, then text, then wiring). The text is the expensive part
(Opus); wiring JSON to the story layer is Haiku. If a game's story-lint fails twice on the same rule, fix the rule or the lint, not by hand.
