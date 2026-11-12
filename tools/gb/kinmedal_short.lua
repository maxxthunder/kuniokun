-- Kin Medal: a Short game from list entry EV + 1 (default the fifth, the judo), played with a mashing pad until a
-- pairing of two computer teams with $C10C >= 5 comes up in an event that has the check ($C000 = 4 or 5); then
-- Start a few seconds in and Down + A + Select. Prints each event, each pairing shown and what the check does.
-- The mode menu is $C000 = 7 (Start is pressed until it is up), the team screens 9 and 8 (A), the town 6.
-- TEAM = {'right'} (or 'down', or both) moves the cursor on the team screen first, to play another team.
-- tools/gb/run.sh tools/gb/kinmedal_short.lua kiroku
EV = EV or 4
MENU = 7
MAXF = 45000
local M = emu.memType.gameboyMemory
local function r(a) return emu.read(a, M) end
local t, lastev, lastp, phase, pt = 0, nil, nil, 0, 0
started = false
nav = nil t0 = 0
local seen16 = {}
emu.addMemoryCallback(function() local e = r(0xC000) if not seen16[e] then seen16[e] = true print('16CC first called in event', e, 'frame', t, string.format('state %02X C10C=%02X C0B0=%02X C0B1=%02X', r(0xC001), r(0xC10C), r(0xC0B0), r(0xC0B1))) end end, emu.callbackType.exec, 0x16CC, 0x16CC)
emu.addMemoryCallback(function() print('check passed', 'event', r(0xC000), 'frame', t) end, emu.callbackType.exec, 0x16E3, 0x16E3)
local navt, seq = 0, nil
emu.addEventCallback(function()
  if not nav or started then return end
  if nav == 0 then                       -- Start now and then until the mode menu's state ($C000 = 8) has held for 4 seconds
    local st = string.format('%02X/%02X', r(0xC000), r(0xC001)) if st ~= navlast then navlast = st print('nav', t0, st) end
    navt = (r(0xC000) == MENU) and navt + 1 or 0
    if navt > 240 then nav, navt = 1, 0 seq = {'down', 'a'} for i = 1, EV do seq[#seq+1] = 'down' end seq[#seq+1] = 'a' print('menu ready') shot('k0')
    elseif r(0xC000) ~= MENU and t0 % 90 < 4 then emu.setInput({start=true}, 0) end
    t0 = t0 + 1 return
  end
  navt = navt + 1 local i, k = navt // 50 + 1, navt % 50
  if i > #seq then shot('k3') started = true return end
  if k == 49 then shot('s' .. i) end
  emu.setInput(k < 10 and {[seq[i]]=true} or {}, 0)
end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not started then return end t = t + 1
  local ev = r(0xC000)
  if ev ~= lastev then lastev = ev print('frame', t, 'event', ev, 'C10C', r(0xC10C)) end
  if ev ~= 0 and ev ~= 6 and ev ~= 8 and r(0xC001) == 2 and (r(0xC10C) .. '/' .. ev) ~= lastp then lastp = r(0xC10C) .. '/' .. ev print('  pairing', r(0xC10C), 'event', ev, string.format('%02X %02X', r(0xC0B0), r(0xC0B1)), 'frame', t) end
  if phase == 0 and (ev == 4 or ev == 5) and r(0xC001) == 2 and r(0xC10C) >= 5 and r(0xC0B0) & r(0xC0B1) >= 0x80 then phase, pt = 1, 0 print('race found in event', ev, 'frame', t) end
  if phase == 1 then pt = pt + 1
    if pt == 400 then shot('race') end
    if pt > 400 and r(0xC001) ~= 5 and pt < 1000 then emu.setInput((pt % 40 < 4) and {start=true} or {}, 0) if r(0xC001) ~= 2 and r(0xC001) ~= 5 then print('left the bout: state', string.format('%02X/%02X', r(0xC000), r(0xC001))) phase = 2 end return end
    if r(0xC001) == 5 and not pz then pz = pt shot('paused') print('paused: state', string.format('%02X/%02X', r(0xC000), r(0xC001)), 'frame', t) end
    if pz and pt < pz + 60 then emu.setInput({}, 0) return end
    if pz and pt < pz + 100 then emu.setInput({down=true, a=true, select=true}, 0) return end
    if pz and pt == pz + 100 then print('after code: state', string.format('%02X/%02X C4C3=%02X', r(0xC000), r(0xC001), r(0xC4C3))) end
    if pz and pt == pz + 400 then shot('after') print('5 s on: state', string.format('%02X/%02X', r(0xC000), r(0xC001))) phase = 2 end
    emu.setInput({}, 0) return
  end
  if ev == 6 then local k = t % 200 emu.setInput(((k % 20 < 4) and (k < 40 and {right=true} or k < 120 and {down=true} or (k >= 140 and k < 144) and {a=true})) or {}, 0)
  elseif ev == 9 and TEAM and (t9 or 0) < 200 then t9 = (t9 or 0) + 1    -- the team screen: move to another team first
    local k = t9 % 50 emu.setInput(t9 > 60 and k < 8 and {[TEAM[math.min(#TEAM, (t9 - 60) // 50 + 1)]]=true} or {}, 0)
  elseif ev == 8 or ev == 7 or ev == 9 then emu.setInput(t % 30 < 4 and {a=true} or {}, 0)
  else emu.setInput(t % 4 < 2 and {a=true} or {right=true}, 0) end
  if t % 4000 == 0 then shot('n' .. t // 4000) end
end, emu.eventType.inputPolled)
wait(1700) at(function() nav = 0 end) wait(3000)
at(function() started = true end) wait(40000)
