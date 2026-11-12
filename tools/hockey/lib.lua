-- hockey helpers, prepended after tools/emu/lib.lua (Ike Ike! Nekketsu Hockey-bu)
-- boot -> mode select -> the scenario menu with its password (digits at $04FE-$0501, position $0454; Up adds 1, Right moves on)
function to_prompt() wait(240) press({start=true}) wait(240) press({start=true}) wait(240) press({start=true}) wait(60) end
function type_digits(code)
  for i = 1, #code do local d = tonumber(code:sub(i, i))
    for k = 1, d do press({up=true}, 2) wait(4) end
    if i < #code then press({right=true}, 2) wait(4) end end
end
