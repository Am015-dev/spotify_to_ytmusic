# GXDEV_ACT hooks, group B
- final-approach: done (list, legal, move, newGame; move goes through commit; seat = first pending seat or {seat})
- hollowbough: done (list, legal, move, newGame; move goes through act; seat = HB.actor)
- kaiten-kitchen: done (list, legal, move, newGame; picks are simultaneous, seat = viewer or {seat}; move goes through commit)
- lantern-dive: done (list, legal, move, newGame; seat = first LD.pending seat or {seat}; move goes through commit)

Each: build.py passes, node --check x.js passes, Playwright with ?dev=1: list and legal return, one move changes GXDEV_GAME().summary, unknown name throws, no ?dev=1 leaves GXDEV_ACT undefined.
