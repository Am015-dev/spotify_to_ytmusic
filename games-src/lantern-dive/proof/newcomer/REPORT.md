# Lantern Dive: a newcomer's test, 27 Dec

Played by real taps on the built page, phone 402x724 and laptop 2048x1085. No code changed. A tap script made most taps; it asks the game's own computer diver which card to play, so wins and losses say nothing about balance.
To the end: the first dive (both screens, one wrong choice on the phone), dive 1 (both), with the extra box 16a (phone, won) and 16b (laptop, lost), dives 8 and 14 (phone), 27 and 32 (laptop). Started, not finished: 10, 11, 17, 26, 12, 21, and stage 2 of 16a. Not played: Journey, Lessons, Online, Hot-seat, Free dive, Job practice, Deep dive.
Checked against `content/`: all 96 job cards agree in text and in the three difficulty numbers; the 32 dives agree in difficulty and rule (read side by side). In the tricks I read, the right diver won. Console: no error. Dives 16a and 16b cannot be checked, `x1.json` has no source photo.

## Faults, worst first
| # | Where | How to get there | What happens, and what I expected | Cause | Picture |
|--:|---|---|---|---|---|
| 1 | Extra box, choosing the dive | Play, (Configure), tap "16a" or "16b" | The line says "Dive 32: The Last Corridor" and on the laptop dive 32 gets the gold frame. Only "Start the dive" names the right one, and on the phone it is not on that screen. Expected: my dive marked | `ui5.js:132` `Math.min(32, o.mission)`: the extra dives have the ids 101 and 103 | 1 |
| 2 | Dive 32 with 3 divers | Take "Win no tricks at all" first | When it comes round again I must take "Win two tricks in a row" too, with no Pass: lost before the first card, and nothing warns. The computer divers do the same now and then (1 of 40 deals with three, 2 of 40 with two, none with four or five; tried in the engine). Expected: a warning, or such a pair kept apart | `conflict` (`engine.js:239`) does not know that "no tricks" excludes every winning job | 3 |
| 3 | First real dive after the tutorial | "Play a real game" | Four things come at once that the tutorial never showed: a fourth diver, choosing or passing a job, the flare, your own signal. "You know the rules", it says. Expected: one line each, or a first dive without them | `ui12.js:4` leaves them to the lessons | |
| 4 | The flare | You are Captain, before the first trick | "Pass a card each? It costs an attempt." Neither what it is good for nor what an attempt is worth. The good explanation exists, but only with Hints on, and Hints are off | text in `ui2.js:354`; help in `ui11.js:55-57` | |
| 5 | Dives with "unknown waters" (21, 26, 27) | Start one | A colour card is drawn and decides the signal rule, but the table never says so. The first you see is "New rule: Murky water" or "Deep narcosis". The drawn card is only in the Jobs drawer | `ui5.js:35` is the only place that shows it | 2 |
| 6 | Same bubbles | "Murky water: a signal shows the card, but no token" | A newcomer does not know what the token told, so not what is lost (highest, lowest or only card). With deep narcosis my Signal button was gone after a partner took the last token, and only a small 0 tells why | `RULE_STEPS` in `ui12.js` | 2 |
| 7 | Phone, before the first trick | Any dive | Two "Ready" on one screen: a button (go on) and a label beside your name (your signal is unused). It is easy to tap the wrong one. The laptop says "Signal ready" | phone label of the token | 4 |
| 8 | Last to choose a job | The others pass (dive 1, four divers) | The Pass button is missing and nothing says why. Expected: "Everyone else passed, this one is yours" | prompt in `actModel`, `ui2.js` | |
| 9 | Goal card of special dives | Dives 10, 14, 17, 26, 32 | It shows the general goal of any dive. The rule of this dive comes later in a bubble; for 17 (open briefing) no bubble came | goal text of `showDlg` | |
| 10 | Dives 14, 15, 16, 26 in the list | Choose one | "timed", but the clock is off unless you find the switch below the list; you then play another rule (murky water in 14) without being told in the list | `ui5.js:135` ignores the clock switch | |
| 11 | Short job names | Phone and laptop | "Never lead 3 colours" (which?), "Trick: equal Coral, Tide", "Win a high-total trick" need a tap to be understood | `SHORT` in `data.js:119` | |
| 12 | Tutorial, step 3 | "Dag's one signal ... Tap it." | "It" can be the job, the cards or the little "4 only" sign. Also "lead" and "trick" are used and never explained | `tutSteps` in `ui12.js` | |
| 13 | Small things | | Title: "With 1 extra: dives 16a and 16b" means nothing to a new player; the message "The dive failed" comes before the last card has landed; laptop, signal choice: the prompt covers half of the "Highest" sign | | |

Order I would fix: 1, 2, then 5 and 6, then 3 and 4.
