-- Buy single entries from the shops that open a list of kinds first, with the picture of the thing logged.
-- JOBS = {{shop, kind, entry}, ...} (kind -1: the shop has no kinds); NO = true answers No to "Will that order be
-- to go?" (Merv's and Hack's, 17 and 18), so the meal is eaten in. Prints "THING <shop> <kind> <entry> pose <p>
-- item <n> 0687=<xx>" for each pose the thing bought (character set 28) is drawn in. STEPS = true: a shot a step.
-- Default: every entry of Merv's and Hack's eaten in.
if not JOBS then JOBS = {} NO = true for _, s in ipairs({17, 18}) do for c = 0, 2 do for j = 0, 4 do JOBS[#JOBS+1] = {s, c, j} end end end end
MAXF = 400000
local function inshop() return rd(0x3E) & 0x80 ~= 0 end
local want, cur, tag
emu.addMemoryCallback(function() if want and not inshop() then emu.write(0x686, want, R) emu.write(0x36, rd(0x36) | 0x40, R) emu.write(0x37, rd(0x37) | 0x40, R) end end, emu.callbackType.exec, 0x8BB0, 0x8BB0)
local seen = {}
emu.addMemoryCallback(function() if cur and inshop() then local x = emu.getState()['cpu.x']
  if rd(0xCB + x) == 28 then local k = tag .. ' pose ' .. (rd(0xD3 + x) & 0x7F) .. ' item ' .. rd(0x68F) .. ' 0687=' .. string.format('%02X', rd(0x687)) if not seen[k] then seen[k] = true print('THING ' .. k) end end end end, emu.callbackType.exec, 0xED3B, 0xED3B)
to_game() warp(2) wait(260)
local st
at(function() in_cpu(function() st = emu.createSavestate() end) end) wait(2)
for _, job in ipairs(JOBS) do local id, c, j = job[1], job[2], job[3]
  at(function() in_cpu(function() emu.loadSavestate(st) end) want = id cur = id tag = id .. ' ' .. c .. ' ' .. j end) wait(260)
  at(function() want = nil emu.write(0x4C8, 0x99, R) emu.write(0x4C9, 9, R) end) wait(40)
  local name = string.format('e%02d_%d_%d', id, c, j)
  if c >= 0 then for n = 1, c do press({down=true}) wait(12) end press({a=true}) wait(130) end   -- the kind
  for n = 1, j do press({down=true}) wait(12) end press({a=true}) wait(70)                       -- the entry
  if STEPS then S(name .. '_1') end
  press({a=true}) wait(70)                                                                       -- Yes
  if STEPS then S(name .. '_2') end
  if NO then press({right=true}) wait(20) end press({a=true})                                    -- to go? No
  for n = 1, 4 do wait(60) if STEPS or n == 2 then S(name .. '_' .. (2 + n)) end end
end
chr_dump('shopitems')
