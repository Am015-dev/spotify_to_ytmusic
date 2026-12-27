# Newcomer test of the Whispering Dark, 27 Dec

**Result:** island 2 freezes the game in one situation, 11 cards say or do something wrong, and the box's rules are missing exactly while you play it. Island 2 was never won. No code was changed.

**How:** a build of today (e0d6852d), real taps at 402x724 and real clicks at 2048x1085. A script picked most moves with the game's own planner and tapped them; I read the screens, texts and log. Workshop jobs, and some pawns the script could not reach, were placed by a call.
Played: Marooned (phone, lost day 7), Runaways (laptop, lost day 10), Jaws (phone, days 1 to 3), island 1 (both, won on the laptop), islands 2 and 3 (laptop, both lost on time; island 2 went on after the freeze with the land pile put back, and island 3 was set up, both by a test call), and four logbook stories on the phone without the box, none to the end: The Cooking Contest, The Drawbridge, The Evil Island, The Four Night Beasts.

## Faults, worst first
| # | Where and how to get there | What happens | What I expected | Picture |
|--:|---|---|---|---|
| 1 | Island 2. Two lands left in the pile: plan one exploring job and "Scout lands" for the same day, start the day. (I set the pile to two lands by a test call, then tapped.) | **The game freezes.** Start the day does nothing any more. Console: `Cannot read properties of undefined (reading 'terr')`, in `landWords` from `peek2` (dark-journey.js). After a reload you are back at planning, and the same plan freezes again. The hint and the computer partner can meet the same error while they look ahead. | With one land left, show that one, or say there is nothing to choose. | 1 |
| 2 | Any base island, Runaways or Jaws with the box, day 1. | **The first morning card plays unseen behind the welcome window**, unless it asks a question. I began day 1 with 7 of 8 life and no reason given. The reminder "This morning's card" is switched off on day 1 (`newsHtml`, `G.round<2`). | The card is shown after "Begin day 1", like on every other day. | 2 |
| 3 | Any morning card with a madness sign: 10 cards, e.g. Bare Feet in the Mud, Hard to Lead, Fog in the Camp. | **The text is wrong:** "the next time we gather, a surprise card comes too". In truth a madness mark lies there and costs 1 mind. `cardTold` (words.js) ignores the sign `mad`. | "Whoever gathers next loses 1 mind." The card list should name the mark too; for A Cloud of Bats it does not. | 3 |
| 4 | Morning card It Ran Between the Tents (island 2), surprise card Screams All Day. | **Wrong effect:** no danger is put on our camp, so jobs there cost nothing. An older rule with the same name `campTok` in engine.js runs first. The text shows a code word: "Our camp gives 1 more mdang". | Danger on the camp land, as in whispering-dark.json ("strength token on the camp land"), in plain words. | 3 |
| 5 | Menu, Rules, during any game with the box. Search "cultist", "madness", "delusion". | **"No page has this word."** The box's pages exist and show on the title screen, but vanish once a game runs (`mixOn('dark')` is false, `G.x` is empty). Page 1 also says "If anyone dies, you all lose", which is not so with the box. | The box's pages, first of all, in its own games. | 3 |
| 6 | Laptop, long morning card (island 3, A Fall into the Dark). | **The only button, "Go on", lies under the edge of the panel**: 6 of its 44 px show. | The button is always whole on screen. | 4 |
| 7 | Island 2, any land with a totem. | **The goal is four lands with totems, but neither the map nor a tap on a land says which have one.** "Work takes 1 more pawn here" is not shown on the land or in its text either. | A totem sign on the land, and a sign for slow work. | 5 |
| 8 | A card asks for determination you do not have. | The button says **"No, take the 2 life"**, but you lose 2 life. | "No, lose 2 life". | 3 |
| 9 | Camp tiles. Phone: Scout and hunt (every game with the box), Witches' Hammer, Look into a pile (Evil Island), It Ran Between the Tents. Laptop: Torches (Runaways), Our goal (island 2, once the next land is known). | **Name and text are printed over each other, or the last line is cut**, e.g. "needs a Fire". | Shorter text or a smaller picture. | 2, 3 |
| 10 | End of a day with the box, then "Every change"; also the last screen. | **Lost mind is never named.** Physician lost 1 mind, the day says "It cost Mind Doctor 1 life, Physician 1 life". After a loss through madness the screen lists only lost life and advises on food. | Mind lost and why, and advice that fits. | 6 |
| 11 | Menu, "First game (tips for three days)", during a game. | The running game is gone at once, without a question. Tested on day 5. | Ask first. | 6 |
| 12 | Phone, after "Skip", or later the same day. | No place to read what happened. One morning took 4 life and 3 mind from one castaway and I could not look up why. | A "what happened today" list. | |
| 13 | Linked islands list. | Two journeys stand in one list without a title. Islands 2 to 5 look open; only a tap says "First win the island before this one." Play still starts Marooned meanwhile. | A title for each journey, a lock on closed islands. | 6 |
| 14 | Rules page Dark: helpers and guide, with two castaways. | It says the guide comes back weaker after two days. With two castaways he is dead for good (Runaways, day 4) and shows only a heart with 0, also on the next linked island. | Say that this is for one castaway only; write "dead". | |
| 15 | Island 1 won. | The picture shows cheering people and a rescue ship; the story has just buried the man we came for. Nothing says what comes along or that equipment without a cart is lost. | A fitting picture and one line on what we keep. | |
| 16 | Phone, castaway with a third helping pawn (hammer). | The mind number is cut by the next panel. Question panels also cover life and mind while you decide. | Numbers always readable. | |
| 17 | Laptop. | "Weapon 1, magic 1" breaks in the middle of its badge. Pawns cover the names Workshop and Tidy the camp, and stick out of the castaway cards. | Two short badges; pawns beside the name. | 2, 4, 5 |
| 18 | Phone, Soon and Goal lines in Jaws, island 1, island 2 and all four stories. | Cut with "…". A tap opens the full text, but nothing shows that. | Shorter lines or a small arrow. | 3 |
| 19 | The Cooking Contest, day 1. | The first thing is a question about a recipe, before any recipe was shown. | Show the eight recipes first. | |
| 20 | Jaws, start. | Everybody starts with a delusion mark; the welcome text does not say so. | One sentence. | |
| 21 | Boxes and cards. | Switching the box on switches the other two off without a word there. The castaway page says the cards "have no painting", above painted faces. | Say it; drop the sentence. | |

**To decide, not counted as faults**
- On base islands the animal die can show a magic beast (strength 3). It drove both castaways mad on day 7 of my Marooned game. whispering-dark.json says this side counts "only when the campaign says so", but it also lists "red sticker side empty" as a way to play easier.
- The Drawbridge gives the cut-off crew 4 life; x4.json says 3. It may be counted like the guide (3 spaces, then dead).

## Can they be won?
I let a careful look-ahead player play whole games; it does not see hidden cards. "Bot" is the game's own planner in its test script.

| Island | Bot, normal | Careful, normal | Careful, With help | Answer |
|---|---|---|---|---|
| 1 The Landing | 7 of 8 | 6 of 6 | not run | Yes, easily |
| 2 In Search of the Temple | 0 of 8 | 0 of about 25 | 0 of about 40 | **Not shown to be winnable** |
| 3 The Temple Grounds | 2 of 8 | not run | not run | Yes |
| Runaways | 0 of 12 | 0 of 23 | 2 of 11 | Yes with help; not shown on normal |
| Jaws | 0 of 12 | 0 of 52 | 1 of 48 | Barely, with help; not shown on normal |

Island 2 also failed 18 of 18 times when the player could see the order of the hidden cards. The best games had the whole row but no torch, or 3 of 4 lands and 3 of 5 torches. Five torches need 5 fur, and most animals give 0 or 1. A good human may do better than my player, so this is a strong warning, not a proof.

Not covered: islands 4 and 5, online play, and three or four castaways by tapping. Console: fault 1 was the only error, no missing files.
