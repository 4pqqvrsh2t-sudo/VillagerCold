#!/bin/bash
# Static checks for the behaviour pack's scripts, no server needed (Node.js installed Dec 18):
#  1. node --check: a real JavaScript parser (ES modules), every syntax error in a second
#  2. tsc --checkJs against Mojang's own @minecraft/server 2.9.0 / server-ui 2.0.0 typings: wrong API names and argument shapes
# The typings and TypeScript live outside the repo in ~/vc-jscheck (npm i typescript@5 @minecraft/server@2.9.0 @minecraft/server-ui@2.0.0).
# Known noise that is fine at run time is filtered (custom block states, damage causes as strings, the itemUseOn fallback, union types).
REPO="$(cd "$(dirname "$0")/.." && pwd)"; J="$HOME/vc-jscheck"; rc=0
for f in "$REPO"/VillagerCold_BP/scripts/*.js; do
  out=$(node --input-type=module --check < "$f" 2>&1) || { echo "SYNTAX $(basename "$f"): $out" | head -5; rc=1; }
done
if [ -x "$J/node_modules/.bin/tsc" ]; then
  sed "s|\"include\": \[.*\]|\"include\": [\"$REPO/VillagerCold_BP/scripts/*.js\"]|" "$J/tsconfig.json" > "$J/tsconfig.run.json"
  (cd "$J" && ./node_modules/.bin/tsc -p tsconfig.run.json) 2>&1 | sed "s|$REPO/||" \
    | grep -E "error TS(2551|2554|2339|2304|2305|2724|2552)" \
    | grep -vE "itemUseOn|selectedSlotIndex|Property 'test' does not exist|Property '(k|top|slice|toFixed)' does not exist" > "$J/real.txt"
  # TS2551/2339 unknown property, 2554 argument count, 2304/2552 unknown name, 2305/2724 missing export
  if [ -s "$J/real.txt" ]; then echo "API problems:"; cat "$J/real.txt"; rc=1; fi
else echo "(tsc not installed in $J: syntax check only)"; fi
[ $rc = 0 ] && echo "jscheck: OK"
exit $rc
