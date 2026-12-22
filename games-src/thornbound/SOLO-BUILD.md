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
## 1 The seat and the set-up
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
do: Only S1 and the seat; no Bramble turns yet.
 - solo-test.js: copy the small test helper and scene helpers from the top of rules-test.js (lines 1-60), load data.js, solo-data.js, engine.js, solo.js, ai.js.
 - engine.js newGame (139-168): one player, or opts.sim: the Bramble is the last seat {seat,name:TB.SOLO.SHORT,ai:'bramble',fac:'bramble',...} and G.sim is filled by TB.solo.setup(o) for S1.1-S1.5; the old stand-in line for one player goes. Its order place is first, the players follow shuffled (S1.6). For all other games G.sim=null and no extra rng call.
 - engine.js: const isSim=s=>!!G.sim&&G.sim.s===s. cdef (25), cname (26), holds (34), kcLeave (278), toHand/toDisc/toLost/toBurn/toDeckTop/toDeckBottom (82-87, seeds), drawUp and drawN (nothing for it), menus (333), askPick/askSel/askYN (109-121) as in the shared design. ai.js cd() (19) must know its cards.
 - invariants (800-822): 20 cards k 0..19 minus those that left the game (put them in G.burned), 10 Supporters, no hand-size check; seeds: 8 in seeds+used+mark+bid+occupying.
 - stripView (765) and poison (780): what S/shared design says a player may see: G.sim.tiers={down:[[tier..] per region],next:[tiers of the next 3 deck cards]}, G.sim.nextWill={r,suit}, G.sim.nextRoot=region; will, root, deck, seeds, mark and site become counts or zeros.
 - solo.js: skeleton with TB.solo={setup,pick,sel,menu}; data for 'bramble' in D.FNAME, FSHORT, FCOLOR, FBLURB, TACTICS ([]), FAVOUR, BASICNAMES.
 - tests S1.1 to S1.9.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files, journey files, rules-book files; change anything in a game without the Bramble; read whole files (use the line numbers); run other tests

## 2 Spring: bid, Kingdom Cards
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 1
do: S3.1 to S3.7 in solo.js with hooks in engine.js: bidPlace (226) P.bid=seed after the players' question is built, bidStrOf (229) works through cdef, bidNext (245): for it call TB.solo.bid(). Will card open as G.sim.cw. Stealing uses the same steps as PICKH.bidRes steal (occupier to its owner's hand, kcLeave, Knife Guild payment) and Ward Towers +5 on the occupier. Bonuses S3.6; lore through TB.solo.lore(n) which buys Site cards at 3 (S5.5). A player who steals from it (canSteal 240) needs more than the seed; then the seed is used.
 - tests S3.1 to S3.7, each with a built scene (set G.sim.will, seeds and road by hand).
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files, journey files, rules-book files; change anything in a game without the Bramble; read whole files (use the line numbers); run other tests

## 3 Spring: Herald, cards, Root card, Briars, Supporters
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 2
do: S2.1, S3.8 to S3.12, S4.1. Hooks: startYear (214) reveals Thorns, heralds (308), placeCards (322) its three cards after the players' questions are answered, its spring turn in menus (333), clashOrder (339). Thorn 22 reveals one more. No other Thorn text yet.
 - tests S2.1, S3.8 to S3.12, S4.1.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files, journey files, rules-book files; change anything in a game without the Bramble; read whole files (use the line numbers); run other tests

## 4 Summer: Clash, ties, its rewards
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 3
do: S4.2 to S4.6. Its card texts: Leaf Rustle (fx brRustle), Hollow Log (brLog), Nettle Child (agentDrawback exists). Hooks: menus day (333), added cards go through c.added like Ambush, tieAsk (409) it always plays its deck top, preRewards/location (416-430) for it: Location by the arrow, heraldRw (456) with the relics tokens (S4.4), its own Location Rewards S4.5 in solo.js; Toll Bridge (434) still pays its owner. Question kind solWell: two picks, k 'deck' or 'c'+id.
 - tests S4.2 to S4.6, one for each of the six Locations.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files, journey files, rules-book files; change anything in a game without the Bramble; read whole files (use the line numbers); run other tests

## 5 Autumn, Winter, end, whole games
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 4
do: S5 and S6.1 to S6.6. cvotes (133) for it = G.sim.co[c]. Root Ram (brRam). Autumn order: texts, Govern, secrets, oaths, Journey. cleanup (747): 3 Supporters home. endGame (758): no Site bonus for it. ai.js: the computer players must not crash on its seat (hand empty, no faction site).
 - tests S5.1 to S6.6 and 40 whole games, computer player (level normal, all four factions in turn) against the Bramble, seeds 1-40, TB.invariants empty after every move, under 60 seconds. Print its win rate.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files, journey files, rules-book files; change anything in a game without the Bramble; read whole files (use the line numbers); run other tests

## 6 What players do to it
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 5
do: S1.8, S5.6 and the shared design for every card and Tactic of players that names a rival: Bell Tower (toCouncilFrom 450) and Purge the Benches (nob_t4, 700) clear its tokens; Steward's Seal (kc 24, 730) offers each token; Work Stoppage and Tavern Gossip hit its deck top; Melee Trial it plays its deck top; True Ledger returns its cards to its deck top; Lure Song and Rising Waters, Spyglass, False Orders, Reed Ambush, Mask Maker (its Favour: one more Thorn), Royal Audit.
 - one test for each of these.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js`
dont: touch ui files, journey files, rules-book files; change anything in a game without the Bramble; read whole files (use the line numbers); run other tests

## 7 The 24 Thorns
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 6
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

## 8 Grafts, ready-made opponents, trophies, set-up variants, more players
files: games-src/thornbound/game/src/engine.js, games-src/thornbound/game/src/solo.js, games-src/thornbound/game/solo-test.js
difficulty: hard
kind: change
needs: 7
do: Rules S6.7, S7 and S8.
 - newGame opts.sim: `{preset:id}` or `{grafts:['1a',...],thorns:[n,...],adv:[k,...],x4:n,sab:n}` or `{random:n}` (n random grafts, one side each), plus mode. G.sim.bite = grafts + S7.4 (for a preset its printed bite), graft 4 adds x4 (a: minus x4 and the player starts with x4 Influence; b: plus x4 and it starts with 2*x4), 16a: Spring action, used Tactic ready again, cache+=2 and bite-=2; 16b: sab random Tactics start used, bite+=2*sab.
 - every graft side works as its text in TB.SOLO.GRAFTS says; 11 on each reshuffle of its deck; 17-19, 22 in eff/clashStrength; 28 once for each Night step or effect with an Elimination (28a question kind 'sol28', 28b by the suit of the top wish: relics 1 Influence, secrets 1 Lore, oaths both); 23b and Thorn 12 multiply; 12 gates: 3 random different Locations.
 - G.over.solo={win,bite,lead,trophy,metal,score,word,aim}: aim = the extra aim of the preset reached or not. TB.solo.preview(opts) returns the bite for a set-up screen.
 - advanced:true with the Bramble (S6.7). mode 'rival' and 'coop' with 2 or 3 players: S8; coop: G.over.coop={won}, winner is a player only if all beat it.
 - solo-test.js: one test for each of the 60 sides (G1a..G30b), each preset plays 5 whole games, 20 games of 2 and 3 players in both modes, advanced set-up.
done-when: `node games-src/thornbound/game/solo-test.js` and `node games-src/thornbound/game/rules-test.js` and `node games-src/thornbound/logic-test.js`
dont: touch ui files
