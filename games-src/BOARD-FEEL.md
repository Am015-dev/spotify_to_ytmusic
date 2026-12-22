# BOARD-FEEL: what "looks and plays like the board game" means here (read before touching a game's main view)
> **PLAYBOOK-MISTAKES.md (22 Dec) wins where this file differs: sizes, text, pacing, tutorials, worker count, looking at pictures.**
Sources: gamedeveloper.com "Translating tabletop for digital", Asmodee digital UI guide (doc.asmodee.net/art-and-ui), workinman.com "Making digital board games feel real", boardgame.io (rules as pure move functions + bots).
Owner verdict 19 Dec: games read as spreadsheets / dice-selection screens. The four jobs of a digital board-game UI:
1. THE BOARD IS READABLE: the board/table is the main thing (>=55% of the viewport at 2048x1146 and phone), pieces sit ON the spaces they occupy, undistorted art. Panels never cover it.
2. LEGAL ACTIONS ARE OBVIOUS: every legal target glows, illegal ones are inert, the turn banner says what to do ('Your turn: 2 dice left: pick an action').
3. CONSEQUENCES BEFORE COMMIT: hover/long-press/tap shows a preview (combat odds, cost, resulting score) and a confirm; undo where the rules allow.
4. LESS BOOKKEEPING, NOT LESS STRATEGY: counts, supplies, scores, held tokens, whose turn, last action are all shown as physical zones (player mat, supply tray, market, discard), never remembered by the player or buried in a log.
Feel: motion, sound and feedback replace the physical cues of a table (pieces fly, dice tumble, cards flip, chimes on milestones); skippable, off for prefers-reduced-motion. Atmosphere (table surface, light, tactile pieces) separates a port from a spreadsheet. Usability first, style second (Asmodee).
Strategy: each turn >=2 meaningfully different options with visible trade-offs; AI plays to win (greedy beats random >=65%; leader changes). Rules live as testable pure functions + a RULES-CHECKLIST.json; the play bot (scripts/playbot.js) proves them.
Layout rules: tabs/drawers for secondary info (Market, Djinns/Cards, Log, Rules, Goals) you can open, close and switch; every card/token has a detail sheet (tap/hover/long-press) with name, art, cost, text and a use button when legal.
Teach on the real board: guided first game via GXST lessons pointing at the real element (pointer text matches target; tested).
