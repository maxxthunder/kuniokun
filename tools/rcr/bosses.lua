-- Bring each boss on screen in play: go to his area with every flag set but his own, go for the gang with their
-- Stamina held at 1, and the boss comes in when the area's list says (lists at $B548, bank 9: mostly after four).
-- Prints "BOSS <area> <id> seen <1|0>"; KILL = true holds the bosses' Stamina at 1 too (for the ending).
MAXF = 90000
local T = { {4,{0x0F},0x0080,0}, {5,{0x09},0x0008,4}, {7,{0x17},0x0001,0}, {8,{0x0D,0x0E},0x0300,0}, {11,{0x0C},0x0040,4}, {15,{0x0B},0x0020,4},
  {16,{0x0A},0x0010,4}, {22,{0x10},0x0400,0}, {28,{0x12},0x1000,4}, {29,{0x11},0x0800,4}, {31,{0x13},0x2000,4}, {32,{0x14,0x15},0xC000,4},
  {33,{0x18},0x0004,0}, {34,{0x16},0x0000,0} }
local cur, seen, inv = nil, {}, false
emu.addEventCallback(function()
  if inv then emu.write(0x4BF, 63, R) emu.write(0x4C0, 63, R) for a = 0x49F, 0x4BB, 4 do emu.write(a, 63, R) end end
  if not cur or rd(0x42) ~= cur[1] then return end
  local n = 0
  for x = 2, 3 do for _, id in ipairs(cur[2]) do if rd(0x4F5 + x) == id and rd(0x48 + x) & 0x80 ~= 0 then seen[id] = true end end end
  for _, id in ipairs(cur[2]) do if seen[id] then n = n + 1 end end
  for x = 2, 3 do local boss = rd(0x4F5 + x) >= 9   -- only once he is next to the player: one who comes in weak hangs back
    if (KILL or not boss) and rd(0x4BF + x) > 1 and rd(0x83 + x) > 8 and rd(0x83 + x) < 0xF0 and math.abs(rd(0x83 + x) - rd(0x83)) < 40 then emu.write(0x4BF + x, 1, R) end end
end, emu.eventType.startFrame)
-- a pad that goes for the enemies: X on screen is $83 + n and depth $9E + n (n = 0 player 1, 2 and 3 the enemies).
-- It walks to the nearer enemy and hits with A or B when close; one parked at the screen's edge (X >= $F0 or
-- <= $08) is waiting off screen and is left alone; with nobody to go for, the pad walks toward the middle
local function mash(n, seed) math.randomseed(seed)
  for k = 1, n // 6 do local b
    q[#q+1] = function() b = {} local x, y, dx, dy = rd(0x83), rd(0x9E)
      if rd(0x6B8) ~= 0xFF then if k % 4 == 0 then b.a = true end return b end   -- a message is up (a boss speaking): A moves it on
      for i = 2, 3 do local ex = rd(0x83 + i) if rd(0x48 + i) & 0x80 ~= 0 and ex > 8 and ex < 0xF0 then
        if not dx or math.abs(ex - x) < math.abs(dx) then dx, dy = ex - x, rd(0x9E + i) - y end end end
      if not dx then b[x > 0x80 and 'left' or 'right'] = true return b end
      if math.abs(dx) > 20 then b[dx > 0 and 'right' or 'left'] = true end
      if math.abs(dy) > 3 then b[dy > 0 and 'up' or 'down'] = true end
      if math.abs(dx) <= 28 and math.abs(dy) <= 6 then if math.abs(dx) <= 20 and k % 3 == 0 then b[dx >= 0 and 'right' or 'left'] = true end b[math.random(2) == 1 and 'a' or 'b'] = true end
      return b end
    for j = 1, 5 do q[#q+1] = function() return (j < 3 or not (b.a or b.b)) and b or {} end end end end
to_game() at(function() inv = true end)
for i, t in ipairs(T) do if not ONLY or ONLY == t[1] then
  at(function() local f = 0xFFFF & ~t[3] emu.write(0x44, f >> 8, R) emu.write(0x45, f & 0xFF, R) seen = {} end)
  at(function() cur = t end) warp(t[1]) wait(240) mash(FR or 2400, t[1]) S('fight' .. t[1])
  at(function() for _, id in ipairs(t[2]) do print('BOSS', t[1], string.format('%02X', id), 'seen', seen[id] and 1 or 0, 'flags', string.format('%02X%02X', rd(0x44), rd(0x45)), 'area', rd(0x42), 'ids', rd(0x4F7), rd(0x4F8), 'looks', rd(0x4FB), rd(0x4FC), 'e1', rd(0x4E1)) end cur = nil end)
end end
chr_dump('bosses')
