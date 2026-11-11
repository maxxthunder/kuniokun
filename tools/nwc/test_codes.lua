-- Type each of CODES (prepended) at the PASSWORD prompt with the pad and press Start. Prints "CODE <code> <digits
-- as the game holds them> match=<$0106> team=<$0514> cont=<$E7 bit 3>" and saves <code>.png 200 frames later.
MAXF = 120000
local st
to_prompt()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_digits(c) wait(6)
  local dg
  at(function() dg = string.format('%d%d%d%d%d', rd(0x2C), rd(0x2D), rd(0x2E), rd(0x2F), rd(0x30)) end)
  press({start=true}) wait(200)
  at(function() print(string.format('CODE %s %s match=%d team=%d cont=%d', c, dg, rd(0x106), rd(0x514), rd(0xE7) >> 3 & 1)) end)
  S(c)
end
