# Cost rules (owner's guide, short form)
- Cost per turn grows with context. Short conversations are cheap; one task per session; /clear or start a new session between tasks; do not resume huge old sessions, restate one paragraph instead.
- Model per task, chosen at the start and never switched mid-task: Opus = open design, cross-system, review scoring, anything a cheaper tier failed twice. Sonnet = well-specified code, bug fixes, tuning to a number. Haiku = mechanical, checkable at a glance. Use the latest version of the tier.
- Effort: low for routine well-specified changes, medium default, high only for hard multi-file/architecture work.
- Be precise up front: name the file (@path), state the constraint and the done-criterion in the first message.
- Plan mode for anything touching more than 1-2 files; reject a bad plan before implementing.
- Keep context small: write bulk output to a file and read the relevant part; delegate wide searches; run long tests/builds in background; review diffs, do not print files back.
- Keep CLAUDE.md short (re-sent every turn).
- Do not: disable thinking, cap output tokens, disable auto-compact, or hand-manage cache.
