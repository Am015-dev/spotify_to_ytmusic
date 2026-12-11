# Via Tessera round 3 final
1. Played full games with real taps (WebKit iPhone 15 portrait + landscape, Chromium 1912x936 and 1280x720, hint-follower to the end screen); resized and rotated mid-game.
2. Fixed: map shown whole on a table (never under the bars), landscape-phone layout, all hand cards on screen (fan), stacked pieces cycle on tap, labels >=13px and re-hidden when they collide, route stops/price chips/pops >=13px, no chrome behind title/lesson picker, market wraps, Lessons font, real Cinzel/Alegreya faces inlined.
3. Scenarios: 35/35 pass (phone, phone-s, tablet, pc, wide; fixed the vt-market scenario to find the Patron card); rules-test 76/76.
4. Remaining: lesson card (shared tutor) still sits over the map on phones; fanned hand shows names only on the selected card; far-away glowing stops on a zoomed map need a pan (hint is learn-mode only).
5. Evidence: scratch screenshots/logs only; not deployed, no --approve-visual; via-tessera is not in build-all so ui-audit.spec was not run.
