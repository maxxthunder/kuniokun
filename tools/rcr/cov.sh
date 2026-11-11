#!/bin/sh
# All rcr coverage runs (cov.lua), one Mesen at a time; CDLs land in $SCRATCH/rcr/cov_*_<ver>/*.cdlhex.
# tools/rcr/cov.sh [us|eu] ; MESEN, SCRATCH set. A run Mesen quits on is repeated once.
here=$(cd "$(dirname "$0")" && pwd); v=${1:-us}
one() { n=$1; shift; printf '%s\n' "$*" > "$SCRATCH/cov_$n.lua"; cat "$here/cov.lua" >> "$SCRATCH/cov_$n.lua"
  for try in 1 2; do sh "$here/run.sh" "$SCRATCH/cov_$n.lua" $v | grep -v '^wrote' | cut -c1-400 | tee "$SCRATCH/cov_$n.log"; grep -q '^cdl' "$SCRATCH/cov_$n.log" && break; done; }
a=0; while [ $a -lt 35 ]; do one area$a "MODE='area' A0=$a A1=$((a+4))"; a=$((a+5)); done
one menu "MODE='menu'"
one two "MODE='two'"
