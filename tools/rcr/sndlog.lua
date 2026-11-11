-- Log the APU register writes of each sound in IDS (prepended, e.g. IDS = {0x0D, 0x15}) for tools/emu/apu.py.
-- Each sound is asked for from the same savestate of a running game: first STOP (prepended, a sound number that
-- silences the music, or nil), then the sound itself, by swapping the number of the next request at $FA43.
-- Prints "APU <name> <frame>:<reg>:<value> ..." (hex, frame counted from the request) per sound; music gets
-- MUSIC_FRAMES frames, effects FX_FRAMES.
MAXF = 60000
local want, fired, log, f0, frame = nil, false, nil, 0, 0
emu.addEventCallback(function() frame = frame + 1 end, emu.eventType.startFrame)
emu.addMemoryCallback(function() if want then emu.write(0x7FF, want, R) want = nil fired = true end end, emu.callbackType.exec, 0xFA43, 0xFA43)
emu.addMemoryCallback(function(a, v) local r = a & 0xFF if log and r ~= 0x14 and r ~= 0x16 then log[#log+1] = string.format('%x:%x:%x', frame - f0, a & 0xFF, v) end end, emu.callbackType.write, 0x4000, 0x4017)
local function ask(id) at(function() want = id fired = false end) wait_until(function() return fired end, {a=true}) end
to_game()
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, id in ipairs(IDS) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  if STOP then ask(STOP) wait(40) end
  at(function() log = {} f0 = frame end)
  if id > 0 then ask(id) end
  wait((id == 0 and 120) or (id < 0x14 or id > 0x3E) and (MUSIC_FRAMES or 1500) or (FX_FRAMES or 240))
  at(function() print(string.format('APU %s%02X ', PREFIX or 'snd', id) .. table.concat(log, ' ')) log = nil end)
end
