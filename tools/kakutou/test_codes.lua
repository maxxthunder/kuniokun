-- Type each of CASES ({label, {12 tiles}}, prepended: node tools/kakutou/build_codes.mjs lua) on the kana keyboard,
-- press END and go on to the status screen. Prints "CASE <label> ERR <$05EA> REC <record>" and saves <label>.png.
MAXF = 200000
to_fighter()
press({right=true}) wait(20) press({a=true}) wait(60)
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, c in ipairs(CASES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  type_tiles(c[2]) wait(6) key(0xff) wait(60)
  at(function() print('CASE ' .. c[1] .. ' ERR ' .. tiles(0x5EA, 1) .. ' REC ' .. tiles(0x5AC, 12)) end)
  for i = 1, 3 do press({a=true}) wait(70) end
  S(c[1])
end
