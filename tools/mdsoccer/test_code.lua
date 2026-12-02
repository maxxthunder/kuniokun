-- Soccer Hen MD: from boot, open PASS WORD, type CODE (prepended, e.g. CODE='0255') with the pad (Down adds 1, Right
-- moves on), enter it, and print what the check set: $F878 the digits, $F852 the match - 1, $F806 the step, $F800 the
-- state, $F804 2-player. Snapshots of the password box, the next screen and one later. Run: tools/mdsoccer/run.sh this.lua
PLAN = {}
PLAN[620] = { press = { 'P1 Start' } } PLAN[760] = { press = { 'P1 Start' } }
PLAN[880] = { press = { 'P1 Down' } } PLAN[900] = { press = { 'P1 Down' } } PLAN[920] = { press = { 'P1 Down' } }
PLAN[960] = { press = { 'P1 Start' } }
local s = manager.machine.devices[':maincpu'].spaces['program']
local f = 1100
local function p(n) PLAN[f] = { press = { n } } f = f + 16 end
for i = 1, 4 do local d = tonumber(CODE:sub(i, i)) for k = 1, d do p('P1 Down') end if i < 4 then p('P1 Right') end end
local function st(t) return function() print(string.format('%s %s F878=%04X F852=%04X F806=%04X F800=%04X F804=%04X', t, CODE, s:read_u16(0xFFF878), s:read_u16(0xFFF852), s:read_u16(0xFFF806), s:read_u16(0xFFF800), s:read_u16(0xFFF804))) end end
PLAN[f + 4] = { fn = st('typed'), snap = true }
PLAN[f + 10] = { press = { 'P1 Start' } }
PLAN[f + 40] = { fn = st('after') }
PLAN[f + 200] = { snap = true }
PLAN[f + 500] = { snap = true }
PLAN[f + 510] = { stop = true }
