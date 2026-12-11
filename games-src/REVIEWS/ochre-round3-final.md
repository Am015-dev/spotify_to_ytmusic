# Ochre Horizon round 3 final
1. Played title to end with real taps on WebKit iPhone 15 (portrait, landscape) and Chromium 1912x936 and 1280x720; resized mid-game; contact sheets read; 0 page errors.
2. Fixed: landscape phone had a tiny board (new left-column layout), top bar cut to 4 buttons (Goals merges milestones and awards), toasts and income note no longer cover panels or each other.
3. Fixed: all text >= 13px, card VP badge no longer overprints text, fan no longer covers hand count, gauge labels no longer clip, the 25-label tour that covered controls is replaced by the Lessons pill.
4. Fixed: data-engine hooks, board-fill gate on 375x553; scenarios pass at all 5 projects (staged with the shell font injection). Not run: build-all (game is not registered there), visual baselines.
5. Remaining: wide screens keep small card text (13-14px, UI-BAR wants 16); the landscape-phone board is about 290px tall; the ochre build is not deployed.
