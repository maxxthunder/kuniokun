-- MAME autoboot script, after a PLAN table: PLAN[frame] = { press = {fields}, snap = true, fn = function, stop = true }
local m = manager.machine
local fr = 0
local plan = PLAN or {}
local held = {}
local function field(name)
  for _, p in pairs(m.ioport.ports) do for n, f in pairs(p.fields) do if n == name then return f end end end
end
local listed = false
emu.register_frame_done(function()
  fr = fr + 1
  if not listed then listed = true
    for tag, p in pairs(m.ioport.ports) do for n, _ in pairs(p.fields) do print('FIELD', tag, n) end end end
  for k, f in pairs(held) do f:set_value(0) held[k] = nil end
  local a = plan[fr]
  if a then
    if a.press then for _, n in ipairs(a.press) do local f = field(n) if f then f:set_value(1) held[n] = f else print('NOFIELD', n) end end end
    if a.snap then m.video:snapshot() print('SNAP', fr) end
    if a.fn then a.fn() end
    if a.stop then m:exit() end
  end
end)
