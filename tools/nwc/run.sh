#!/bin/sh
# Run a Lua script in Mesen 2 headless: tools/nwc/run.sh script.lua [us|us1|eu|eu1|eu2|jp] (see tools/emu/run.sh)
exec sh "$(dirname "$0")/../emu/run.sh" nwc "$@"
