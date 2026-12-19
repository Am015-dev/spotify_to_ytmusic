# Via Tessera final (menu + contact-sheet flags)
Fixed: menu cell was an empty brown screen (map only built when a game started; title not shown under ?scn=menu). The mosaic is now built at boot and the menu test starts on the title, then the lesson list and the board.
Fixed: map labels, region names and price chips moved to an unscaled screen-px overlay (#lbl), so sizes are real at every zoom; PC text raised to 16px; lesson stars darkened for contrast.
Evidence: contact-sheet phone and pc, both 0 tiny / 0 lowcontrast / 0 clipped (was 19+66 phone, 155+231 pc), sheets looked at; rules-test.js PASS 76/0; build-all --quick via-tessera PASS (8/8 scenarios).
Remaining: not deployed (orchestrator decides); on a phone the whole-map table view is small by design; scenarios.json has no via-tessera entry; full phone-check not re-run here.
Next: orchestrator runs build-all --full via-tessera and the independent ui-audit before any deploy.
