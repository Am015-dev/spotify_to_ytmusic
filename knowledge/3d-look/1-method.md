# 1. Method: how such a thing gets made
## What the four rounds changed (seen in the example's own pictures)
| Round | Picture | What was wrong | What changed |
|---|---|---|---|
| 1 first draft | colours, neon, smear: already beautiful | camera glued behind the taxi, police beside it like decoration, all move at once | - |
| 2 grey preview | taxi white, police black, houses grey; number, second and moment on top | - | written chase, camera goes round, under and over; worst jolt more than 50 times smaller |
| 3 weight | same seconds, but the taxi heels over and rocks; white lines for sparks | turned without effort | brakes, lean, spring; 149 -> 86 degrees a second; 30 -> 37.5 s |
| 4 final | same movement with rain, neon, sparks | - | only light and material came back |
**Lesson:** the look was good after round 1. Rounds 2 and 3 were movement only, in grey, and made it a film. We tend to polish the look and forget the movement.
## The grey preview, exactly
1280x720, 8 rays a pixel instead of 64, no smear, no lamps: one soft sky and one key light. Greys carry meaning: hero 0.92, its sign 1.0, rivals 0.055, houses 0.55, road 0.20, glass 0.05. Far things fade. Black bar on top: `FRAME 0453  18.88 S  SIDE LEFT - B SLAMS SIDE`. Sparks as plain white lines, to judge time and direction. Only a couple of minutes for the whole film.
**For us:** every game stage gets `?grey=1`: flat greys, hero piece white, rival black, event number, time, name of the moment. Notes then read "event 14: too fast".
## Gates and who decides
See `games-src/PLAYBOOK-FILM-LOOK.md` section 2. Short: idea -> ONE still (owner) -> grey movement (owner) -> weight -> hits -> full -> devices.
## Our four hand-ins for every look job (since 28 Dec)
1. **Still:** real table or flight, phone and laptop, beside today's picture and beside the owner's own art. Then stop.
2. **Grey film:** `film-grey.mp4`, 10 to 20 s of real play, number, second and name of the moment on it, plus one line per rival: what does it WANT here? Sent to the owner: "tell me numbers".
3. **Weight film:** the same seconds, his notes worked in, old beside new.
4. **Full film** and the running page on `games/test/`, with the speed read-out. Then devices, then live.
Rounds 2 and 3 are cheap (minutes, no materials) and may run while others build surfaces; they may not be left out.
## Notes that work
Say what you see and how it feels, with a comparison ("like a videogame"), one topic a round, name what is good. Never "increase damping to 0.5": that is the builder's job.
## Division of work
Movement, models, materials, light are separate files with thin borders. That lets several workers build at once and lets round 2 touch movement only.
