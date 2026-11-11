-- Counts the reads of CHR ROM through the PPU data port ($2007) per 1 KB page while the opening screens and five areas load: the pages the
-- game uses as data, not as tiles. tools/rcr/run.sh tools/rcr/rd2007.lua
MAXF = 12000
local hits, n = {}, 0
emu.addMemoryCallback(function()
  local s = emu.getState()
  local v = s['ppu.videoRamAddr'] or s['ppu.busAddress'] or -1
  if v >= 0 and v < 0x2000 then
    local c = emu.convertAddress(v, emu.memType.nesPpuMemory)
    local k = c and (c.address // 0x400) or -1
    hits[k] = (hits[k] or 0) + 1 n = n + 1
  end
end, emu.callbackType.read, 0x2007, 0x2007)
to_game()
for _, a in ipairs({0, 5, 12, 20, 30}) do warp(a) wait(300) end
at(function() local t = {} for k, c in pairs(hits) do t[#t+1] = string.format('%02X:%d', k, c) end table.sort(t) print('R2007', n, table.concat(t, ' ')) end)
wait(10)
