-- Every shop with every pose forced: a shop's picture is objects drawn by $ED0E (fixed bank; character set $CB,X,
-- pose $D3,X) from the pose tables of banks 6 and 7 (39 pointers at $8000). In each of the 24 shops every object is
-- drawn in each pose of its set in turn, two frames each, so the tile log (shopposes.chrhex, a forced run for
-- tools/emu/chrsheet.py and tools/rcr/chrleft.py) has every tile the shops' pose tables can show with that shop's
-- pages. Prints "SET <shop> <set> <poses>" for each set met.
MAXF = 400000
local function inshop() return rd(0x3E) & 0x80 ~= 0 end
local want, id
emu.addMemoryCallback(function() if want and not inshop() then emu.write(0x686, want, R) emu.write(0x36, rd(0x36) | 0x40, R) emu.write(0x37, rd(0x37) | 0x40, R) end end, emu.callbackType.exec, 0x8BB0, 0x8BB0)
local M = emu.memType.nesMemory
local function w(a) return emu.read(a, M) | emu.read(a + 1, M) << 8 end
-- a set's number of poses: its table runs to the next table, the last one to the first pose it points at
local len, told = nil, {}
local function poses(cs)
  if not len then len = {} local t, lo = {}, 0xC000
    for i = 0, 38 do t[i] = w(0x8000 + 2 * i) end
    for i = 0, 38 do local nxt = 0xC000 for j = 0, 38 do if t[j] > t[i] and t[j] < nxt then nxt = t[j] end end len[i] = {t[i], nxt} end
    for i = 0, 38 do if len[i][2] == 0xC000 then local a = len[i][1] while a < lo do local p = w(a) if p > a and p < lo then lo = p end a = a + 2 end len[i][2] = lo end end
    for i = 0, 38 do len[i] = math.min(127, (len[i][2] - len[i][1]) // 2) end end
  return len[cs] or 0
end
local fr, keep = 0, nil
local function back() if keep then emu.write(0xD3 + keep[1], keep[2], R) keep = nil end end
emu.addEventCallback(function() back() fr = fr + 1 end, emu.eventType.startFrame)
emu.addMemoryCallback(function()
  back()
  if not inshop() or want then return end
  local x = emu.getState()['cpu.x'] local v, cs = rd(0xD3 + x), rd(0xCB + x)
  local n = cs < 39 and poses(cs) or 0
  if n > 0 and not told[id .. ':' .. cs] then told[id .. ':' .. cs] = true print('SET', id, cs, n) end
  if n > 0 and v & 0x7F ~= 0x7F then keep = { x, v } emu.write(0xD3 + x, (v & 0x80) | ((fr // 2) % n), R) end
end, emu.callbackType.exec, 0xED3B, 0xED3B)
to_game() warp(2) wait(260)
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for i = (FROM or 0), (TO or 23) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) want = i id = i end) wait(260)
  at(function() want = nil end) wait(100) S(string.format('p%02d', i)) wait(200)
end
chr_dump('shopposes')
