-- Open every shop in turn: the shop number is $0686 and $8BB0 (bank 4) enters it when the door bits of $36/$37 are
-- set, so both are written each time that routine runs. Prints "SHOP <n> in <1|0>" and saves s<nn>.png.
-- BUY = true: with $999 in hand, buys each of the shop's first six entries as well (A five times), b<nn>_<k>.png.
-- ONLYSUB = true skips the tour of the shops and does the SUB part alone.
-- EATIN = true answers No where a shop then asks "Will that order be to go?" (Right, A after the purchase).
-- FROM, TO: the first and last shop of the tour (0 and 31).
-- POSELOG = true: prints "POSES <shop> <set> <pose> ..." at the end: the poses the shop's objects were drawn in
-- ($ED3B, fixed bank: character set $CB,X, pose $D3,X).
MAXF=400000
local function inshop() return rd(0x3E) & 0x80 ~= 0 end
local want
emu.addMemoryCallback(function() if want and not inshop() then emu.write(0x686, want, R) emu.write(0x36, rd(0x36) | 0x40, R) emu.write(0x37, rd(0x37) | 0x40, R) end end, emu.callbackType.exec, 0x8BB0, 0x8BB0)
local nat, cur = {}, nil
if POSELOG then emu.addMemoryCallback(function() if cur and inshop() then local x = emu.getState()['cpu.x']
  local k = cur .. ' ' .. rd(0xCB + x) nat[k] = nat[k] or {} nat[k][rd(0xD3 + x) & 0x7F] = true end end, emu.callbackType.exec, 0xED3B, 0xED3B) end
to_game() warp(2) wait(260)
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
local function eatin() if EATIN then press({right=true}) wait(20) press({a=true}) wait(200) end end
for id=(FROM or 0),(ONLYSUB and -1 or TO or 31) do
  at(function() in_cpu(function() emu.loadSavestate(st) end) want = id cur = id end) wait(260)
  at(function() print('SHOP', id, 'in', inshop() and 1 or 0, 'x686', rd(0x686)) want = nil end)
  S(string.format('s%02d', id))
  if BUY and id < 24 then for k = 0, 5 do
    at(function() in_cpu(function() emu.loadSavestate(st) end) want = id cur = id end) wait(260)
    at(function() want = nil emu.write(0x4C8, 0x99, R) emu.write(0x4C9, 9, R) end)
    for j = 1, k do press({down=true}) wait(12) end
    for j = 1, 5 do press({a=true}) wait(70) end eatin() S(string.format('b%02d_%d', id, k))
  end end
end
-- SUB = true: the three shops whose first page is a list of kinds (10 Sushi Bar, 12 Happy Feet Shoes, 17 Merv's):
-- each kind is opened and each of its five entries bought, c<nn>_<kind>_<entry>.png
if SUB then for _, id in ipairs({10, 12, 17}) do for c = 0, 2 do for j = 0, 4 do
  at(function() in_cpu(function() emu.loadSavestate(st) end) want = id cur = id end) wait(260)
  at(function() want = nil emu.write(0x4C8, 0x99, R) emu.write(0x4C9, 9, R) end)
  for n = 1, c do press({down=true}) wait(12) end
  press({a=true}) wait(70)
  for n = 1, j do press({down=true}) wait(12) end
  for n = 1, 4 do press({a=true}) wait(70) end eatin() S(string.format('c%02d_%d_%d', id, c, j))
end end end end
if POSELOG then at(function() for k, v in pairs(nat) do local t = {} for p in pairs(v) do t[#t+1] = p end table.sort(t) print('POSES ' .. k .. ' ' .. table.concat(t, ' ')) end end) end
chr_dump('shops')
