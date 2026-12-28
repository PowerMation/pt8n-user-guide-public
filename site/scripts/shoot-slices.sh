#!/bin/sh
# Runs the browser suite in slices for one identity, three at a time, each slice under 8 minutes, then prints the
# total. One preview server serves all of them (a slice that finds it up does not start or stop its own).
#   BRAND=t8n|bolt SHOTS_DIR=… sh scripts/shoot-slices.sh
#   unattended: nohup sh scripts/shoot-slices.sh > log 2>&1 &
# Each slice writes summary-<brand>-<slice>.json into SHOTS_DIR; scripts/shoot-summary.mjs adds them up.
cd "$(dirname "$0")/.." || exit 1
BRAND="${BRAND:-t8n}"
# PORT may be overridden (another tool may hold the default port: the slices would then test that server, not this build)
if [ "$BRAND" = bolt ]; then PORT=${PORT:-4330}; OUTDIR=dist-bolt; PTB=bolt; else PORT=${PORT:-4329}; OUTDIR=dist; PTB=; fi
# the base path from the built favicon link (the build writes rel="shortcut icon"); empty would serve at /
BASE=$(sed -n 's/.*rel="\(shortcut \)\{0,1\}icon"[^>]*href="\([^"]*\)favicon\.[a-z]*".*/\2/p' "$OUTDIR/index.html" | head -1)
PT_BRAND=$PTB SITE_BASE=$BASE ./node_modules/.bin/astro preview --port $PORT --outDir $OUTDIR --ignore-lock > /dev/null 2>&1 &
SERVER=$!
i=0; until curl -sf "http://localhost:$PORT$BASE" > /dev/null || [ $i -gt 60 ]; do sleep 0.5; i=$((i+1)); done
run() {
  for s in "$@"; do
    start=$(date +%s)
    timeout 450 npx -y -p playwright@latest -c "PORT=$PORT BRAND=$BRAND ONLY=$s node scripts/shoot-landing.mjs" > "$SHOTS_DIR/log-$BRAND-$s.txt" 2>&1
    echo "$s exit $? in $(( $(date +%s) - start )) s"
  done
}
T0=$(date +%s)
# three lanes of about equal length (slice times from a timed run)
run notes hero type visible contrast fidelity docs &
L1=$!
run audit audit2 video v12 overflow f11 mark &
L2=$!
run sections chat chapters v6 v6shots docsimg diagrams alicia-widths export &
L3=$!
wait $L1 $L2 $L3
echo "wall time $(( $(date +%s) - T0 )) s"
kill $SERVER 2>/dev/null
node scripts/shoot-summary.mjs "$SHOTS_DIR" "$BRAND"
