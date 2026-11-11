-- Put each of CASES (prepended: node tools/kakutou/fuzz.mjs gen N) into the password keyboard's buffer, press END and
-- print "CASE <12 tiles> ERR <$05EA> REC <the fighter record at $05AC>" for fuzz.mjs check.
MAXF = 400000
to_fighter()
press({right=true}) wait(20) press({a=true}) wait(60)
kgoto(10, 5) wait(4)
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CASES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  at(function() for i = 0, 11 do emu.write(0x5AC + i, 0xEE, R) end end)
  poke_tiles(c) wait(2) press({a=true}, 2) wait(40)
  at(function() local t = {} for _, x in ipairs(c) do t[#t+1] = string.format('%02x', x) end
    print('CASE ' .. table.concat(t, ' ') .. ' ERR ' .. tiles(0x5EA, 1) .. ' REC ' .. tiles(0x5AC, 12)) end)
end
