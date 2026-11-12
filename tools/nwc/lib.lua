-- nwc helpers, prepended after tools/emu/lib.lua (Nintendo World Cup / Nekketsu Koukou Dodgeball-bu: Soccer Hen)
-- boot -> Tournament Mode 1P -> the PASSWORD prompt (US/Europe: five digits at $2C-$30, cursor $31; Japan: four at
-- $F1-$F4, cursor $F5; Down adds 1, Right moves on)
function to_prompt() wait(300) press({start=true}) wait(120) if REG == 'jp' then press({start=true}) wait(120) end end   -- Japan: the title menu first
function type_digits(code)
  for i = 1, #code do local d = tonumber(code:sub(i, i))
    for k = 1, d do press({down=true}, 2) wait(4) end
    if i < #code then press({right=true}, 2) wait(4) end end
end
