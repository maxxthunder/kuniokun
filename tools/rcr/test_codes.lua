-- Type each of CODES ({name, password} pairs, prepended) on the PASSWORD screen with real pad presses, END, then END
-- on player 2's untouched password. Prints "CODE <name> <stats()>" (or "CODE <name> WRONG" when the decoder refused
-- it) and saves <name>_typed.png (the typed password, before END), <name>.png (the STATUS screen afterwards) and
-- <name>_items.png (BELONGINGS). The screen is saved once and reloaded per code.
MAXF = 60000
local st, res, ok
local function done() if rd(0x5A8) == 0 and not res and emu.read(0xBE4D, emu.memType.nesMemory) == 0x0D then res = true ok = rd(0x2A) == 0 end end
emu.addMemoryCallback(done, emu.callbackType.exec, 0xBE4C, 0xBE4C)
emu.addMemoryCallback(done, emu.callbackType.exec, 0xBDD8, 0xBDD8)
to_password()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_pw(c[2]) wait(10) S(c[1]..'_typed')
  at(function() res = false end)
  press_end(0) wait(60)
  at(function() if not ok then print('CODE '..c[1]..' WRONG') return end
    -- queued in front, last first: STATUS and BELONGINGS shots, the stats line, player 2's END
    local t = q q = {}
    press_end(1) wait(200)
    at(function() print('CODE '..c[1]..' '..stats()) end)
    -- END leaves the Start menu open with the cursor on PASSWORD; Right steps on to LEVEL, STATUS, HELP
    press({right=true}) wait(20) press({right=true}) wait(20) press({a=true}) wait(150) S(c[1])
    press({b=true}) wait(90) for i = 1, 3 do press({left=true}) wait(20) end press({a=true}) wait(150) S(c[1]..'_items')
    for _, x in ipairs(t) do q[#q+1] = x end
  end)
end
