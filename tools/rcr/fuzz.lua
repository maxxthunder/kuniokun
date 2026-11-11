-- Feed each of CODES (a list of 33-tile lists, prepended by fuzz.mjs) to the game's own decoder: on the PASSWORD
-- screen, with the cursor on END, press A; when the decoder ($BD82, bank 3) starts on player 1 the 33 tiles of the
-- code replace what it read from the screen. A good code moves on to player 2's password, where END applies both.
-- Prints "F <n> <ok> <stats>": ok = 1 when the decoder left its error count $2A at 0, stats = stats() afterwards.
-- One savestate, reloaded per code.
MAXF = 2000000
local cur, res, ok, st
emu.addMemoryCallback(function()
  if cur and rd(0x5A8) == 0 and emu.read(0xBE4D, emu.memType.nesMemory) == 0x0D then
    for i = 1, 33 do emu.write(0x5C5 + i, cur[i], R) end
  end end, emu.callbackType.exec, 0xBD82, 0xBD82)
local function done() if cur and not res and rd(0x5A8) == 0 and emu.read(0xBE4D, emu.memType.nesMemory) == 0x0D then res = true ok = rd(0x2A) == 0 and 1 or 0 end end
emu.addMemoryCallback(done, emu.callbackType.exec, 0xBE4C, 0xBE4C)
emu.addMemoryCallback(done, emu.callbackType.exec, 0xBDD8, 0xBDD8)
to_password() goto_key(10, 5) wait(10)
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for n, code in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) cur = code res = false end) end) wait(2)
  press({a=true}, 2)
  wait_until(function() return res end, {}) wait(40)
  at(function() if ok == 1 then   -- queued in front: player 2's END, then time to get back to the game
    for i = 1, 150 do table.insert(q, 1, {}) end
    for i = 1, 2 do table.insert(q, 1, {a=true}) end
    for i = 1, 6 do table.insert(q, 1, {}) end
    goto_key(10, 5, 1) table.insert(q, 1, table.remove(q))
  end end)
  at(function() print(string.format('F %d %d %s', IDS and IDS[n] or n, ok, stats())) cur = nil end)
  if SHOTS and SHOTS[n] then S(SHOTS[n]) end
end
