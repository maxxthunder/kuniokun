-- Open every shop in turn: the shop number is $0686 and $8BB0 (bank 4) enters it when the door bits of $36/$37 are
-- set, so both are written each time that routine runs. Prints "SHOP <n> in <1|0>" and saves s<nn>.png.
MAXF=160000
local function inshop() return rd(0x3E) & 0x80 ~= 0 end
local want
emu.addMemoryCallback(function() if want and not inshop() then emu.write(0x686, want, R) emu.write(0x36, rd(0x36) | 0x40, R) emu.write(0x37, rd(0x37) | 0x40, R) end end, emu.callbackType.exec, 0x8BB0, 0x8BB0)
to_game() warp(2) wait(260)
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for id=0,31 do
  at(function() in_cpu(function() emu.loadSavestate(st) end) want = id end) wait(260)
  at(function() print('SHOP', id, 'in', inshop() and 1 or 0, 'x686', rd(0x686)) want = nil end)
  S(string.format('s%02d', id))
end
chr_dump('shops')
