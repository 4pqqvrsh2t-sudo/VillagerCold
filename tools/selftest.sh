#!/usr/bin/env bash
# Full in-game self test on the local Bedrock Dedicated Server, in a brand-new normal world (fixed seed) ("VC Test", recreated every run).
#   tools/selftest.sh        boots the server with the current packs, runs `/scriptevent vc:selftest`, prints every [SELFTEST] line, stops the server
# server.properties is changed only for the run (level-name, level-type, level-seed) and restored afterwards.
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRV="${BEDROCK_SERVER:-$HOME/bedrock-server}"
PROPS="$SRV/server.properties"
if [ "$SRV" = "$HOME/bedrock-server" ]; then SESSION=mcserver; OUT="${TMPDIR:-/tmp}/vc_boot.txt"
else NAME="$(basename "$SRV" | tr -c 'A-Za-z0-9\n' _)"; SESSION="mcserver_$NAME"; OUT="${TMPDIR:-/tmp}/vc_boot_$NAME.txt"; fi
exec 9>"$SRV/.vc.lock"; flock 9; export VC_LOCKED=1   # one run at a time per server
cp "$PROPS" "$PROPS.vcbak"
restore() { screen -S "$SESSION" -X stuff 'stop^M' 2>/dev/null; sleep 4; mv -f "$PROPS.vcbak" "$PROPS"; }
trap restore EXIT
sed -i 's/^level-name=.*/level-name=VC Test/' "$PROPS"
sed -i 's/^level-seed=.*/level-seed=424242/' "$PROPS"; grep -q "^level-seed=" "$PROPS" || echo "level-seed=424242" >> "$PROPS"
# This Chromebook is often starved of CPU by its host (steal time over 50%), and a test that plans a whole site in one go then trips the 10 s script watchdog
# for no real reason. Only for this run (server.properties is restored): a stall has to last 2 minutes to count (the box also stalls when its RAM is nearly gone).
echo 'script-watchdog-hang-threshold=120000' >> "$PROPS"
sed -i 's/^view-distance=.*/view-distance=6/' "$PROPS" # 32 chunks of view is a lot of RAM on a 2.7 GB machine, and the test has no player anyway
grep -q '^level-type=' "$PROPS" && sed -i 's/^level-type=.*/level-type=DEFAULT/' "$PROPS" || echo 'level-type=DEFAULT' >> "$PROPS"
rm -rf "$SRV/worlds/VC Test"
"$REPO/tools/servertest.sh" --keep | sed -n '1,40p'
echo "=== running vc:selftest ==="
screen -S "$SESSION" -p 0 -X stuff 'scriptevent vc:selftest^M'
for i in $(seq 1 $(( ${SELFTEST_MINUTES:-25} * 12 ))); do  # SELFTEST_MINUTES: more time when the machine is slow
  sleep 5
  grep -aq "\[SELFTEST\] DONE\|\[SELFTEST\] crashed" "$OUT" && break
done
grep -a "SELFTEST\|\[Scripting\].*\(rror\|xception\)" "$OUT" | sed 's/^\[[^]]*\] //' | cut -c1-300
grep -aq "\[SELFTEST\] DONE pass=[0-9]* fail=0" "$OUT" && echo "RESULT: all checks passed" || { echo "RESULT: FAILURES or no result"; exit 1; }
