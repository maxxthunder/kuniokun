#!/bin/sh
# Run a Lua script in Mesen 2 headless: tools/rcr/run.sh script.lua [us|eu|jp] (see tools/emu/run.sh)
exec sh "$(dirname "$0")/../emu/run.sh" rcr "$@"
