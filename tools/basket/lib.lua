-- basket helpers, prepended to test scripts by run.sh (Nekketsu! Street Basket: Ganbare Dunk Heroes)
R=emu.memType.nesInternalRam
function rd(a) return emu.read(a,R) end
function S(n) at(function() shot(n) end) end
function D(n) at(function() dump(n) end) end
-- PRG CDL -> <n>.cdlhex (getCdlData is 0-based)
function cdl_dump(n) at(function()
  local c=emu.getCdlData(emu.memType.nesPrgRom) local t={}
  for i=0,#c do t[#t+1]=string.format("%02x",c[i] or 0) end print('CDLHEX '..(n or 'cdl')..' '..table.concat(t))
end) end
-- MMC3: which 8 KB PRG bank sat at $8000 / $A000 whenever a bank register was written -> "BANKS ..." from banks_dump()
local seen = {}
local function slot(a) local r=emu.convertAddress(a, emu.memType.nesMemory) return r and r.address and r.address // 0x2000 end
local function note() local lo, hi = slot(0x8000), slot(0xA000) if lo and hi then seen['8:'..lo]=true seen['A:'..hi]=true end end
emu.addMemoryCallback(note, emu.callbackType.write, 0x8000, 0x9FFF)
emu.addEventCallback(note, emu.eventType.startFrame)
function banks_dump() at(function() local t={} for k in pairs(seen) do t[#t+1]=k end table.sort(t) print('BANKS '..table.concat(t,' ')) end) end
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
-- safety: stop after MAXF frames (default 20,000)
local frames = 0
emu.addEventCallback(function() frames = frames + 1 if frames > (MAXF or 20000) then print('MAXF reached') emu.stop(1) end end, emu.eventType.startFrame)
-- boot -> mode menu -> Password (six hex digits at $03CB-$03D0, position $03D1; Up adds 1, A moves on and, on the
-- last digit, enters it: $0589 becomes 8 when the game takes it)
function to_prompt() for i = 1, 3 do wait(200) press({start=true}) end wait(100) press({down=true}) wait(20) press({down=true}) wait(20) press({a=true}) wait(80) end
function type_code(code)
  for i = 1, #code do local d = tonumber(code:sub(i, i), 16)
    for k = 1, d do press({up=true}, 2) wait(4) end
    press({a=true}, 2) wait(8) end
end
function poke_code(code) at(function() for i = 1, #code do emu.write(0x3CB + i - 1, tonumber(code:sub(i, i), 16), R) end end) end
function state() return string.format('ok=%d first=%02x second=%02x value=%d players=%d', rd(0x589) == 8 and 1 or 0, rd(0x6D2), rd(0x6D3), rd(0x6D4), rd(0x58D) + 1) end
