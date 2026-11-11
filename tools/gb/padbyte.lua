-- Prints the address of the held-buttons byte: Left and then Up are held, and every RAM byte that is 0 at rest,
-- one direction bit with Left and another with Up is listed. With PAD=0xC01A in front it also prints that byte
-- while A, B, Select and Start are held in turn (they may move the game on). tools/gb/run.sh tools/gb/padbyte.lua <game>
MAXF=3000
local M=emu.memType.gameboyMemory
local function snap() local t={} for a=0xC000,0xDFFF do t[a]=emu.read(a,M) end for a=0xFF80,0xFFFE do t[a]=emu.read(a,M) end return t end
local s0,s1,s2
wait(400) at(function() s0=snap() end)
for i=1,6 do q[#q+1]={left=true} end at(function() s1=snap() return {left=true} end) wait(20)
for i=1,6 do q[#q+1]={up=true} end at(function() s2=snap() return {up=true} end) wait(20)
local s3 at(function() s3=snap() end)
for _,b in ipairs({'a','b','select','start'}) do local t={} t[b]=true for i=1,6 do q[#q+1]=t end at(function() if PAD then print(b, string.format('%02X', emu.read(PAD,M))) end return t end) wait(20) end
at(function() local o={}
  for a,v in pairs(s0) do if v==0 and s3[a]==0 and (s1[a]==0x20 or s1[a]==0x02) and (s2[a]==0x40 or s2[a]==0x04) then o[#o+1]=string.format('%04X (Left %02X, Up %02X)', a, s1[a], s2[a]) end end
  table.sort(o) print('HELD '..table.concat(o,' ')) end)
