# The stage: what the game calls
Load in this order: vendor/three.min.js, clay, figures, set, still, sound, knocks, stage, adapter, film (.js). The page needs #film, #say in #line, #over, #cut as in index.html.

    LOOK.start({ score: [1, 1], events: list, onEvent: function (i, e) {}, onEnd: function () {} })
    RC.stage.play(list)     a new match            RC.stage.add(list)       more of it, after the player answered a question
    RC.stage.speed(1 or 2)  RC.stage.pause()  RC.stage.resume()
    RC.stage.skip()         to the end, calls onEnd      RC.stage.jump(i)   the picture at the end of event i, then plays on (not while paused)
    RC.stage.state()        { t, end, event, events, playing, start[], still[] }
    RC.sound.set(true or false)   kept in localStorage 'rc_snd', like the other games' keys
    LOOK.close()            releases everything
Pictures are drawn only while a list plays; waiting for the player costs nothing.

## Events
side -1 = mine (left, front), 1 = the rival's (right, back). id = one card, any key; fig = which clay figure; n = strength on the badge; text = one line, at most 45 letters, always optional.
| e | fields | what is seen |
|---|---|---|
| enter | id, side, fig, n, how: 'raft' or 'attack' | hops in; onto the raft or beside it |
| add | id, n (new strength) | the badge pops |
| sum | side, got, need, ok | the big number: slate, or gold when enough |
| knock | kind (default: the last attacker's figure) | one of ten knocks; helpers under the holder fall too |
| bench | id, side, fig, place (same place = counter) | swims to its place; a card not on stage comes from the gate |
| raft | id, side, n | the attacker takes the raft, its helpers sit behind it |
| effect | id, text | one line, the figure stretches |
| leave | id, side | goes off (home, back into the cards), or sinks if it is in the water |
| won | side, text | the winners jump, the scoreboard counts |
`there: 1` on enter and bench: already in place, no time used. An unknown event throws.

## From the engine
`RC.stage.play(RC.adapter.fromEngine(M.ev, { me: 0, round: G.round, id: c => G.k[c], card: id => RCEngine.K[id] }))`. After an answer: translate the whole M.ev again and `add(list.slice(oldLength))`; what was told before never changes (tested).
All events of M.ev are known: start play turn sum knock bench raft fans bonus next gift peek nobench end home lift skip pass pushed gone. `node stage-test.js` plays 400 matches and compares both benches, the holder and its number.
Figures: kitchen, attic, shore, weather and garden use the two figures of their team (strong or weak); orchestra, toy box and driftwood borrow until theirs are modelled. Pass `fig: id => ...` to change it.
