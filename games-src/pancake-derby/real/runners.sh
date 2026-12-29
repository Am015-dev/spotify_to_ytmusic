#!/bin/sh
# runners.sh meshprogram: the skins of the live runners into real/art (half a minute)
D=$(dirname "$0"); T=$(mktemp); "$1" $T > $D/art/runners.json 2>/dev/null && python3 -c "import gzip,sys; open(sys.argv[2],'wb').write(gzip.compress(open(sys.argv[1],'rb').read(),9,mtime=0))" $T $D/art/runners.bin; rm $T; ls -l $D/art/runners.bin
