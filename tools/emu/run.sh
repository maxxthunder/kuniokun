#!/bin/sh
# Run a Lua script headless in Mesen 2: tools/emu/run.sh <game> script.lua [ver]; tools/<game>/run.sh is this for its
# game. MESEN = a portable Mesen.exe (a settings.json beside it keeps its files off C:), SCRATCH = a scratch folder.
# tools/<game>/lib.lua is prepended after a REG="<ver>" line; output lands in $SCRATCH/<game>/<script>_<ver>/.
g=$1; s=$2; shift 2; T=$(cd "$(dirname "$0")/.." && pwd); R=$(cd "$T/../roms" && pwd -W); n=$(basename "$s" .lua)
pick() { v=${1:-$2}; shift 2; while [ $# -gt 1 ]; do [ "$1" = "$v" ] && r=$2; shift 2; done; rom=$R/$r; }
case $g in
  rcr) pick "$1" us us "River City Ransom (USA).nes" eu "Street Gangs (Europe).nes" jp "Downtown - Nekketsu Monogatari (Japan).nes";;
  dnm) pick "$1" jp jp "Downtown - Nekketsu Monogatari (Japan).nes"; libs="$T/rcr/lib.lua $T/dnm/lib.lua";;   # the same engine: rcr helpers first
  nwc) pick "$1" us us "Nintendo World Cup (USA).nes" us1 "Nintendo World Cup (USA) (Rev 1).nes" eu "Nintendo World Cup (Europe).nes" eu1 "Nintendo World Cup (Europe) (Rev 1).nes" eu2 "Nintendo World Cup (Europe) (Rev 2).nes" jp "Nekketsu Koukou Dodgeball-bu - Soccer Hen (Japan).nes";;
  hockey) pick "$1" jp jp "Ike Ike! Nekketsu Hockey-bu - Subette Koronde Dairantou (Japan).nes";;
  league) pick "$1" jp jp "Kunio-kun no Nekketsu Soccer League (Japan).nes";;
  kakutou) pick "$1" jp jp "Nekketsu Kakutou Densetsu (Japan).nes";;
  basket) pick "$1" jp jp "Nekketsu! Street Basket - Ganbare Dunk Heroes (Japan).nes";;
  march) pick "$1" jp jp "Downtown - Nekketsu Koushinkyoku - Soreyuke Daiundoukai (Japan).nes";;
  special) pick "$1" jp jp "Downtown Special - Kunio-kun no Jidaigeki Da yo Zenin Shuugou! (Japan).nes";;
  renegade) pick "$1" us us "Renegade (USA).nes" beta "Renegade (USA) (Beta).nes" jp "Nekketsu Kouha Kunio-kun (Japan).nes";;
  dodge) pick "$1" us us "Super Dodge Ball (USA).nes" jp "Nekketsu Koukou Dodgeball-bu (Japan).nes";;
  crash) pick "$1" us us "Crash 'n' the Boys - Street Challenge (USA).nes" jp "Bikkuri Nekketsu Shin Kiroku! - Harukanaru Kin Medal (Japan).nes";;
  gb) py=mesen_gb.py; pick "$1" kouha kouha "gb/Nekketsu Kouha Kunio-kun - Bangai Rantou Hen (Japan).gb" dd2 "gb/Double Dragon II (USA, Europe).gb"     soccer "gb/Nekketsu Koukou Soccer-bu - World Cup Hen (Japan).gb" nwc "gb/Nintendo World Cup (USA, Europe).gb"     dodge "gb/Nekketsu Koukou Dodgeball-bu - Kyouteki! Dodge Soldier no Maki (Japan).gb" march "gb/Downtown - Nekketsu Koushinkyoku - Dokodemo Daiundoukai (Japan).gb"     kiroku "gb/Bikkuri Nekketsu Shin Kiroku! - Dokodemo Kin Medal (Japan).gb" special "gb/Downtown Special - Kunio-kun no Jidaigeki Da yo Zenin Shuugou! (Japan).gb"     volley "gb/Nekketsu! Beach Volley Da yo Kunio-kun (Japan) (SGB Enhanced).gb";;
  *) echo "unknown game $g" >&2; exit 1;;
esac
: "${MESEN:?set MESEN to a portable Mesen.exe}"; : "${SCRATCH:?set SCRATCH to a scratch directory}"; export MESEN
o=$SCRATCH/$g/${n}_$v; mkdir -p "$o"
{ echo "REG=\"$v\""; cat ${libs:-"$T/$g/lib.lua"} "$s"; } > "$o/body.lua"
python "$T/emu/${py:-mesen_nes.py}" "$o/body.lua" "$rom"
