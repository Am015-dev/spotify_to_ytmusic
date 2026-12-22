# Solo mode: how it is wired

Rules: `SOLO-RULES.md` (S1.1 ... S8.2). Data: `game/src/solo-data.js` (`TB.SOLO`). Read both first. All paths below are in games-src/thornbound/.
Shared design (every step keeps to it):
- Load order: data.js, solo-data.js, engine.js, solo.js, ai.js. solo.js holds the Bramble's procedures and gets engine internals from `TB.internal` (add what is missing there); it exports its hooks as `TB.solo={...}`. engine.js only gets short hooks `if(isSim(seat))...` that call `TB.solo`. No wrapping or overriding of functions.
- With no Bramble (`G.sim` is null) every game is move for move the same as before: same rng calls, same log, same agenda.
- `G.sim` is JSON-safe: `{s,mode:'duel'|'rival'|'coop',g:{'7':'a',...},x4,cache,sab,bite,preset,will:[idx],root:[idx],cw:-1,cr:-1,deck:[thorn n],main:0,side:[n],briar:[0,0,0],seeds:[v],used:[v],mark:v,co:{relics:0,secrets:0,oaths:0},gates:[loc],site:n}`. cw/cr = open Will/Root card (index in TB.SOLO.WILL/ROOT) or -1. briar[r] = the thorn number lying face-down there, or 0.
- The seat: `G.pl[s]` with fac 'bramble', hand always [], hs 8, tac [], hq [], supp {b:3,l:7,...} (10 in all), site = its face-down advanced card ids, ks as usual. Card ids s*100+k (k 0..19, TB.SOLO.CARDS); a bid seed is the pseudo id s*100+50+value. cdef(id) returns the SOLO card, or for a seed `{id:'seed',nm:'Bid seed '+v,kind:'seed',s:v (with graft 30),ar:'',tr:[],cm:[],v:0,l:0,lc:0,fx:[],txt:''}`.
- toHand/toDisc/toLost/toBurn/toDeckTop/toDeckBottom with a seed id: the seed goes to G.sim.used. toHand of a Bramble card: top of its deck.
- `holds(s,n)` is false for the Bramble (its Kingdom Cards are blank). kcLeave does nothing for it.
- The Bramble is never asked: askPick/askSel/askYN for its seat resolve at once through TB.solo.pick/sel (default: first option; sel: min items). Menus for its seat run TB.solo.menu(step). It is left out of simultaneous questions.
- If two or more of its texts wait in the same step, a player picks which goes first (S1.7, S8.1): question kind 'solOrder'.
- Every gain is booked with gainInf/gainLore reasons; every step writes a short plain log line (max 12 words).
- D.FNAME/FSHORT/FCOLOR/FBLURB/TACTICS/FAVOUR get a 'bramble' entry in solo-data's loader or data.js; D.FACTIONS stays the four player factions.

# Thornbound solo engine
## 1 The Bramble plays a whole standard game
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/src/solo-data.js, games-src/thornbound/game/build.py, games-src/thornbound/game/src/body.html, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
do: Build rules S1 to S6 of SOLO-RULES.md (not S6.7, not S7, not S8) with the shared design at the top of this file. The 24 Thorns are revealed, placed as Briars and cleaned up, but their texts are step 2; only Thorn 22 and the Favour's extra Thorn work already.
 - newGame({players:[one player],sim:{...}}): when there is one player, or opts.sim is given, add the Bramble as the last seat with G.sim. The old stand-in (a computer seat named Sim with a player faction) goes away. order: the Bramble first, then the players shuffled as before.
 - bidPlace: after the players' question the Bramble puts its top seed as P.bid. bidNext for it: Will card, steal or take, slot, suit bonus. Heralds: its turn sets herald=2*r+(arrow R?1:0). placeCards: it puts its three cards after the players answered. menus spring: Root card, Briars, Supporters. clashOrder: Root order when it is last.
 - winning: its own Location by the arrow, heraldRw with the relics tokens, then its own Location Reward (Toll Bridge still pays its owner). cvotes for it = G.sim.co. Autumn order S5. Winter S6. endGame: no Site bonus for it.
 - Abilities of players that hit it: Bell Tower and Purge the Benches clear its tokens of that Council, Steward's Seal lists each token, Work Stoppage and hand effects take its deck top (S1.8), Spyglass, False Orders, Lure Song, Reed Ambush, True Ledger, Mask Maker (its Favour: one more Thorn) work on it.
 - Wishing Well for the Bramble asks the player twice: 'the top of my Deck' or a hand card (question kind 'solWell').
 - invariants, stripView, poison: 20 cards and 10 Supporters for its seat. A player may see: tier of its face-down and deck cards (view field sim.tiers by position: down cards per region, next deck cards none), the back of the next Will and Root card (sim.nextWill suit+region, sim.nextRoot region), open cards, tokens, number of seeds. Not visible: deck order, seeds left in order, mark, site cards, briar deck, thorn under a Briar.
 - solo-test.js in the style of rules-test.js (own test() helper, exit code 1 on a failure): at least one test for every rule S1.1 to S6.6, named with its number, and 40 whole computer games (computer player against the Bramble, TB.invariants empty after every move, seeds 1-40, under 60 seconds).
 - build.py SRC and body.html load solo-data.js after data.js and solo.js after engine.js.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js` and `node games-src/thornbound/logic-test.js` and `node games-src/thornbound/game/hidden-test.js 12`
dont: touch ui files, journey files, rules-book files; change any rule of the game without the Bramble

## 2 The 24 Thorns
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 1
do: Every Thorn text in TB.SOLO.THORNS works while it is the Main or a Side Thorn, in Regions with a Briar, in every Clash there. Several stack. Details:
 - 1,2,24 in eff() for Bramble cards in a Briar Region (24: a flag so the card also counts as a Follower for nightMarks and all Follower checks). 16 in eff() for players' printed inv and res. 5,10 in clashStrength (once per Clash). 7,19 in the menu generators of players (command's card lies in that Region).
 - 3 before 14 before any Rally of its cards; cards with a token from 3 are not rallied this Round. 14 once in all. 15 and 11: each player chooses per Briar Region (question kinds 'sol15','sol11'); moving to the Lost Pile is not Elimination, inv and res do not help.
 - 4,8,13,17,24 after a decided Clash and before any reward; 13: when a player won, every player burns or loses Lore. 18 only for the first Clash of the Region (R.n===1): treat as a tie of all parts.
 - 6 adds the top deck card like Ambush (turned up after the Day actions). 9: question kind 'sol9'. 12 doubles all three parts of its Herald Reward. 21: that Location can still be chosen for the Herald Reward, the option says 'no reward here'; it also blocks the secrets Council claim there.
 - 20 moves to the Lost Pile (not Elimination). 22 on reveal at any time. 23 after the Night step, no steal without a player card in the Clash.
 - the Hollow Log acts before its other Day texts, a new Briar works at once in this Clash.
 - solo-test.js: one test for each Thorn, named T1..T24, plus one with three Thorns at once, and 40 whole games with random Thorns.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files

## 3 Grafts, ready-made opponents, trophies, set-up variants, more players
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 2
do: Rules S6.7, S7 and S8.
 - newGame opts.sim: `{preset:id}` or `{grafts:['1a',...],thorns:[n,...],adv:[k,...],x4:n,sab:n}` or `{random:n}` (n random grafts, one side each), plus mode. G.sim.bite = grafts + S7.4 (for a preset its printed bite), graft 4 adds x4 (a: minus x4 and the player starts with x4 Influence; b: plus x4 and it starts with 2*x4), 16a: Spring action, used Tactic ready again, cache+=2 and bite-=2; 16b: sab random Tactics start used, bite+=2*sab.
 - every graft side works as its text in TB.SOLO.GRAFTS says; 11 on each reshuffle of its deck; 17-19, 22 in eff/clashStrength; 28 once for each Night step or effect with an Elimination (28a question kind 'sol28', 28b by the suit of the top wish: relics 1 Influence, secrets 1 Lore, oaths both); 23b and Thorn 12 multiply; 12 gates: 3 random different Locations.
 - G.over.solo={win,bite,lead,trophy,metal,score,word,aim}: aim = the extra aim of the preset reached or not. TB.solo.preview(opts) returns the bite for a set-up screen.
 - advanced:true with the Bramble (S6.7). mode 'rival' and 'coop' with 2 or 3 players: S8; coop: G.over.coop={won}, winner is a player only if all beat it.
 - solo-test.js: one test for each of the 60 sides (G1a..G30b), each preset plays 5 whole games, 20 games of 2 and 3 players in both modes, advanced set-up.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js` and `node games-src/thornbound/logic-test.js`
dont: touch ui files
