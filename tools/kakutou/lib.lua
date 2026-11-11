-- kakutou helpers, prepended to test scripts by run.sh (Nekketsu Kakutou Densetsu)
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
-- the kana keyboard: 12 x 6 cells (table at $9EBF, bank 8); cursor column $0676, row $067A; typed tiles at $06AD,
-- count $06A9. Kana tiles follow the Unicode order from ぁ = $31. $52 / $55 on the top row are the ゛ and ゜ keys,
-- $FD advance, $FE back, $FF END.
KEYS = {
  {0x32,0x34,0x36,0x38,0x3a,0x5f,0x62,0x65,0x68,0x6b,0x52,0x55},
  {0x3b,0x3d,0x3f,0x41,0x43,0x6e,0x6f,0x70,0x71,0x72,0x0b,0x00},
  {0x45,0x47,0x49,0x4b,0x4d,0x74,0x00,0x76,0x00,0x78,0x00,0x00},
  {0x4f,0x51,0x54,0x56,0x58,0x79,0x7a,0x7b,0x7c,0x7d,0xfd,0xfd},
  {0x5a,0x5b,0x5c,0x5d,0x5e,0x7f,0x00,0x82,0x00,0x83,0xfe,0xfe},
  {0x31,0x33,0x35,0x37,0x39,0x53,0x73,0x75,0x77,0x00,0xff,0xff},
}
local POS = {}
for y, row in ipairs(KEYS) do for x, t in ipairs(row) do if t ~= 0 and not POS[t] then POS[t] = {x - 1, y - 1} end end end
-- move the keyboard cursor to (x, y): one press at a time, each waited out (up to the top row, across, down)
function kgoto(x, y)
  local tries = 0
  local function f()
    local cx, cy = rd(0x676), rd(0x67A)
    if (cx == x and cy == y) or tries > 60 then return {} end
    tries = tries + 1
    -- sideways only on the top row, the one row with no gaps
    local b = cx == x and (cy < y and {down=true} or {up=true}) or cy > 0 and {up=true} or cx < x and {right=true} or {left=true}
    table.insert(q, 1, f) for i = 1, 8 do table.insert(q, 1, {}) end table.insert(q, 1, b) table.insert(q, 1, b)
    return b
  end
  q[#q+1] = f
end
function key(t) local p = POS[t] kgoto(p[1], p[2]) press({a=true}, 2) wait(8) end
-- a list of tiles as the game stores them ($3C = が: か then ゛)
function type_tiles(ts)
  for _, t in ipairs(ts) do
    if t == 0x52 or t == 0x55 then key(t - 1) key(0x52)          -- ぢ づ: the same numbers as the two mark keys
    elseif POS[t] then key(t)
    elseif POS[t - 1] and t ~= 0x53 then key(t - 1) key(0x52)
    else key(t - 2) key(0x55) end
  end
end
-- put 12 tiles straight into the keyboard's buffer (no marks pending)
function poke_tiles(ts) at(function() for i, t in ipairs(ts) do emu.write(0x6AD + i - 1, t, R) emu.write(0x6C7 + i - 1, 0, R) end end) end
function tiles(a, n) local t = {} for i = 0, n - 1 do t[#t+1] = string.format('%02x', rd(a + i)) end return table.concat(t, ' ') end
-- boot -> Story Mode 1P -> the fighter screen with "Edit / Password" (cursor on Edit)
function to_fighter() for i = 1, 3 do wait(200) press({start=true}) end wait(100) press({a=true}) wait(60) press({a=true}) wait(60) press({a=true}) wait(90) end
