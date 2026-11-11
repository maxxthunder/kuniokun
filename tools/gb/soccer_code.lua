-- Nintendo World Cup / Soccer-bu (Game Boy): type CODE (prepended) at the PASSWORD box and enter it. Prints
-- "CODE <code> ok=<$C358, Japan $C364> match=<$C3C7> team=<$C3CC>" and saves <code>.png (the next screen).
MAXF = 6000
soccer_prompt() soccer_type(CODE) wait(10) press({a=true}) wait(150)
at(function() print('CODE ' .. CODE .. ' ok=' .. rd(REG == 'soccer' and 0xC364 or 0xC358) .. ' match=' .. rd(0xC3C7) .. ' team=' .. rd(0xC3CC)) end)
S(CODE)
