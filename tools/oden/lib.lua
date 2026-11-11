-- Kunio no Oden helpers, prepended to test scripts by run.sh
W=emu.memType.snesWorkRam
function rd(a) return emu.read(a,W) end
function rw(a) return emu.read(a,W) | emu.read(a+1,W) << 8 end
function S(n) at(function() shot(n) end) end
local frames = 0
emu.addEventCallback(function() frames = frames + 1 if frames > (MAXF or 20000) then print('MAXF reached') emu.stop(1) end end, emu.eventType.startFrame)
-- boot -> title -> mode select -> the extras mode (a music player: Left / Right change the track, $10BD = 0-8).
-- The menus take Start. A track takes a few seconds to load and presses made meanwhile are lost.
function to_player() wait(1800) press({start=true}) wait(120) press({down=true}) wait(30) press({down=true}) wait(30) press({start=true}) wait(300) end
