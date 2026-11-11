-- rcr helpers, prepended to test scripts by run.sh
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
-- boot -> 1P PLAY, Alex, normal speed, novice -> in play at Cross Town
function to_game() wait(300) for i=1,4 do press({start=true}) wait(90) end wait(60) end
-- in play -> the PASSWORD screen (Start menu, second entry)
function to_password() to_game() press({start=true}) wait(60) press({right=true}) wait(20) press({a=true}) wait(120) end
-- The keyboard: P1 cursor column $058E, row $0590, letters entered $0592 (P2: +1). A fresh press moves one cell.
-- step(b, a): hold b until RAM a changes, then let go
function step(b, a) local v at(function() v = rd(a) end) wait_until(function() return rd(a) ~= v end, b) wait(2) end
function goto_key(c, r, p)
  p = p or 0   -- 0 = player 1's cursor, 1 = player 2's (both driven by pad 1 in a 1P game)
  at(function()
    local t, mc, mr = {}, {}, {}
    local dc, dr = c - rd(0x58E + p), r - rd(0x590 + p)
    for i=1,math.abs(dr) do mr[#mr+1] = {dr>0 and {down=true} or {up=true}, 0x590 + p} end
    for i=1,math.abs(dc) do mc[#mc+1] = {dc>0 and {right=true} or {left=true}, 0x58E + p} end
    -- the top row is 13 keys wide, the others 11: leave it by column first, enter it by row first
    for _,m in ipairs(r == 0 and mr or mc) do t[#t+1] = m end
    for _,m in ipairs(r == 0 and mc or mr) do t[#t+1] = m end
    for i=#t,1,-1 do local b, a, v = t[i][1], t[i][2]   -- queued in front, last first
      table.insert(q, 1, {}) table.insert(q, 1, {})
      local function f() if rd(a) == v then table.insert(q, 1, f) end return b end
      table.insert(q, 1, f) table.insert(q, 1, function() v = rd(a) end)
    end
  end)
end
-- tile of a password value: A-Z $C0, a-z $DA, 0-9 $F4, accented letters $70-$A3
function tile(v) if v < 62 then return 0xC0 + v end return 0x70 + v - 62 end
-- player stats as the password stores them: 8 stats, stamina, max power, skills, money (cents, dollars, hundreds),
-- 8 items, the two flag bytes
function stats()
  local t = {}
  for a = 0x49F, 0x4C3, 4 do t[#t+1] = rd(a) end
  for _,a in ipairs({0x4DF, 0x4C7, 0x4C8, 0x4C9, 0x64D, 0x64E, 0x64F, 0x650, 0x651, 0x652, 0x653, 0x654, 0x44, 0x45}) do t[#t+1] = rd(a) end
  return table.concat(t, ',')
end
-- safety: stop after MAXF frames (default 20,000) so a stuck wait_until cannot run to the test runner's timeout
local frames = 0
emu.addEventCallback(function() frames = frames + 1 if frames > (MAXF or 20000) then print('MAXF reached') emu.stop(1) end end, emu.eventType.startFrame)
-- type a password with the pad: letters as on the keyboard, X' = the letter, BACK, the accent key
-- (it marks the letter under the cursor), AHEAD. A code with blanks: ERASE first (it wipes all 33 after a confirm),
-- then AHEAD over each blank. p = 0 types player 1's, 1 player 2's (after player 1's END)
local KEYS = 'AaBbCcDdEeZz|FfGgHhIiJj|KkLlMmNnOo|PpQqRrSsTt|UuVvWwXxYy|0123456789'
local function key_of(ch) local r, c = 0, 0
  for i = 1, #KEYS do local k = KEYS:sub(i, i)
    if k == '|' then r = r + 1 c = 0 else if k == ch then return c, r end c = c + 1 end end end
function hit(c, r, p) goto_key(c, r, p) wait(3) press({a=true}, 2) wait(8) end
function type_pw(code, p)
  local i, n = 1, 0
  if code:find(' ') then hit(10, 3, p) wait(50) press({a=true}, 2) wait(200) end   -- ERASE, confirm, wait for the wipe
  while i <= #code do local ch = code:sub(i, i)
    n = n + 1
    if ch == ' ' then if n < 33 then hit(10, 1, p) end
    else local c, r = key_of(ch) hit(c, r, p)
      if code:sub(i + 1, i + 1) == "'" then i = i + 1
        -- the cursor stays on the 33rd letter, so there the accent goes straight on
        if n == 33 then hit(12, 0, p) else hit(10, 2, p) hit(12, 0, p) hit(10, 1, p) end end end
    i = i + 1 end
end
function press_end(p) hit(10, 5, p) end
-- random pad for n frames (6-frame holds): a direction, sometimes A, B or both (jump)
function bot(n, seed)
  math.randomseed(seed or 7) local dirs={'up','down','left','right'}
  for k=1,n//6 do local b={} b[dirs[math.random(4)]]=true local r=math.random(6)
    if r==1 then b.a=true elseif r==2 then b.b=true elseif r==3 then b.a=true b.b=true end
    for j=1,6 do q[#q+1]=b end end
end
-- what the unused routine $F985 writes: ask for area a (default: the next one)
function warp(a) at(function() emu.write(0x3E, (rd(0x3E) & 0xFB) | 3, R) emu.write(0x36,0x80,R) emu.write(0x37,0x80,R) emu.write(0x46, a or rd(0x42)+1, R) end) end
-- every sound request ($FA40, A = ID) -> "SND xx ..." from snd_dump()
local snd = {}
emu.addMemoryCallback(function() snd[emu.getState()['cpu.a']] = true end, emu.callbackType.exec, 0xFA40, 0xFA40)
function snd_dump() at(function() local t={} for k in pairs(snd) do t[#t+1]=string.format('%02X',k) end table.sort(t) print('SND '..table.concat(t,' ')) end) end
