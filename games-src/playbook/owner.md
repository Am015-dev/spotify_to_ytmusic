# Talking to the owner
[Back to the map](../PLAYBOOK.md) · hook text: [ANSWER-CHECK](../ANSWER-CHECK.md)

## What he decided
- "I want you to not repeat the same mistakes and false answers" (22 Dec).
- "NO deliverables or anything to test ???": a link comes before a text.
- "no, keep it, do not waste my time": a remark that would throw work away gets ONE short question first.

## Why
Old notes were repeated as if just checked.

## How
**Before I answer:**
- **A fact has a source of this turn**: a command, a page opened, a game played. Else it says "not checked since <time>" or "the worker says".
- **Live, published, blocked, pushed: only from `scripts/facts.py`** (3 seconds). **A number or "all": only counted.** **"Fixed": only seen working.** **"Because": only proven, else "my guess".**
- **Wrong before? Say it first**, in one plain sentence, correct the note it came from in the same turn, and look for the same wrong line in the other files.
- **It does not hang on memory:** ANSWER-CHECK.md is put in front of the coordinator by a hook right before every closing message (.claude/hooks/answer-check.py).
- **One place per rule.** A rule that changes is changed where it stands and deleted everywhere else (the wrong "deploy is blocked" lived on in COORDINATOR-PROTOCOL.md for three days).
- A new verdict or order of his, the same minute, in his words: a complaint to `styles/faults.json`; about one game to `knowledge/games/<game>.md`; about how we work into that feature page and one line in the map (replaces "add it to chapter 0").
1.1 The same complaint twice: stop patching, redesign that part, delete the old layer.
1.2 Only the owner closes an owner complaint. Until he says yes, the status is "please retest".
1.3 A new rule replaces an old one in this file. No new rule files, no new CHECK files that only say PASS.
1.4 Before a game gets a worker: is it on the shelf, and is it no twin of another? One game per original. (22 Dec: two workers and two
    reviews went into deep-signal, a twin of lantern-dive that is not on the shelf.)
1.6 One complaint is a complaint about the whole suite: on the same day look for the same mistake in every game and write the list. He should never
    find it twice.

1.7 **Which game it follows is settled** (Basileia stays the two-player war game, second edition, owner's word 17:10). A sign that it could be
    another one = one short question, no long list, and the running work goes on until he answers.

## Mistakes
- **M13** Worked on a twin of another game that is not on the shelf. He said: "is it not exactly the same?". Now: 1.4
- **M14** Fixed what he named in one game and waited for him to find it in the next. He said: the same complaint in 3 games. Now: 1.6: one complaint = check the whole suite the same day
- **M20** False answers: "Nothing is deployed" 11 times on 22 Dec while picture pushes were going live; "all five expansions are in"; "ready to try"; "blocked for the coordinator". Each was copied from a note, a summary or a worker, none was checked at that moment. He said: "I want you to not repeat the same mistakes and false answers". Now: BEFORE I ANSWER, below; facts.py; ANSWER-CHECK.md
- **M21** From one photo of another game on his table the coordinator concluded "wrong original", stopped the Basileia worker and started a new game, without asking. He said: "no, keep it, do not waste my time". Now: 1.7: a photo or remark that would throw work away is answered with ONE short question first; nothing is stopped or restarted before his answer
- **M32** A number from a test that was not the real thing was passed on ("city in 23 s": recorded without textures). Now: with every number: how measured, and what differs from his laptop; say it before he finds out
- **M34** "Both workers have the new order" written before the messages were sent; both were refused. Now: WrapUp and answer only after the last action has succeeded
- **M35** Reports, playbooks and tables while he waited for something to play. He said: "NO deliverables or anything to test ???". Now: 6.14: a link comes before a text
