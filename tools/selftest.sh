#!/usr/bin/env bash
# Full in-game self test on the local Bedrock Dedicated Server, in a brand-new normal world (fixed seed) ("VC Test", recreated every run).
#   tools/selftest.sh        boots the server with the current packs, runs `/scriptevent vc:selftest`, prints every [SELFTEST] line, stops the server
# server.properties is changed only for the run (level-name, level-type, level-seed) and restored afterwards.
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRV="${BEDROCK_SERVER:-$HOME/bedrock-server}"
PROPS="$SRV/server.properties"
OUT="${TMPDIR:-/tmp}/vc_boot.txt"
cp "$PROPS" "$PROPS.vcbak"
restore() { screen -S mcserver -X stuff 'stop^M' 2>/dev/null; sleep 4; mv -f "$PROPS.vcbak" "$PROPS"; }
trap restore EXIT
sed -i 's/^level-name=.*/level-name=VC Test/' "$PROPS"
sed -i 's/^level-seed=.*/level-seed=424242/' "$PROPS"; grep -q "^level-seed=" "$PROPS" || echo "level-seed=424242" >> "$PROPS"
grep -q '^level-type=' "$PROPS" && sed -i 's/^level-type=.*/level-type=DEFAULT/' "$PROPS" || echo 'level-type=DEFAULT' >> "$PROPS"
rm -rf "$SRV/worlds/VC Test"
"$REPO/tools/servertest.sh" --keep | sed -n '1,40p'
echo "=== running vc:selftest ==="
screen -S mcserver -p 0 -X stuff 'scriptevent vc:selftest^M'
for i in $(seq 1 300); do
  sleep 5
  grep -aq "\[SELFTEST\] DONE\|\[SELFTEST\] crashed" "$OUT" && break
done
grep -a "SELFTEST\|\[Scripting\].*\(rror\|xception\)" "$OUT" | sed 's/^\[[^]]*\] //' | cut -c1-300
grep -aq "\[SELFTEST\] DONE pass=[0-9]* fail=0" "$OUT" && echo "RESULT: all checks passed" || { echo "RESULT: FAILURES or no result"; exit 1; }
