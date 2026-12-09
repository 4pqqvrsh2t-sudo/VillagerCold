#!/usr/bin/env bash
# Boot check against the local Bedrock Dedicated Server: python3-free, run from anywhere.
#   tools/servertest.sh            copy both packs into the server, register them in the world, boot ~40 s, print every content error
#   tools/servertest.sh --keep     same, but leave the server running in a screen session (`mcserver` for ~/bedrock-server; other folders get `mcserver_<folder>`; send commands with: screen -S mcserver -p 0 -X stuff "reload^M")
# The server lives in ~/bedrock-server (started the same way the old setup did: LD_LIBRARY_PATH=. ./bedrock_server).
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"
SRV="${BEDROCK_SERVER:-$HOME/bedrock-server}"
LEVEL="$(grep -E "^level-name=" "$SRV/server.properties" | head -1 | cut -d= -f2-)"
WORLD="$SRV/worlds/${LEVEL:-Bedrock level}"
mkdir -p "$WORLD"
# one screen session and one log per server folder, so two threads (or two servers) never talk to each other's server;
# the default server keeps the documented names (screen "mcserver", /tmp/vc_boot.txt)
if [ "$SRV" = "$HOME/bedrock-server" ]; then SESSION=mcserver; OUT="${TMPDIR:-/tmp}/vc_boot.txt"
else NAME="$(basename "$SRV" | tr -c 'A-Za-z0-9\n' _)"; SESSION="mcserver_$NAME"; OUT="${TMPDIR:-/tmp}/vc_boot_$NAME.txt"; fi
# runs on the same server take turns (selftest.sh holds the lock and sets VC_LOCKED)
if [ -z "${VC_LOCKED:-}" ]; then exec 9>"$SRV/.vc.lock"; flock 9; fi
if [ "$SRV" != "$HOME/bedrock-server" ]; then # a second server folder uses other ports so it can run beside the first
  sed -i 's/^server-port=.*/server-port=19232/; s/^server-portv6=.*/server-portv6=19233/' "$SRV/server.properties"
fi
mkdir -p "$SRV/development_behavior_packs" "$SRV/development_resource_packs"
grep -q "^content-log-console-output-enabled=" "$SRV/server.properties" && sed -i 's/^content-log-console-output-enabled=.*/content-log-console-output-enabled=true/' "$SRV/server.properties" || echo "content-log-console-output-enabled=true" >> "$SRV/server.properties"
[ -x "$SRV/bedrock_server" ] || { echo "no bedrock_server in $SRV"; exit 2; }
if pgrep -f "$SRV/bedrock_server|^./bedrock_server" >/dev/null 2>&1 || screen -ls 2>/dev/null | grep -q "\.$SESSION"; then
  screen -S "$SESSION" -X stuff 'stop^M' 2>/dev/null; sleep 4
fi
# 1. copy the packs (replace the old copies)
rm -rf "$SRV/development_behavior_packs/VillagerCold_BP" "$SRV/development_resource_packs/VillagerCold_RP"
cp -r "$REPO/VillagerCold_BP" "$SRV/development_behavior_packs/VillagerCold_BP"
cp -r "$REPO/VillagerCold_RP" "$SRV/development_resource_packs/VillagerCold_RP"
# 2. register them in the world with the manifests' own uuid and version
reg() { # manifest -> world file
  python3 - "$1" "$2" <<'PY'
import json, sys
m = json.load(open(sys.argv[1]))["header"]
json.dump([{"pack_id": m["uuid"], "version": m["version"]}], open(sys.argv[2], "w"), indent=2)
PY
}
reg "$REPO/VillagerCold_BP/manifest.json" "$WORLD/world_behavior_packs.json"
reg "$REPO/VillagerCold_RP/manifest.json" "$WORLD/world_resource_packs.json"
rm -f "$SRV"/ContentLog*.txt "$OUT"
cd "$SRV" || exit 2
# 3. boot
if [ "${1:-}" = "--keep" ]; then
  LD_LIBRARY_PATH=. screen -L -Logfile "$OUT" -dmS "$SESSION" ./bedrock_server
  sleep 35
else
  (sleep 35; echo stop) | LD_LIBRARY_PATH=. timeout 70 ./bedrock_server > "$OUT" 2>&1
fi
echo "=== server output (errors and warnings) ==="
grep -aiE "error|warn|fail|missing|unable|could not|exception|invalid" "$OUT" | grep -avE "AutoCompaction" | sort -u | head -80
echo "=== content logs ==="
cat "$SRV"/ContentLog*.txt 2>/dev/null | grep -av '^$' | sort -u | head -120
echo "=== did it start? ==="
grep -a "Server started\|IPv4 supported" "$OUT" | head -2
echo "(full output: $OUT, screen session: $SESSION)"
