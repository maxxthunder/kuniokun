-- Downtown Special: enter a hidden mode on the Game Mode screen with the pad and print the mode bytes.
--   DIR = 'down' (the default): B + Down + Start, both characters marked as the computer's ($76AF, $76B0 = $80)
--   DIR = 'left' / 'right': controllers 3 and 4 kept apart ($7834 = $FF)
-- tools/special/run.sh tools/special/mode.lua
DIR = DIR or 'down'
MAXF = 40000
local M = emu.memType.nesMemory
local function show(t) at(function() print(t, 'row', rd(0x88), string.format('$76AF=%02X $76B0=%02X $7834=%02X', emu.read(0x76AF, M), emu.read(0x76B0, M), emu.read(0x7834, M))) end) end
for i = 1, 3 do wait(200) press({start=true}) end
wait(240) press({down=true}) wait(20)                       -- the second row
if DIR == 'down' then for i = 1, 20 do q[#q+1] = {down=true} end else press({down=true}) wait(20) for i = 1, 10 do q[#q+1] = {[DIR]=true} end end
show('before')
for i = 1, 10 do q[#q+1] = {[DIR]=true, b=true} end for i = 1, 4 do q[#q+1] = {[DIR]=true, b=true, start=true} end for i = 1, 6 do q[#q+1] = {[DIR]=true, b=true} end
wait(60) show('after')
wait(600) show('ten seconds on') S('mode_' .. DIR)
