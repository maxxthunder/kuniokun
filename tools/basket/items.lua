-- Street Basket: load a password, set player 1's shirt, pants and shoes ($06E4-$06E6), finish the team screen and
-- print the five stats the game then works out ($0615 Stamina, $0619 Power, $061D Speed, $0621 Jump, $0625 Shoot;
-- 0-7, the screen shows one more bar). tools/basket/run.sh tools/basket/items.lua
MAXF = 60000
local function st(t) at(function() print(t, '->', rd(0x615), rd(0x619), rd(0x61D), rd(0x621), rd(0x625)) end) end
to_prompt() type_code('FE7E03') wait(200) press({a=true}) wait(200)
local snap
at(function() in_cpu(function() snap = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CASES or { {255,255,255}, {9,255,255}, {3,255,255}, {255,17,255}, {0,10,25}, {8,18,29}, {255,255,31} }) do
  at(function() in_cpu(function() emu.loadSavestate(snap) end) end) wait(2)
  at(function() emu.write(0x6E4, c[1], R) emu.write(0x6E5, c[2], R) emu.write(0x6E6, c[3], R) end)
  press({right=true}) wait(20) press({a=true}) wait(120) press({a=true}) wait(500) st(table.concat(c, ','))
end
