-- Type each password at the scenario menu and press Start. Prints "CODE <code> <digits as held> game=<$04C2>
-- mode=<$04BD> hard=<$06C0>" and saves <code>.png (the screen about seven seconds later).
MAXF = 120000
local CODES = {'1323','2437','6088','4994','6342','7153','8368','6562','0508','9250','7031','4728','0000','1324'}
local st
to_prompt()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_digits(c) wait(6)
  local dg
  at(function() dg = string.format('%d%d%d%d', rd(0x4FE), rd(0x4FF), rd(0x500), rd(0x501)) end)
  press({start=true}) wait(420)
  at(function() print(string.format('CODE %s %s game=%d mode=%d hard=%d', c, dg, rd(0x4C2), rd(0x4BD), rd(0x6C0))) end)
  S(c)
end
