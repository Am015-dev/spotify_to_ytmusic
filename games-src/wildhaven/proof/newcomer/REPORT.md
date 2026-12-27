# Newcomer test of Wildhaven, 27 Dec

**Result:** the lessons lose a new player at two places (the coach points at the wrong thing in lesson 1 on the laptop, and says nothing at all after "Next lesson"), and on the phone some choices lie below the screen where nobody can reach them. Two normal games ran to the end. No console error. No code was changed.

**How:** build of today, real taps at 402x724, real clicks at 2048x1085. There is no "First game" here, so the ten lessons are the first game: lessons 1 to 6 on both screens, 7 to 10 on the phone only. A script followed the coach's words literally. Normal games against Normal: phone with all five boxes (lost, 26 to -1), laptop with the four boxes that are on by default (won, 12 to 6). In these the script chose moves with the game's own advice and tapped them; where its tap did not land it made the move by a call (16 times, mostly my script reading the screen wrongly; row 3 is the real one). I read pictures, texts and log, not every single screen.

## Faults, worst first
| # | Where and how to get there | What happens | What I expected | Picture |
|--:|---|---|---|---|
| 1 | Laptop, lesson 1: Build, pen, Juniper's turn, tap Animals. | **The coach says "Tap the wombat card", but that only opens "Read it, then close".** You go round in circles; my script did so more than 20 times. The green "Play Animals" must be pressed first and nobody says so. The step moves on as soon as Animals is selected (`ui().act`, lessons.js:51 and the step before). On the phone the same early text shows, but a second tap on Animals plays it. | "Tap Play Animals", then the wombat. | 1 |
| 2 | Any lesson reached with "Next lesson" when the lesson before ended on your own move (seen for 3, 4 and 5, both screens). | **The coach is silent, and on the phone your hand is missing**, until Juniper has moved once; lessons 4 and 5 end before that. After a page reload the same lessons speak. Cause as I read it: `aiPre` stays true, because the timer that clears it (play.js:647) is stopped when the lesson ends. | The coach speaks from the first step and the hand is there. | 2 |
| 3 | Phone, Sea Wing on: Association, University. | **Nine universities do not fit. The last row is cut and "Back" lies at 755 to 807 px on a 724 px screen; the page does not scroll.** With seven left, the seventh cannot be reached either. Long lists under "Support" are cut the same way. | Everything reachable: scroll, or shorter tiles. | 3 |
| 4 | Sea Wing, play Stone Mimic with Sand Sole in the zoo. | **Two buttons with the same name and the same text**, although one gives "miss 1 condition" and the other "tuck a card". `describe` (render.js:546) prints the whole card and ignores which ability (`mv.i`). | Each button names its own ability. | 4 |
| 5 | Title, Play "with 4 extras", Start game. | **Three of the four boxes do nothing:** they are maps, but "Zoo map" starts on Basic, so a first game never shows one. | A map from the boxes that are on, or a word that Basic leaves them out. | 5 |
| 6 | New game window. Laptop: the Start button lies over the rows, Attack cards and Zoo map are hidden below it, and the map picture is cut. Phone: "Shared row / All" is cut, and after "Deal two" the two maps are below the button. | I started without seeing that I had a map to choose. | The map choice in view. | 5 |
| 7 | Lesson 3, first message and again later. | **Wrong reason:** "Nothing to house yet, so Build a pen first", with an empty pen on the map and animals in hand. The real reason is that Animals in slot 1 is too weak. | "Animals is only strength 1: play Build, then it moves up." | 2 |
| 8 | Somebody reaches 10 conservation. | "Make a choice this turn" with "Drop One Family / Drop Patron Circle". Nothing says that these are my secret goals or why I must drop one. The same title stands over bonus tiles. | "10 conservation reached: drop one of your two secret goals." | 4 |
| 9 | Phone, Sea Wing on: the first screen of the game. | "Draft an alternate action card", texts with "Side I / Side II", before I have seen an action card or my hand. | One line: what is being drafted, how many you keep, what the sides are. | |
| 10 | Display, sponsors Bone Diggings, Zoo Mascot, Glass Passage (Sea Wing). | **No picture**, only a pink field with a star. | A picture like all others. | 4 |
| 11 | Partner zoos. | The button says "Oceania", the log says "a partner zoo in Australia" (design.js:128); lesson 5 says Australia too. Also "2 science" on the board, "+2 Research" on the button. | One word for one thing. | |
| 12 | Phone, university buttons. | All are called "University"; the laptop shows the names for the base ones. The tip above calls them "a school". | Names, one word. | 3 |
| 13 | Result of any lesson. | Lessons 2 to 10 in the row are dark dots with unreadable numbers. Lesson 1 takes a star away after 90 seconds, Juniper's turn included. | Readable numbers, no hurry in lesson 1. | |
| 14 | Title. | Phone: "Settings" lies over the corner of the name sign. Laptop: the name is wider than its sign. | Fits. | |
| 15 | End of the game. | "140 points - 114 finish line" reads like a riddle; appeal 48 and conservation 25 do not visibly make 113. It is only behind "How the score is counted". | The sum in one line. | |

## Compared with content/*.json
Cost, size, appeal, conservation and reputation of every card I could match by number in base and x2 (279 of 401 entries) are equal. Final cards, universities, partner zoos and action cards have other keys and were not compared. Effects were read against the log where they came up in play: no wrong effect found.

## Not tested
The journey, solo, lessons 7 to 10 on the laptop, Easy and Hard, two and three rivals. Sea Wing on the laptop.
