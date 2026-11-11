-- Coverage runs for the code/data log (set MODE first; cov.sh does): the CDL lands in cov_<MODE>.cdlhex, the sound
-- IDs requested in a "SND" line.
--   area : areas A0..A1, each asked for the way the unused routine $F985 would, then a random pad for 900 frames
--          with player 1's Stamina held at 63; FLAGS = 0xFFFF first sets every boss flag ($44, $45), which brings
--          out the bosses that need others beaten
--   menu : the title left alone, a 1-player game, every Start-menu entry, a wrong and a good password, SWAP, ERASE
--   two  : a 2-player game, both pads random
MAXF = 60000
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
