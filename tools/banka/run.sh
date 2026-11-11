#!/bin/sh
# Run a Lua script in Mesen 2 headless on Shin Nekketsu Kouha: Kunio-tachi no Banka (Super Famicom):
#   tools/banka/run.sh script.lua      (MESEN = Mesen.exe, SCRATCH = a scratch folder; output in $SCRATCH/banka/<script>/)
# Mesen needs a pad in the port: settings.json {"Snes":{"Port1":{"Type":"SnesController"},"Port2":{"Type":"SnesController"}}}
T="$(cd "$(dirname "$0")/.." && pwd)"
n=$(basename "$1" .lua); o="$SCRATCH/banka/$n"; mkdir -p "$o"
cat "$T/banka/lib.lua" "$1" > "$o/body.lua"
python "$T/emu/mesen_snes.py" "$o/body.lua" "$T/../roms/snes/Shin Nekketsu Kouha - Kunio-tachi no Banka (Japan).sfc"
