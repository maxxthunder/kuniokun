-- league helpers, prepended after tools/emu/lib.lua (Kunio-kun no Nekketsu Soccer League)
-- boot -> mode menu -> Nekketsu League 1P -> the password under it (ten digits at $046E-$0477, position $05CA;
-- Up adds 1, Right moves on, A goes on to the difficulty, A again to the league screen)
function to_edit() for i = 1, 3 do wait(200) press({start=true}) end wait(100) press({a=true}) wait(50) press({a=true}) wait(50) end
function type_code(code)
  for i = 1, #code do local d = tonumber(code:sub(i, i), 16)
    for k = 1, d do press({up=true}, 2) wait(4) end
    if i < #code then press({right=true}, 2) wait(4) end end
end
function poke_code(code) at(function() for i = 1, #code do emu.write(0x46E + i - 1, tonumber(code:sub(i, i), 16), R) end end) end
function go() press({a=true}) wait(50) press({a=true}) wait(220) end
-- "wins/played marks for the 12 teams, points, losses, wins, the password the game then shows"
function state()
  local t = {} for i = 0, 11 do t[#t+1] = string.format('%02x', rd(0x53E + i)) end
  local p = {} for i = 0, 9 do p[#p+1] = string.format('%X', rd(0x46E + i)) end
  return table.concat(t, ' ') .. string.format(' pts=%d loss=%d wins=%d shown=', rd(0x555), rd(0x557), rd(0x558)) .. table.concat(p)
end
