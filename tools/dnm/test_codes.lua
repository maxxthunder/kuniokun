-- Type each of CODES ({name, password, mode} triples, prepended) on the password screen with real pad presses.
-- mode "pw": END, then END on player 2's untouched password. mode "copy": the copy trick: COPY, END, COPY, END.
-- Prints "CODE <name> <stats()>" (or "CODE <name> WRONG" when the decoder refused player 1's password) and saves
-- <name>_typed.png and <name>.png (the STATUS screen afterwards). The screen is saved once and reloaded per code.
MAXF = 90000
local st, res, ok
emu.addMemoryCallback(function() if dec_here() and rd(0x5A8) == 0 and not res then res = true ok = rd(0x2A) == 0 end end, emu.callbackType.exec, 0xBF42, 0xBF42)
to_password()
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_pw(c[2]) wait(10) S(c[1]..'_typed')
  at(function() res = false end)
  if c[3] == 'copy' then press_copy(0) end
  press_end(0) wait(60)
  at(function() if not ok then print('CODE '..c[1]..' WRONG') return end
    local t = q q = {}
    if c[3] == 'copy' then press_copy(1) end
    press_end(1) wait(200)
    at(function() print('CODE '..c[1]..' '..stats()) end)
    press({right=true}) wait(20) press({right=true}) wait(20) press({a=true}) wait(150) S(c[1])
    for _, x in ipairs(t) do q[#q+1] = x end
  end)
end
