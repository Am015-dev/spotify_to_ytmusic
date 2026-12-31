# The game with its scenes into the folder $1 (never games/). sh proof/clear-2/scn-build.sh /tmp/x
set -e; d=$(cd "$(dirname "$0")/../.." && pwd); python3 "$d/build.py" "$1" >/dev/null
python3 - "$1/index.html" "$d" <<'P'
import sys, re
f, d = sys.argv[1:]; h = open(f).read(); i = h.index('<script', h.index('<body'))
esc = lambda p: open(p).read().replace('</script', '<\\/script')
open(f, 'w').write(h[:i] + '<script>\n' + esc(d + '/../shell/gx-scenario.js') + '\n' + esc(d + '/src/scn.js') + '\n</script>\n' + h[i:])
P
