# Basileia retune (11 Dec)
1. Fixed: reran tune.js (n=20, cap=4, all 60 chapters) and applied the best limit, goal text and bal.ch per chapter; engine rules untouched.
2. Result: 34/60 chapters inside the gate (random <=5%, lit <15%, competent 40-70%); 26/60 still outside.
3. Remaining, limit alone cannot fix: competent too low c01 0%, c02 10%, c07 25%, c11 15%, c51 15%, c55 15%, c56 25%, c48 25%, c08/c20/c35/c41/c45/c47 35%; lit too high c19 70%, c59 65%, c44 45%, c04/c05/c20/c45 25-30%; random too high c11 30%, c51 20%, c54 20%, c17/c34 10%; c28 competent 85%.
4. Evidence: camp-test OK 60 chapters, rules-test 123/0, challenge-test PASS; browser ?scn= specs (chapters-test) could not run, no built gloamwar.html in games-src.
5. Next: chapter data (rival strength, start gold) or bot parameters for the 26 chapters above, then rerun tune.js; not deployed.
