#!/bin/sh
# Run a Lua script headless in Mesen 2 on PC Soccer Hen: CODE=7676 tools/pcsoccer/run.sh tools/pcsoccer/test_code.lua
# The card is in a .7z in roms/pce: unpack it (Windows' tar.exe -xf can) and set PCE_ROM to the .pce. Mesen's
# settings.json needs a pad on port 1: {"PcEngine":{"Port1":{"Type":"PceController"}}}. MESEN and SCRATCH as for
# tools/emu/run.sh; tools/emu/mesen_gb.py's prelude (wait, press, at, shot) works for the PC Engine too.
: "${MESEN:?set MESEN}"; : "${SCRATCH:?set SCRATCH}"; : "${PCE_ROM:?set PCE_ROM to the unpacked .pce}"
n=$(basename "$1" .lua); o=$SCRATCH/pcsoccer/${n}_${CODE:-x}; mkdir -p "$o"
{ [ -z "$CODE" ] || echo "CODE='$CODE'"; cat "$1"; } > "$o/body.lua"
python "$(dirname "$0")/../emu/mesen_gb.py" "$o/body.lua" "$PCE_ROM"
