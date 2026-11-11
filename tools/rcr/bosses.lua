-- Bring each boss on screen in play: go to his area with every flag set but his own, stand and fight with the gang's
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
  for x = 2, 3 do local boss = rd(0x4F5 + x) >= 9 if (KILL or not boss) and rd(0x4BF + x) > 1 then emu.write(0x4BF + x, 1, R) end end
end, emu.eventType.startFrame)
-- a random pad that stays put: when player 1's X ($68) is more than 6 from where he came in, it walks back
local function mash(n, seed) math.randomseed(seed) local x0
  for k = 1, n // 6 do local b
    q[#q+1] = function() x0 = x0 or rd(0x68) local x, r = rd(0x68), math.random(6) b = {}
      b[({'up','down','left','right'})[math.random(4)]] = true
      if x > x0 + 6 then b.right = nil b.left = true elseif x + 6 < x0 then b.left = nil b.right = true end
      if r == 1 then b.a = true elseif r == 2 then b.b = true end return b end
    for j = 1, 5 do q[#q+1] = function() return b end end end end
to_game() at(function() inv = true end)
for i, t in ipairs(T) do if not ONLY or ONLY == t[1] then
  at(function() local f = 0xFFFF & ~t[3] emu.write(0x44, f >> 8, R) emu.write(0x45, f & 0xFF, R) seen = {} end)
  at(function() cur = t end) warp(t[1]) wait(240) mash(FR or 2400, t[1]) S('fight' .. t[1])
  at(function() for _, id in ipairs(t[2]) do print('BOSS', t[1], string.format('%02X', id), 'seen', seen[id] and 1 or 0, 'flags', string.format('%02X%02X', rd(0x44), rd(0x45)), 'area', rd(0x42), 'ids', rd(0x4F7), rd(0x4F8), 'looks', rd(0x4FB), rd(0x4FC), 'e1', rd(0x4E1)) end cur = nil end)
end end
chr_dump('bosses')
