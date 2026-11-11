-- Kunio-tachi no Banka helpers, prepended to test scripts by run.sh
W=emu.memType.snesWorkRam
function rd(a) return emu.read(a,W) end
function S(n) at(function() shot(n) end) end
function D(n) at(function() dump(n) end) end
local frames = 0
emu.addEventCallback(function() frames = frames + 1 if frames > (MAXF or 30000) then print('MAXF reached') emu.stop(1) end end, emu.eventType.startFrame)
-- boot -> the title menu (cursor on the first entry, 1P start)
function to_menu() wait(1700) press({start=true}) wait(200) end
-- title menu -> "continue, 1 player" -> the PASSWORD box open (Start opens it; digits at $0152 $0151 $0150 $014F,
-- left to right; cursor $0153 counts from the right)
function to_box() to_menu() press({down=true}) wait(30) press({down=true}) wait(30) press({start=true}) wait(60) end
-- type four digits with the pad: Up/Down change the digit under the cursor, Left/Right move
function type_code(code)
  for i = 1, 4 do local a, want = 0x153 - i, tonumber(code:sub(i, i))
    for k = 1, 4 do at(function() if rd(0x153) ~= 4 - i then local t = q q = {} press({left=true}) wait(10) for _, x in ipairs(t) do q[#q+1] = x end end end) end
    for k = 1, 10 do at(function() if rd(a) ~= want then local t = q q = {} press({up=true}) wait(10) for _, x in ipairs(t) do q[#q+1] = x end end end) end
  end
end
