# The stage: what the game calls
Load in this order: vendor/three.min.js, clay, figures, fig-shore, fig-kitchen, fig-attic, fig-orchestra, fig-toybox, fig-weather, fig-garden, fig-driftwood, set, still, sound, knocks, stage, adapter, film (.js). The page needs #film, #say in #line, #over, #cut as in index.html.

    LOOK.start({ score: [1, 1], events: list, onEvent: function (i, e) {}, onEnd: function () {} })
    RC.stage.play(list, figs)   a new match, figs = all figures of both decks: RC.adapter.crew(ids of the cards)
    RC.stage.add(list)       more of it, after the player answered a question
    RC.stage.speed(1 or 2)  RC.stage.pause()  RC.stage.resume()
    RC.stage.skip()         to the end, calls onEnd      RC.stage.jump(i)   the picture at the end of event i, then plays on (not while paused)
    RC.stage.state()        { t, end, event, events, playing, ready, start[], still[] }   ready: false while figures are still being made
    RC.sound.set(true or false)   kept in localStorage 'rc_snd', like the other games' keys
    LOOK.close()            releases everything
`play` shows the empty lake, makes the figures one a page frame (about .7 s for two decks here) and then starts; figures of the match before are thrown away. Leave figs out and only the figures in the list are made; one that comes with a later `add` is made before it goes on.
onEvent tells the newest event only: events that take no time, or fall into one picture, are not told one by one.
Pictures are drawn only while a list plays; waiting for the player costs nothing.

## Events
side -1 = mine (left, front), 1 = the rival's (right, back). id = one card, any key; fig = which clay figure (a key of RCF.F, an unknown one throws); n = strength on the badge; text = one line, at most 45 letters, always optional.
| e | fields | what is seen |
|---|---|---|
| enter | id, side, fig, n, how: 'raft' or 'attack' | hops in; onto the raft or beside it. The two newest attackers stand large; from the third on the older ones stand small in a row at the front edge, each with its number |
| add | id, n (new strength) | the badge pops |
| sum | side, got, need, ok | the big number: slate, or gold when enough |
| knock | kind (default: the last attacker's figure) | its own knock with its own line, 86 figures; helpers under the holder fall too |
| bench | id, side, fig, place (same place = counter) | swims to its place; a card not on stage comes from the gate |
| raft | id, side, n | the attacker takes the raft, its helpers sit behind it |
| effect | id, text | one line, the figure stretches |
| leave | id, side | goes off (home, back into the cards), or sinks if it is in the water |
| won | side, text | the winners jump, the scoreboard counts |
`there: 1` on enter and bench: already in place, no time used. An unknown event throws.

## From the engine
`RC.stage.play(RC.adapter.fromEngine(M.ev, { me: 0, round: G.round, id: c => G.k[c], card: id => RCEngine.K[id] }))`. After an answer: translate the whole M.ev again and `add(list.slice(oldLength))`; what was told before never changes (tested).
All events of M.ev are known: start play turn sum knock bench raft fans bonus next gift peek nobench end home lift skip pass pushed gone. `node stage-test.js` plays 200 matches with all cards, checks that every knock is played, and compares both benches, the holder and its number.
Figures: every card of content/cards.json has its own (`RC.adapter.figure(id)`); cards with one name share one. Driftwood's fourteen share three knocks. Pass `fig: id => ...` to change it.
