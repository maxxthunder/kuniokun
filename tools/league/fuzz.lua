-- Put each of CODES (prepended: node tools/league/fuzz.mjs gen N) into the password digits on the menu, go on to the
-- league and print "CODE <code> <state()>" for fuzz.mjs check.
MAXF = 400000
local st
to_edit()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  poke_code(c) wait(2) go()
  at(function() print('CODE ' .. c .. ' ' .. state()) end)
end
