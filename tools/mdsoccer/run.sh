#!/bin/sh
# Run a Lua script headless in MAME on Soccer Hen MD: CODE=0255 tools/mdsoccer/run.sh tools/mdsoccer/test_code.lua
# MAME = mame.exe (0.289 was used), SCRATCH = a scratch folder. The script's PLAN (frame -> press / snap / fn / stop)
# is run by tools/mdsoccer/mame.lua; snapshots land in $SCRATCH/mdsoccer/<script>_<code>/megadrij/.
: "${MAME:?set MAME to mame.exe}"; : "${SCRATCH:?set SCRATCH}"
T=$(cd "$(dirname "$0")" && pwd -W); R=$(cd "$(dirname "$0")/../../roms/md" && pwd -W)
n=$(basename "$1" .lua); o=$SCRATCH/mdsoccer/${n}_${CODE:-x}; mkdir -p "$o"
{ [ -z "$CODE" ] || echo "CODE='$CODE'"; cat "$1" "$T/mame.lua"; } > "$o/body.lua"; O=$(cd "$o" && pwd -W)
cd "$(dirname "$MAME")" && "$MAME" megadrij -cart "$R/Nekketsu Koukou Dodgeball-bu - Soccer Hen MD (Japan).md" -video none -sound none \
  -nothrottle -skip_gameinfo -snapshot_directory "$O" -cfg_directory "$O/cfg" -nvram_directory "$O/nv" -autoboot_script "$O/body.lua"
