-- Draw player 1 in poses of our choosing: POSES = {3, 8, ...} (default: the 63 of the players' table). The routine
-- that writes the sprites ($ED0E, fixed bank; it reads the pose at $ED3B) is given the pose for object 0 only, in the
-- mall (area 2, where nobody attacks); a shot q<pose>.png for each, and "BOX <pose> x0 y0 x1 y1" from the sprites
-- near the player, for cutting the figure out.
MAXF = 60000
local force, keep
local function back() if keep then emu.write(0xD3, keep, R) keep = nil end end
emu.addEventCallback(back, emu.eventType.startFrame)
emu.addMemoryCallback(function()
  back()
  if force and emu.getState()['cpu.x'] == 0 then keep = rd(0xD3) emu.write(0xD3, (keep & 0x80) | force, R) end
end, emu.callbackType.exec, 0xED3B, 0xED3B)
if not POSES then POSES = {} for p = 0, 62 do POSES[#POSES+1] = p end end
to_game() warp(2) wait(260)
for _, p in ipairs(POSES) do
  at(function() force = p end) wait(4) S('q' .. p)
  at(function() local x0, y0, x1, y1 = 255, 255, 0, 0
    local px = (rd(0x83) | rd(0x8C) << 8) - (rd(0xDC) | rd(0xDD) << 8)   -- the player's place on screen: only sprites near it
    for i = 0, 63 do local y, x = emu.read(i * 4, emu.memType.nesSpriteRam), emu.read(i * 4 + 3, emu.memType.nesSpriteRam)
      if y < 0xEF and math.abs(x + 4 - px) < 40 then x0, y0, x1, y1 = math.min(x0, x), math.min(y0, y), math.max(x1, x + 8), math.max(y1, y + 17) end end
    print('BOX', p, x0, y0, x1, y1) force = nil end) wait(2)
end
