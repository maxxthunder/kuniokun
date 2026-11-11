-- Type each of CODES (prepended by the caller, or the default list) with the pad and go on to the league screen.
-- Prints "CODE <code> <state()>" and saves <code>.png.
MAXF = 200000
CODES = CODES or {'ED59FAA23F','DEAD950071','0A35CDA19C','089B03DAD8','DD69FAA630','9EED950472','0936CDB5A9','049F03EEE5','DD590ABA0E','9EADD51840','0935CEB9AA','049B07E2E6','8D9C84F44C','BAC80BEAB5','1234567890'}
local st
to_edit()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_code(c) wait(6) go()
  at(function() print('CODE ' .. c .. ' ' .. state()) end)
  S(c)
end
