-- PC Soccer Hen: from boot, open the password screen, type CODE (prepended, e.g. CODE='7676') with the pad, enter it,
-- and print "CODE <code> 235C=<row>" with a shot of the match screen. Run: tools/pcsoccer/run.sh this.lua
local W = emu.memType.pceWorkRam
wait(700) press({run=true}) wait(120) press({run=true}) wait(120) press({run=true}) wait(120)
for i = 1, 4 do local d = tonumber(CODE:sub(i, i)) for k = 1, d do press({up=true}, 3) wait(4) end if i < 4 then press({right=true}, 3) wait(6) end end
wait(10) press({run=true}) wait(200) at(function() print('CODE', CODE, '235C=' .. emu.read(0x35C, W)) shot('s_' .. CODE) end)
