-- Soccer Hen (Japan): type each of CODES (prepended) at the PASSWORD prompt (four digits at $F1-$F4) and press Start.
-- Prints "CODE <code> <digits as the game holds them> match=<$FF> cont=<$DD bit 3>" and saves <code>.png.
MAXF = 120000
local st
to_prompt()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_digits(c) wait(6)
  local dg
  at(function() dg = string.format('%d%d%d%d', rd(0xF1), rd(0xF2), rd(0xF3), rd(0xF4)) end)
  press({start=true}) wait(260)
  at(function() print(string.format('CODE %s %s match=%d cont=%d', c, dg, rd(0xFF), rd(0xDD) >> 3 & 1)) end)
  S(c)
end
