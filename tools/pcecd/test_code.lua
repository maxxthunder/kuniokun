-- Soccer Hen CD: to PASS WORD, type CODE (prepended) with Up / Right, Run, print the digits and $235C, shoot the match screen
local W = emu.memType.pceWorkRam
wait(600) press({run=true}) wait(600)
for i = 1, 4 do wait(240) press({run=true}) end wait(240)
at(function() shot('pw_' .. CODE) end)
for i = 1, 4 do local d = tonumber(CODE:sub(i, i)) for k = 1, d do press({up=true}, 3) wait(4) end if i < 4 then press({right=true}, 3) wait(6) end end
wait(10) at(function() local t = {} for a = 0x1267, 0x126A do t[#t+1] = emu.read(a, W) end print('DIGITS', table.concat(t, ' ')) shot('typed_' .. CODE) end)
press({run=true}) wait(300) at(function() print('CODE', CODE, '235C=' .. emu.read(0x35C, W)) shot('m_' .. CODE) end)
