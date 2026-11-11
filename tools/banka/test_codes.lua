-- Type CODE (default 0620) at the title's PASSWORD box with the pad, press Start, and pause ten seconds in.
-- Prints the digits as held, the scene ($7E), EASY ($83) and the password the pause screen then shows.
CODE = CODE or '0620'
to_box() type_code(CODE) wait(10)
at(function() print('typed', rd(0x152) .. rd(0x151) .. rd(0x150) .. rd(0x14F), 'cursor', rd(0x153)) end) S('typed_' .. CODE)
press({start=true}) wait(600)
at(function() print('scene', rd(0x7E), 'easy', rd(0x83)) end) S('scene_' .. CODE)
press({start=true}) wait(60) at(function() print('pause shows', rd(0x152) .. rd(0x151) .. rd(0x150) .. rd(0x14F)) end) S('pause_' .. CODE)
