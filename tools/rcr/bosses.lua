-- Bring each boss on screen in play: go to his area with every flag set but his own, go for the gang with their
-- Stamina held at 1, and the boss comes in when the area's list says (lists at $B548, bank 9: mostly after four).
-- The area is walked into from its neighbour where a way was found (WARP = true asks for it directly instead).
-- Prints "BOSS <area> <id> seen <1|0>"; KILL = true holds the bosses' Stamina at 1 too (for the ending).
-- NOEARLY = true leaves the count of enemies alone in the EARLY areas.
-- LONG = true keeps each boss's Stamina up once he is in, so that a long FR shows all he does.
MAXF = 140000
local T = { {4,{0x0F},0x0080,0}, {5,{0x09},0x0008,4}, {7,{0x17},0x0001,0}, {8,{0x0D,0x0E},0x0300,0}, {11,{0x0C},0x0040,4}, {15,{0x0B},0x0020,4},
  {16,{0x0A},0x0010,4}, {22,{0x10},0x0400,0}, {28,{0x12},0x1000,4}, {29,{0x11},0x0800,4}, {31,{0x13},0x2000,4}, {32,{0x14,0x15},0xC000,4},
  {33,{0x18},0x0004,0}, {34,{0x16},0x0000,0} }
-- the way into each boss area on foot: the area to start from and the direction to hold (found by trying every area
-- in four directions, and the doors by pressing Up along areas 3 and 32); areas without an entry here are asked for
-- directly
local VIA = { [5]={3,'right',0}, [7]={6,'right'}, [8]={7,'up'}, [11]={12,'up'}, [15]={14,'right'}, [16]={17,'up'}, [22]={23,'up'},
  [28]={29,'left'}, [29]={30,'left'}, [31]={32,'up'}, [32]={33,'up'},
  -- a fourth value: the way in is a door at that X, walked to along the front of the area and then Up
  [4]={3,'up',0,0x190}, [33]={32,'up',0,0x220}, [34]={32,'up',0,0x3C0} }
local guard   -- how the area was entered and where: the pad is kept from walking back out the same way
local function walk_in(t) local v = VIA[t]
  guard = nil
  if not v or WARP then warp(t) wait(240) return end
  warp(v[1]) wait(200) local n = 0
  -- hold the direction until the area changes (at most 1,500 frames), then 40 frames more to get clear of the way in
  local function step() n = n + 1 if rd(0x42) == t or n > (v[4] and 3000 or 1500) then return {} end
    local b = {[v[2]]=true}
    if v[4] then local wx = rd(0x83) | rd(0x8C) << 8
      if math.abs(wx - v[4]) >= 3 then b = {[wx < v[4] and 'right' or 'left']=true} if rd(0x9E) > 0x50 then b.down = true end end
    elseif v[2] == 'up' then b[(n // 120) % 2 == 0 and 'right' or 'left'] = true end
    table.insert(q, 1, step) return b end
  q[#q+1] = step
  -- arriving in the middle of the screen means a door was come through, whatever direction was held
  wait(20) at(function() local wx = rd(0x83) | rd(0x8C) << 8 local sx = wx - (rd(0xDC) | rd(0xDD) << 8)
    guard = {(sx > 0x30 and sx < 0xD0) and 'up' or v[2], wx, rd(0x9E)} end)
  for i = 1, v[3] or 40 do q[#q+1] = {[v[2] == 'up' and 'right' or v[2]]=true} end   -- a door is gone back through with Up
end
local cur, seen, inv, early = nil, {}, false, false
emu.addEventCallback(function()
  if inv then emu.write(0x4BF, 63, R) emu.write(0x4C0, 63, R) for a = 0x49F, 0x4BB, 4 do emu.write(a, 63, R) end end
  if early then emu.write(0x4E1, 4, R) end
  if not cur or rd(0x42) ~= cur[1] then return end
  local n = 0
  for x = 2, 3 do for _, id in ipairs(cur[2]) do if rd(0x4F5 + x) == id and rd(0x48 + x) & 0x80 ~= 0 then seen[id] = true end end end
  for _, id in ipairs(cur[2]) do if seen[id] then n = n + 1 end end
  for x = 2, 3 do local boss = rd(0x4F5 + x) >= 9   -- only once he is next to the player: one who comes in weak hangs back
    if LONG and boss and rd(0x4F5 + x) < 0x19 and rd(0x4F1 + x) & 0xC0 ~= 0 and rd(0x4BF + x) < 40 then emu.write(0x4BF + x, 63, R) end   -- LONG: he is kept up
    if (KILL or not boss) and rd(0x4BF + x) > 1 and rd(0x83 + x) > 8 and rd(0x83 + x) < 0xF0 and math.abs(rd(0x83 + x) - rd(0x83)) < 40 then emu.write(0x4BF + x, 1, R) end end
end, emu.eventType.startFrame)
-- a pad that goes for the enemies: X on screen is $83 + n and depth $9E + n (n = 0 player 1, 2 and 3 the enemies).
-- It walks to the nearer enemy and hits with A or B when close; one parked at the screen's edge (X >= $F0 or
-- <= $08) is waiting off screen and is left alone; with nobody to go for, the pad walks toward the middle
-- STAND: areas where the pad waits for the gang instead of walking to them (area 5 has a pit in the way)
local STAND = { }
-- LANE: areas with a pit: past the ledge by the way in (x $40) the pad keeps to depth LANE or deeper, where the
-- beam across the pit is, and goes up to it before it leaves the ledge
local LANE = { [5]=0x66 }
-- EARLY: areas where the count of enemies so far ($04E1) is held at 4 on the way in, so the boss, fifth on the
-- area's list, is the first to come in (the gang there cannot all be reached: a pit, a floor above)
local EARLY = { [5]=true, [11]=true }
local function mash(n, seed) math.randomseed(seed) local lx, ly, still, loose = -1, -1, 0, 0
  for k = 1, n // 6 do local b
    q[#q+1] = function() b = {} local x, y, dx, dy = rd(0x83), rd(0x9E)
      if rd(0x6B8) ~= 0xFF then if k % 4 == 0 then b.a = true end return b end   -- a message is up (a boss speaking): A moves it on
      -- positions are two bytes ($83 + n low, $8C + n high); the screen starts at $DC/$DD
      local wx, scroll, near, bdx, bdy = x | rd(0x8C) << 8, rd(0xDC) | rd(0xDD) << 8, false
      for i = 2, 3 do local ew, id = rd(0x83 + i) | rd(0x8C + i) << 8, rd(0x4F5 + i)
        -- a boss who has a slot but has not come in ($04F1 bits 6-7 clear) stands at his own spot in the area and
        -- waits for the screen to reach him: the pad walks there and then waits for him to speak
        local waiting = id >= 9 and id < 0x19 and rd(0x4F1 + i) & 0xC0 == 0
        local es = ew - scroll
        if waiting then
          if es >= 0x18 and es < 0xE8 then near = true                 -- his spot is on screen: the game brings him in
          elseif not dx then dx, dy = ew - wx, 0 end
        elseif rd(0x48 + i) & 0x80 ~= 0 and es > 8 and es < 0xF0 then
          if not dx or near or math.abs(ew - wx) < math.abs(dx) then dx, dy = ew - wx, rd(0x9E + i) - y end
        -- a boss who is in the area but off screen (the last one stands a screen away from where the room is come into)
        elseif id >= 9 and id < 0x19 and rd(0x48 + i) & 0x80 ~= 0 and not dx then dx, dy = ew - wx, rd(0x9E + i) - y end
        if KILL and id >= 9 and id < 0x19 and rd(0x48 + i) & 0x80 ~= 0 and not waiting then bdx, bdy = ew - wx, rd(0x9E + i) - y end end
      if bdx then dx, dy = bdx, bdy end                             -- KILL: the boss before the gang
      local function keep() local g, lane = guard, LANE[cur and cur[1]]
        if lane then if y < lane then if wx > 0x34 then b.right = nil end b.up = true b.down = nil elseif y < lane + 3 then b.down = nil elseif y > lane + 6 then b.up = nil b.down = true end end   -- and no higher: the top edge is a way out
        if not g then return b end
        if g[1] == 'right' and wx < 0x30 then b.left = nil b.right = true
        elseif g[1] == 'left' and x > 0xD0 then b.right = nil b.left = true
        elseif g[1] == 'up' and math.abs(wx - g[2]) < 24 then b.up = nil end return b end
      -- not moved for 20 steps with somebody to go for: 12 steps of random jumps to get round what is in the way
      if x == lx and y == ly then still = still + 1 else still = 0 end lx, ly = x, y
      -- not moved for 40 steps with one of the gang right beside: he has hold of the player from behind and, kept
      -- at 1 Stamina, never lets go or goes down (he follows every step). His slot is freed ($04F1 bits 6-7)
      if still > 40 and dx and math.abs(dx) <= 28 then still = 0
        for i = 2, 3 do if rd(0x4F5 + i) < 9 and rd(0x48 + i) & 0x80 ~= 0 and math.abs((rd(0x83 + i) | rd(0x8C + i) << 8) - wx) <= 28 then
          emu.write(0x4F1 + i, rd(0x4F1 + i) & 0x3F, R) end end end
      if still > 20 and dx and math.abs(dx) > 28 then still = 0
        for i = 2, 3 do if rd(0x4F5 + i) < 9 and rd(0x48 + i) & 0x80 ~= 0 and math.abs((rd(0x83 + i) | rd(0x8C + i) << 8) - wx) <= 28 then
          emu.write(0x4F1 + i, rd(0x4F1 + i) & 0x3F, R) end end          -- held on the way to somebody: the same
        local stand = STAND[cur and cur[1]]
        if not stand then loose = 12 end
        -- and whoever cannot be reached (a ledge, a wall, a pit between) is put beside the player
        for i = 2, 3 do if rd(0x48 + i) & 0x80 ~= 0 and rd(0x4F5 + i) < 9 then local to = wx + (stand and 12 or 24) emu.write(0x83 + i, to & 0xFF, R) emu.write(0x8C + i, to >> 8, R) emu.write(0x9E + i, y, R) end end end
      if loose > 0 then loose = loose - 1 b[({'up','down','left','right'})[math.random(4)]] = true if math.random(2) == 1 then b.a = true b.b = true end return keep() end
      if STAND[cur and cur[1]] then   -- no further than the ledge by the way in
        if dx and math.abs(dx) <= 28 and math.abs(dy) <= 6 then b[dx >= 0 and 'right' or 'left'] = true b[math.random(2) == 1 and 'a' or 'b'] = true
        elseif dx then if dx > 20 and x < 0x44 then b.right = true elseif dx < -20 then b.left = true end
          if math.abs(dy) > 3 then b[dy > 0 and 'up' or 'down'] = true end end
        if x >= 0x44 then b.right = nil end
        return keep() end
      if not dx then if not near then b[wx - scroll > 0x80 and 'left' or 'right'] = true end return keep() end
      if math.abs(dx) > 20 then b[dx > 0 and 'right' or 'left'] = true end
      if math.abs(dy) > 3 then b[dy > 0 and 'up' or 'down'] = true end
      if math.abs(dx) <= 28 and math.abs(dy) <= 6 then if math.abs(dx) <= 20 and k % 3 == 0 then b[dx >= 0 and 'right' or 'left'] = true end b[math.random(2) == 1 and 'a' or 'b'] = true end
      return keep() end
    for j = 1, 5 do q[#q+1] = function() return (j < 3 or not (b.a or b.b)) and b or {} end end end end
to_game() at(function() inv = true end)
for i, t in ipairs(T) do if not ONLY or ONLY == t[1] then
  at(function() local f = 0xFFFF & ~t[3] emu.write(0x44, f >> 8, R) emu.write(0x45, f & 0xFF, R) seen = {} end)
  at(function() cur = t early = EARLY[t[1]] and not NOEARLY end) walk_in(t[1]) wait(30) at(function() early = false end) at(function() print('ARRIVED', t[1], 'in', rd(0x42)) end) mash(FR or 3600, t[1]) S('fight' .. t[1])
  at(function() for _, id in ipairs(t[2]) do print('BOSS', t[1], string.format('%02X', id), 'seen', seen[id] and 1 or 0, 'flags', string.format('%02X%02X', rd(0x44), rd(0x45)), 'area', rd(0x42), 'ids', rd(0x4F7), rd(0x4F8), 'looks', rd(0x4FB), rd(0x4FC), 'e1', rd(0x4E1)) end cur = nil end)
end end
if CREDITS then wait(CREDITS) S('credits') end   -- frames to let the ending run after the last fight
chr_dump('bosses')
