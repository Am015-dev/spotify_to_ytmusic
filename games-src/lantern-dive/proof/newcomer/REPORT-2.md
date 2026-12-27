# Lantern Dive: second newcomer test, 27 Dec

Live page, phone 402x724, real taps, each chosen from a screenshot, no rules or source read before playing. Tutorial (7 steps), then one real dive (4 divers, one job), won after trick 9 in about 6 minutes. No page error seen. No code changed.

## Faults, worst first
| # | Where | What I saw | Smallest repair | Picture |
|--:|---|---|---|---|
| 1 | Real dive, 3 cards or fewer left | My cards swell to fill the lower half (2 cards: each half the screen wide). The table shrinks to a small strip, the played cards to thumbnails, and everything moves. | Cap the hand card at the size it has with 6 cards (hand sizing, `ui2.js`). | r2-1 |
| 2 | Tutorial, step 6 | "Play your Sunstar 9 or Lantern 1?" No earlier step said a Lantern beats every colour, so I guessed. The wrong one looks as good as the right one. | Add "A Lantern beats any colour." to that bubble. | r2-2 |
| 3 | Real dive, Hints on, bulb, my lead | "You probably win this trick and lead the next one." No card is named or marked, so I could not tell which card it meant. | Name the card in the bubble and make it glow. | |
| 4 | Bubbles | Step 6 and "Play anything" cover a hand row or the cards in the trick, just when I must compare them. The "Bram wins the trick" note covers the players. | Place bubbles on free felt, never over hand or trick. | |
| 5 | The row of played cards | With small tables the order is Nerea, You, Bram, Sumi in one row; before that You sat below the other three. | Keep one seat layout for the whole dive. | r2-1 |
| 6 | Hand, after a signal | The shown card jumps from the second row to the first and the rows re-centre under my finger. | Keep each card's row until the trick ends. | |

## The old report (REPORT.md)
| Old | Now | How I know |
|--:|---|---|
| 1 extra dive not marked | gone | live: 16a is named on the set-up card |
| 2 dive 32 lost before the first card | not replayed | fix report only |
| 3 four new things unannounced | gone | live: the tutorial end card names them |
| 4 flare unexplained | gone | code: the prompt says what and cost |
| 5 drawn card not shown | gone | live, dive 21: top bar and goal card |
| 6 murky bubble | gone | code; not replayed |
| 7 two "Ready" | gone | live: the label reads "Signal" |
| 8 no Pass, no reason | gone | code; not replayed |
| 9 general goal on special dives | gone | live, dive 21 only |
| 10 "timed" with clock off | gone | live: the list says "clock off: ..." |
| 11 short job names | not checked | |
| 12 tutorial step 3 | gone | live: "Tap Dag's picture" (lead is explained at step 1) |
| 13 small things | title line gone | live; the other two not checked |

No old fault was seen to remain.
