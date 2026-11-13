-- Put in front of a play script: sprshot(label, sx, half) saves <label>.png and prints "MASK <label> x,y,<hex> ..."
-- for every sprite whose middle is within half pixels of screen X sx: the sprite's place and which of its pixels are
-- drawn (8 or 16 rows, a bit per pixel). Call it from an endFrame callback, when the picture and the sprite table
-- are the same frame's. The tiles are read part-way down the next frame: at the frame's end the pages of the text
-- window are banked in, not the play area's. tools/emu/sprcut.py cuts the figure out of the shot with it.
local ctrl = 0   -- the last value written to $2000: bit 5 is the sprites' height, bit 3 their tile table
emu.addMemoryCallback(function(a, v) ctrl = v end, emu.callbackType.write, 0x2000, 0x2000)
function sprshot(label, sx, half)
  local O, P, spr = emu.memType.nesSpriteRam, emu.memType.nesPpuMemory, {}
  for i = 0, 63 do local y, tile, at, x = emu.read(i * 4, O), emu.read(i * 4 + 1, O), emu.read(i * 4 + 2, O), emu.read(i * 4 + 3, O)
    if y < 0xEF and math.abs(x + 4 - sx) < half then spr[#spr + 1] = { x, y + 1, tile, at } end end
  shot(label)
  local cb
  cb = emu.addMemoryCallback(function()
    local sl = emu.getState()['ppu.scanline']
    if sl < 40 or sl > 120 then return end
    emu.removeMemoryCallback(cb, emu.callbackType.exec, 0x8000, 0xFFFF)
    local t, tall = {}, ctrl & 0x20 ~= 0
    for _, s in ipairs(spr) do local tile, at = s[3], s[4]
      local n, rows = tall and 16 or 8, {}
      local base = tall and (tile & 1) * 0x1000 + (tile & 0xFE) * 16 or (ctrl & 8) * 0x200 + tile * 16
      for r = 0, n - 1 do local rr = at & 0x80 ~= 0 and n - 1 - r or r
        local a = base + (rr >= 8 and 16 or 0) + rr % 8
        local b = emu.read(a, P) | emu.read(a + 8, P)
        if at & 0x40 ~= 0 then local f = 0 for k = 0, 7 do if b & (1 << k) ~= 0 then f = f | (0x80 >> k) end end b = f end
        rows[#rows + 1] = string.format('%02x', b) end
      t[#t + 1] = s[1] .. ',' .. s[2] .. ',' .. table.concat(rows) end
    print('MASK ' .. label .. ' ' .. table.concat(t, ' ') .. ' ctrl ' .. ctrl)
  end, emu.callbackType.exec, 0x8000, 0xFFFF)
end
