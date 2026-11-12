-- helpers for every NES game, prepended to test scripts by tools/emu/run.sh (a game's own tools/<game>/lib.lua follows)
R=emu.memType.nesInternalRam
function rd(a) return emu.read(a,R) end
function S(n) at(function() shot(n) end) end
function D(n) at(function() dump(n) end) end
-- PRG CDL -> <n>.cdlhex (getCdlData is 0-based)
function cdl_dump(n) at(function()
  local c=emu.getCdlData(emu.memType.nesPrgRom) local t={}
  for i=0,#c do t[#t+1]=string.format("%02x",c[i] or 0) end print('CDLHEX '..(n or 'cdl')..' '..table.concat(t))
end) end
-- CHR CDL -> <n>.chrhex: which CHR ROM bytes the PPU fetched (any bit set = fetched)
function chr_dump(n) at(function()
  local c=emu.getCdlData(emu.memType.nesChrRom) local t={}
  for i=0,#c do t[#t+1]=string.format("%02x",c[i] or 0) end print('CHRHEX '..(n or 'chr')..' '..table.concat(t))
end) end
-- MMC3: which 8 KB PRG bank sat at $8000 / $A000 whenever a bank register was written -> "BANKS slot:bank ..." and
-- "PAIRS lo+hi ..." lines from banks_dump() (tools/m6502.py --map wants them)
local seen, pairs_ = {}, {}
local function slot(a) local r=emu.convertAddress(a, emu.memType.nesMemory) return r and r.address and r.address // 0x2000 end
local function note() local lo, hi = slot(0x8000), slot(0xA000) if lo and hi then seen['8:'..lo]=true seen['A:'..hi]=true pairs_[lo..'+'..hi]=true end end
emu.addMemoryCallback(note, emu.callbackType.write, 0x8000, 0x9FFF)
emu.addEventCallback(note, emu.eventType.startFrame)
function banks_dump() at(function() local t={} for k in pairs(seen) do t[#t+1]=k end table.sort(t) print('BANKS '..table.concat(t,' '))
  t={} for k in pairs(pairs_) do t[#t+1]=k end table.sort(t) print('PAIRS '..table.concat(t,' ')) end) end
-- hold input b each frame until cond() is true
function wait_until(cond, b)
  local function f() if not cond() then table.insert(q, 1, f) end return b end
  q[#q+1]=f
end
-- run fn at the next NMI (savestate calls must come from an exec callback): at(function() in_cpu(f) end)
local cpu_todo
local nmi = emu.read(0xFFFA, emu.memType.nesMemory) | emu.read(0xFFFB, emu.memType.nesMemory) << 8
emu.addMemoryCallback(function() if cpu_todo then local f = cpu_todo cpu_todo = nil f() end end, emu.callbackType.exec, nmi, nmi)
function in_cpu(fn) cpu_todo = fn end
-- safety: stop after MAXF frames (default 20,000) so a stuck wait_until cannot run to the test runner's timeout
local frames = 0
emu.addEventCallback(function() frames = frames + 1 if frames > (MAXF or 20000) then print('MAXF reached') emu.stop(1) end end, emu.eventType.startFrame)
