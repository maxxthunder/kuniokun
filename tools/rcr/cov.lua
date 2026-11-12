-- Coverage runs for the code/data log (set MODE first; cov.sh does): the CDL lands in cov_<MODE>.cdlhex, the sound
-- IDs requested in a "SND" line.
--   area : areas A0..A1, each asked for the way the unused routine $F985 would, then a random pad for 900 frames
--          with player 1's Stamina held at 63; FLAGS = 0xFFFF first sets every boss flag ($44, $45), which brings
--          out the bosses that need others beaten; POSES = true as well forces every sprite pose (below)
--   menu : the title left alone, a 1-player game, every Start-menu entry, a wrong and a good password, SWAP, ERASE
--   two  : a 2-player game, both pads random
MAXF = 60000
-- POSES = true: every frame, each object is given a pose of our choosing instead of its own. The pose is $D3,X (7
-- bits, $7F = nothing; bit 7 kept) and the character set $CB,X. Two routines read it: $82E8 (bank 8, tables at
-- $86D1: 71 poses for the characters, 8 to 15 for the things) and the one that writes the sprites, $ED0E (fixed
-- bank, tables at $8000 of bank 6: 63 to 67 poses for the characters, 2 to 11 for the things). The byte is swapped
-- as $82E8 starts on an object and put back when it moves to the next one or the frame ends, so the game's own state
-- is untouched. The pose steps through the poses both tables have for the set, two frames each: a pose past a table
-- would be read out of whatever follows it.
local NPOSE = { [0]=63, [1]=63, [2]=63, [3]=64, [4]=67, [5]=66, [6]=66, [7]=66, [8]=2, [9]=2, [10]=6, [11]=6, [12]=6,
  [13]=10, [14]=11, [15]=8, [16]=40, [17]=2 }
if POSES then
  local fr, keep = 0, nil
  local function back() if keep then emu.write(0xD3 + keep[1], keep[2], R) keep = nil end end
  emu.addEventCallback(function() back() fr = fr + 1 end, emu.eventType.startFrame)
  emu.addMemoryCallback(function()
    if emu.convertAddress(0x82E8, emu.memType.nesMemory).address ~= 8 * 0x2000 + 0x2E8 then return end
    back()
    local x = emu.getState()['cpu.x'] local v = rd(0xD3 + x)
    local cs = rd(0xCB + x)
    if v & 0x7F ~= 0x7F and NPOSE[cs] then keep = { x, v } emu.write(0xD3 + x, (v & 0x80) | ((fr // 2) % NPOSE[cs]), R) end
  end, emu.callbackType.exec, 0x82E8, 0x82E8)
end
-- LOOK = n: every object gets look n ($04F9,X) as the game picks its head tiles' pages (bank 9, $B797: tables at
-- $B7D1 for looks 0-17 and $B7E3 from 18 up), so with POSES every pose is drawn with that look's pages.
if LOOK then
  emu.addMemoryCallback(function()
    if emu.convertAddress(0xB797, emu.memType.nesMemory).address ~= 9 * 0x2000 + 0x1797 then return end
    emu.write(0x4F9 + emu.getState()['cpu.x'], LOOK, R)
  end, emu.callbackType.exec, 0xB797, 0xB797)
end
local inv = false
emu.addEventCallback(function() if inv then emu.write(0x4BF, 63, R) emu.write(0x4C0, 63, R) end end, emu.eventType.startFrame)
if MODE == 'area' then
  to_game() at(function() inv = true if FLAGS then emu.write(0x44, FLAGS >> 8, R) emu.write(0x45, FLAGS & 0xFF, R) end end)
  for a = A0, A1 do warp(a) wait(240) at(function() print('AREA', a, 'now', rd(0x42)) end) bot(900, a) S('area'..a) end
elseif MODE == 'menu' then
  wait(3000) S('idle') to_game() bot(300, 1)
  press({start=true}) wait(60) press({a=true}) wait(120) press({a=true}) wait(60) press({right=true}) wait(20) press({a=true}) wait(60) press({b=true}) wait(60) press({b=true}) wait(120)  -- BELONGINGS
  for i = 2, 4 do for k = 1, i do press({right=true}) wait(20) end press({a=true}) wait(150) S('menu'..i) press({down=true}) wait(20) press({a=true}) wait(60) press({b=true}) wait(150)
    for k = 1, i do press({left=true}) wait(20) end end
  press({right=true}) wait(20) press({a=true}) wait(120)                      -- PASSWORD
  type_pw('AAAA') press_end(0) wait(200) S('wrong')
  hit(10, 4) wait(120) S('swap') hit(10, 4) wait(120)                         -- SWAP twice
  hit(10, 2) hit(10, 1)                                                       -- BACK, AHEAD
  type_pw('MShin      Technos    Japan      ') press_end(0) wait(60) press_end(1) wait(200) S('shin')
  press({b=true}) wait(120) bot(600, 2)
else
  local p2 = false
  emu.addEventCallback(function() if p2 then local d = ({'up','down','left','right'})[math.random(4)] emu.setInput({[d]=true, a=math.random(3)==1, b=math.random(3)==1}, 0, 1) end end, emu.eventType.inputPolled)
  wait(300) press({down=true}) wait(30) S('mode') for i = 1, 4 do press({start=true}) wait(90) end wait(60) S('two')
  at(function() inv = true p2 = true end) bot(1500, 3) warp(1) wait(240) bot(900, 4) S('two2')
end
banks_dump() snd_dump() cdl_dump('cov_'..MODE) chr_dump('cov_'..MODE)
