#!/bin/sh
# all.sh <python with bpy> <work folder> [sheets]: builds the seven hulls (and the two sheets), then packs them. About 10 s, with sheets 1 min
cd "$(dirname "$0")"; ( for n in lancer warden maul talon talonx razor brute; do echo "ship $n"; done; [ -n "$3" ] && printf 'sheet a\nsheet b\n' ) | xargs -P4 -L1 sh -c "timeout 110 $1 make.py $2 \$0 \$1 > $2/\$1.log 2>&1 || cat $2/\$1.log"; $1 pack.py $2
