# Redline Rally round 3 final
1. Fixed: top bar 3 icons (hint, rules, menu; Hints toggle and Lessons moved into Menu, sound only in Menu); landscape phone bar, dock (Go always visible) and title screen now fit; desktop text >= 16px (contact-sheet 0 flags at 375x667, 402x874, 1366x768, 1912x936).
2. Fixed: result avatar for "You" was an empty circle; podium caption overlap; Rules/Menu drawer left half-covered cards (menu scenario failed at pc before, passes now).
3. Fixed dead HUD: minimap, dashboard, leaderboard and heat row open Standings (now with each rival's heat and deck); gear/phase strip opens Rules (direct handlers, WebKit touch-safe).
4. Evidence: real taps title to podium on WebKit iPhone 15 portrait + landscape and Chromium 1912x936 + 1280x720, resized mid-race, 4/4 finished, no page errors; scenarios 27/27 (phone, phone-s, pc).
5. Remaining: wide-screen cars are ~8% of board height (a bigger camera zoom hid the hero behind the dashboard, reverted); visual-regression baselines for this game do not exist yet.
