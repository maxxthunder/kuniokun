-- The hidden staff roll: the extras mode, the last track (Left from the first), then L + R held and A, B, X, Y.
-- Prints the step counter ($1173) and the flag ($1171) and saves player.png, code.png and later.png.
-- tools/oden/run.sh tools/oden/code.lua
KEEP = true   -- a function in the queue holds the buttons it returns
to_player() press({left=true}) wait(400) S("player")
at(function() print('track', rw(0x10BD)) end)
for _, b in ipairs({'a', 'b', 'x', 'y'}) do
  for i = 1, 6 do q[#q+1] = {l=true, r=true} end
  for i = 1, 4 do q[#q+1] = {l=true, r=true, [b]=true} end
  q[#q+1] = function() print(b, string.format('step %d flag %04X', rw(0x1173) // 2, rw(0x1171))) return {l=true, r=true} end
end
wait(300) S('code') wait(1200) S('later')
