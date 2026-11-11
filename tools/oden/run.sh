#!/bin/sh
# Run a Lua script in Mesen 2 headless on Kunio no Oden (Super Famicom):
#   tools/oden/run.sh script.lua      (MESEN = Mesen.exe, SCRATCH = a scratch folder; output in $SCRATCH/oden/<script>/)
# Mesen needs a pad in the port: settings.json {"Snes":{"Port1":{"Type":"SnesController"},"Port2":{"Type":"SnesController"}}}
T="$(cd "$(dirname "$0")/.." && pwd)"
n=$(basename "$1" .lua); o="$SCRATCH/oden/$n"; mkdir -p "$o"
cat "$T/oden/lib.lua" "$1" > "$o/body.lua"
python "$T/emu/mesen_snes.py" "$o/body.lua" "$T/../roms/snes/Kunio no Oden (Japan).sfc"
