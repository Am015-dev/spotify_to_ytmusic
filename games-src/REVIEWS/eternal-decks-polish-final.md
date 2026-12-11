# Eternal Decks polish: final worker report, 11 Dec
- Fixed: contrast. Player yellow darkened to #946700 (white text 5.1:1); a 4.5:1 text-node check finds 0 flags on phone portrait, phone landscape 844x390 and pc over all 12 cells (it skips text on gradients and images, so those are not measured).
- Fixed: landscape phone text. Card/seat/pile/line text now scales with --tz, so the smallest game text is 13.5px landscape and 13.8px portrait (iPhone 15 emulation).
- Fixed: balance. The 2p AI teammate plays looser (NOISE 8). AI team wins 59% / 57% / 60% (2p/3p 200 games, 4p 30 games); random play 0% at 2/3/4p; test band is now 40-70%.
- Evidence: rules-test.js OK (55 checks); all 11 ?scn= scenarios pass on 3 sizes (33/33, scn-run.js driven directly; build-all's Playwright Test runner is not installed here).
- Remaining: WebKit is not installed on this machine, so the iPhone 15 runs used Chromium emulation, not real WebKit; PC text under 16px (hint lines, 14px) is untouched; visual baselines still need the owner's --approve-visual, and nothing was deployed.
