-- Game Boy helpers, prepended to test scripts by run.sh (after tools/emu/mesen_gb.py's prelude)
function pc() return emu.getState()['cpu.pc'] end
function bank() return emu.getState()['cart.prgBank'] end
function S(n) at(function() shot(n) end) end
function D(n) at(function() dump(n) end) end
-- safety: stop after MAXF frames (default 20,000)
local frames = 0
emu.addEventCallback(function() frames = frames + 1 if frames > (MAXF or 20000) then print('MAXF reached') emu.stop(1) end end, emu.eventType.startFrame)
-- Nintendo World Cup / Nekketsu Koukou Soccer-bu (Game Boy): title -> 1 PLAYER -> the PASSWORD box (five digits at
-- $C353-$C357, position $C348; Up adds 1, Right moves on, A enters it)
-- (the Japanese cart: one more A, digits at $C35F-$C363)
function soccer_prompt() wait(700) press({start=true}) wait(200) press({a=true}) wait(200) if REG == 'soccer' then press({a=true}) wait(200) press({a=true}) wait(200) end end
function soccer_type(code)
  for i = 1, #code do local d = tonumber(code:sub(i, i))
    for k = 1, d do press({up=true}, 2) wait(6) end
    if i < #code then press({right=true}, 2) wait(6) end end
end
