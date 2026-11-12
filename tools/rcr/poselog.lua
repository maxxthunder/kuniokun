-- Put in front of a play script (cat poselog.lua bosses.lua > x.lua): prints "POSE <set> <pose>" the first time the
-- routine at $82E8 (bank 8) comes to an object of character set $CB,X in pose $D3,X (7 bits), so the poses a run
-- showed can be set against the pose tables (see cov.lua).
do local seen = {}
  emu.addMemoryCallback(function()
    if emu.convertAddress(0x82E8, emu.memType.nesMemory).address ~= 8 * 0x2000 + 0x2E8 then return end
    local x = emu.getState()['cpu.x'] local k = emu.read(0xCB + x, emu.memType.nesInternalRam) * 128 + (emu.read(0xD3 + x, emu.memType.nesInternalRam) & 0x7F)
    if k % 128 ~= 0x7F and not seen[k] then seen[k] = true print('POSE', k // 128, k % 128) end
  end, emu.callbackType.exec, 0x82E8, 0x82E8)
end
