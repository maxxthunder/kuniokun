#!/bin/sh
# Run a Lua script in Mesen 2 headless on Shin Nekketsu Kouha: Kunio-tachi no Banka: tools/banka/run.sh script.lua (see tools/emu/run.sh)
exec sh "$(dirname "$0")/../emu/run.sh" banka "$@"
