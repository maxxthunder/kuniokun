-- The debug byte at $FFF6 (0 in every cart): set bit 7 in the ROM image, start a 1-player tournament, and
--   BTN = nil : write A into $DB when the match screen's check at $E899 runs (US carts), 3 and then 9 times, with a
--               screenshot of the match screen each time
--   BTN = 'a' / 'b' : play into the first match, hold Select and press that button on controller 1
-- Prints the match number ($0512) as it changes.
MAXF = 30000
emu.write(0x1FFF6, 0x80, emu.memType.nesPrgRom)
emu.addMemoryCallback(function(a, v) print(string.format('match := %d', v)) end, emu.callbackType.write, 0x512, 0x512)
wait(300) press({start=true}) wait(120) press({a=true}) wait(30) press({a=true}) wait(60) S('match1')
if not BTN then
  local poke = 0
  emu.addMemoryCallback(function() if poke > 0 then poke = poke - 1 emu.write(0xDB, 0x80, R) end end, emu.callbackType.exec, 0xE899, 0xE899)
  for i = 1, 3 do at(function() poke = 1 end) wait(120) S('step' .. i) end
  for i = 1, 9 do at(function() poke = 1 end) wait(100) end S('final')
else
  press({start=true}) wait(260) press({start=true}) wait(200) press({start=true}) wait(200) press({a=true}) wait(300)
  for i = 1, 10 do q[#q+1] = {select=true} end local t = {select=true} t[BTN] = true for i = 1, 4 do q[#q+1] = t end for i = 1, 6 do q[#q+1] = {select=true} end
  wait(200) S('after_' .. BTN)
end
