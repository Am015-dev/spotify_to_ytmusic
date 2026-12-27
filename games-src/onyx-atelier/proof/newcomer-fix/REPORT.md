# Onyx newcomer faults, 27 Dec (numbers as in ../newcomer/REPORT.md)
1 fixed: after the Favour the ring shows gems or a buy, never Refill. 2 fixed: gift line names the 2 jewels with crowns. 3 fixed: discount off, "You have no glass" (on only if a gold paying the glass would save something).
4 fixed: in 3D only the 8 tokens with a 3D picture hide their flat icon. 5 fixed: "Return N first"; small gem row shrinks to fit.
6 fixed: the market stays put on the wide table; opening another jewel in lesson 2 keeps the pick (asking about Buy/Keep no longer counts as a move).
7 fixed: one glass line in the first normal game; "Add a ringed gem" only when one is ringed; one colour is matched without asking; 4+ jewels fold into one pile (laptop).
8 fixed: two texts now say what content/x2.json says. NOTE: engine still refuses gold for Glass hook and works Double seal once a turn (rules unchanged).
Checks: test/newcomer.js (new), rules, glass rules, learn walk, 3D phone: ok. 136 scenarios pass, 8 fail the same on the published page; golden test fails on untouched code too.
Not run: hint.js (stopped, too slow). Not seen on screen: the one-colour auto match and the glass line. Live 3D file is rebuilt at the next deploy.
