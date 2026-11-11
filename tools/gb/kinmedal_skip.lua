-- Kin Medal: a normal game, the 400 m hurdles played with a mashing pad until a race between two computer teams
-- late in the event ($C10C >= 5, $C0B0 and $C0B1 with bit 7), then Start (pause) and Down + A + Select held.
-- tools/gb/run.sh tools/gb/kinmedal_skip.lua kiroku
MAXF = 60000
local M = emu.memType.gameboyMemory
local function r(a) return emu.read(a, M) end
local function st() return string.format('state %02X/%02X C10C=%02X C0B0=%02X C0B1=%02X C4C3=%02X', r(0xC000), r(0xC001), r(0xC10C), r(0xC0B0), r(0xC0B1), r(0xC4C3)) end
local calls, phase, t = 0, 0, 0
emu.addMemoryCallback(function() calls = calls + 1 end, emu.callbackType.exec, 0x16CC, 0x16CC)
emu.addMemoryCallback(function() print('check passed ($16E3)', st()) end, emu.callbackType.exec, 0x16E3, 0x16E3)
emu.addEventCallback(function()
  if phase == 0 then return end
  t = t + 1
  if phase == 1 then                                   -- mash until the race wanted is running
    if r(0xC000) == 1 and r(0xC001) == 2 and r(0xC10C) >= 5 and r(0xC0B0) & r(0xC0B1) >= 0x80 then phase, t = 2, 0 print('race found', st())
    else emu.setInput(t % 4 < 2 and {a=true} or {right=true}, 0) end
  elseif phase == 2 then                               -- let it run two seconds, then pause
    if t == 120 then shot('race') end
    if t > 120 and t < 124 then emu.setInput({start=true}, 0) end
    if t == 180 then print('paused', st(), 'calls', calls) shot('paused') phase, t = 3, 0 end
  elseif phase == 3 then
    emu.setInput({down=true, a=true, select=true}, 0)
    if t == 30 then print('held 30 frames', st(), 'calls', calls) phase, t = 4, 0 end
  elseif phase == 4 then
    if t == 120 then shot('after2s') print('2 s on', st()) end
    if t == 600 then shot('after10s') print('10 s on', st()) emu.stop(0) end
  end
end, emu.eventType.inputPolled)
wait(1700) for i = 1, 2 do press({start=true}) wait(150) end
press({a=true}) wait(120) for i = 1, 5 do press({a=true}) wait(120) end
at(function() phase = 1 end) wait(50000)
