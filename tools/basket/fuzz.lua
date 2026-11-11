-- Put each of CODES (prepended: node tools/basket/fuzz.mjs gen N) into the password digits with the cursor on the
-- last one, press A and print "CODE <code> <state()>" for fuzz.mjs check. A refused password leaves every field 0.
MAXF = 400000
local st
to_prompt()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  at(function() emu.write(0x6D2, 0xEE, R) emu.write(0x6D3, 0xEE, R) emu.write(0x6D4, 0xEE, R) emu.write(0x3D1, 5, R) end)
  poke_code(c) wait(2) press({a=true}, 2) wait(6)
  at(function() print('CODE ' .. c .. ' ' .. state()) end)
end
