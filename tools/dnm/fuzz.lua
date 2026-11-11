-- Feed each of CODES (17-tile lists, prepended by fuzz.mjs) to the game's own decoder: on the password screen, with
-- the cursor on END, press A; when the decoder ($BE02, bank 3) starts on player 1 the code's tiles replace what it
-- read from the screen. A good code moves on to player 2's password, where END applies both.
-- Prints "F <n> <errors> <stats>": errors = the decoder's count in $2A at its RTS ($BF42).
MAXF = 2000000
local cur, res, err, st
emu.addMemoryCallback(function() if cur and dec_here() and rd(0x5A8) == 0 then for i = 1, 17 do emu.write(0x5E7 + i, cur[i], R) end end end, emu.callbackType.exec, 0xBE06, 0xBE06)
emu.addMemoryCallback(function() if cur and not res and dec_here() and rd(0x5A8) == 0 then res = true err = rd(0x2A) end end, emu.callbackType.exec, 0xBF42, 0xBF42)
to_password() goto_key(10, 5) wait(10)
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for n, code in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) cur = code res = false end) end) wait(2)
  press({a=true}, 2)
  wait_until(function() return res end, {}) wait(40)
  at(function() if err == 0 then
    for i = 1, 150 do table.insert(q, 1, {}) end
    for i = 1, 2 do table.insert(q, 1, {a=true}) end
    for i = 1, 6 do table.insert(q, 1, {}) end
    goto_key(10, 5, 1) table.insert(q, 1, table.remove(q))
  end end)
  at(function() print(string.format('F %d %d %s', IDS and IDS[n] or n, err, stats())) cur = nil end)
end
