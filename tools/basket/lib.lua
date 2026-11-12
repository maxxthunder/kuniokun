-- basket helpers, prepended after tools/emu/lib.lua (Nekketsu! Street Basket: Ganbare Dunk Heroes)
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
