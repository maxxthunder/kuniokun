#!/bin/sh
# Run a Lua script in Mesen 2 headless on a Game Boy game: tools/gb/run.sh script.lua <game> (see tools/emu/run.sh)
exec sh "$(dirname "$0")/../emu/run.sh" gb "$@"
