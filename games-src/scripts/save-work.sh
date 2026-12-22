#!/bin/bash
# usage: scripts/save-work.sh <slug> "what is not finished"   Puts committed work on a side branch, so nothing is ever left in a container.
# Always allowed, whatever the gates say. Never forces, never touches the shared branch. The coordinator looks at saved/* and merges or repairs it.
set -eu
slug="${1:?slug}"; note="${2:?one line: what fails or is not finished}"
b="saved/$slug-$(date -u +%m%d-%H%M%S)"
[ -z "$(git status --porcelain -uno -- . ':!games-src/REVIEWS/gate-wide.md' ':!REVIEWS/gate-wide.md')" ] || { echo "commit your changes first (git add <paths>, git commit)"; exit 1; }
git push origin "HEAD:refs/heads/$b"
echo "SAVED on $b: $note"
echo "Write this line into your final report. Do not ask anybody; go on with the next part or finish."
