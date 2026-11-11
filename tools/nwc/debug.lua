-- The debug byte at $FFF6 (0 in every cart): set bit 7 in the ROM image, start a 1-player tournament, and
--   BTN = nil : press A on controller 2 on the match screen ($E899 reads $DB), 3 and then 9 times, with a
--               screenshot of the match screen
--   BTN = 'a' / 'b' : play into the first match, hold Select and press that button on controller 1
-- Prints the match number ($0512) as it changes.
-- Controller 2 needs a pad in port 2, which Mesen does not plug in by itself. In Mesen's settings.json:
--   {"Nes":{"AutoConfigureInput":false,"Port1":{"Type":"NesController"},"Port2":{"Type":"NesController"}}}
-- and then emu.setInput(buttons, 0, 1) is controller 2.
MAXF = 30000
emu.write(0x1FFF6, 0x80, emu.memType.nesPrgRom)
emu.addMemoryCallback(function(a, v) print(string.format('match := %d', v)) end, emu.callbackType.write, 0x512, 0x512)
wait(300) press({start=true}) wait(120) press({a=true}) wait(60) S('team')
if not BTN then
  local p2 = 0
  emu.addEventCallback(function() if p2 > 0 then p2 = p2 - 1 emu.setInput({a=true}, 0, 1) end end, emu.eventType.inputPolled)
  for i = 1, 3 do at(function() p2 = 3 end) wait(40) end S('step3')
  for i = 1, 9 do at(function() p2 = 3 end) wait(40) end S('final')
else
  press({a=true}) wait(60) press({start=true}) wait(260) press({start=true}) wait(200) press({start=true}) wait(200) press({a=true}) wait(300)
  for i = 1, 10 do q[#q+1] = {select=true} end local t = {select=true} t[BTN] = true for i = 1, 4 do q[#q+1] = t end for i = 1, 6 do q[#q+1] = {select=true} end
  wait(200) S('after_' .. BTN)
end
