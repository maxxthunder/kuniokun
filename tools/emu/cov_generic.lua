-- A generic coverage run for any NES game: FRAMES frames (default 15000) of random pad on controller 1 (directions,
-- A, B, now and then Start or Select), then the PRG code/data log as cov.cdlhex (lib.lua cdl_dump) for
-- tools/m6502.py cdl. SEED picks the pad sequence.
MAXF = (FRAMES or 15000) + 2000
math.randomseed(SEED or 1)
local dirs = {'up', 'down', 'left', 'right'}
wait(200)
for k = 1, (FRAMES or 15000) // 6 do
  local b, r = {}, math.random(20)
  -- MASH: every other 400 frames press only A and Start, to get through menus that ask "is this OK?"
  if MASH and (k // 66) % 2 == 0 then r = (k % 4 == 0) and 11 or (k % 2 == 0 and 1 or 20) end
  b[dirs[math.random(4)]] = true
  if MASH and (k // 66) % 2 == 0 then b = {} end
  if r <= 5 then b.a = true elseif r <= 9 then b.b = true elseif r == 10 then b.a = true b.b = true
  elseif r == 11 or r == 12 then b = {start=true} elseif r == 13 then b = {select=true} end
  for j = 1, 6 do q[#q+1] = b end
end
for i = 1, 8 do S('cov' .. i) wait(1) end
cdl_dump('cov')
