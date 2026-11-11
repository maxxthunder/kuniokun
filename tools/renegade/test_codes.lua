-- Renegade: the three level select codes at the title menu. Controller 2 holds one direction while controller 1
-- presses six; the mission chosen is $0700 (0 = none). Prints "code <n> mission <m>" and saves code<n>.png.
MAXF = 30000
local p2 = nil
emu.addEventCallback(function() if p2 then emu.setInput(p2, 0, 1) end end, emu.eventType.inputPolled)   -- port 0, subport 1 = controller 2
local CODES = {{'left', {'down','up','right','up','left','up'}}, {'down', {'up','down','left','down','right','down'}}, {'up', {'down','down','up','up','right','left'}}, {false, {}}}
local st
wait(WAIT or 400) S('title')
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for i, c in ipairs(CODES) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) end) wait(2)
  at(function() p2 = c[1] and {[c[1]]=true} or nil end) wait(10)
  for _, b in ipairs(c[2]) do press({[b]=true}, 3) wait(4) end
  press({start=true}) at(function() p2 = nil end) wait(60)
  at(function() print('code', i, 'mission', rd(0x700)) end) wait(600) S('code' .. i)
end
