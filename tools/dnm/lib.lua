-- dnm helpers, prepended after tools/rcr/lib.lua (same engine, same RAM for the stats, cursor and menus)
-- tile of a password value: あ-ょ $C0-$F1, が-ど $75-$83, ば-ぼ $89-$8D, ぱ-ぽ $39-$3D
function tile(v) if v < 50 then return 0xC0 + v elseif v < 65 then return 0x75 + v - 50 elseif v < 70 then return 0x89 + v - 65 end return 0x39 + v - 70 end
-- the decoder ($BE02, bank 3) is mapped when its buffer-offset table reads $5A $6D
function dec_here() return emu.read(0xBE00, emu.memType.nesMemory) == 0x5A and emu.read(0xBE01, emu.memType.nesMemory) == 0x6D and emu.read(0xBE02, emu.memType.nesMemory) == 0xA9 end
-- the kana keyboard: 11 columns (the top row 12: ゛ and ゜ are its last two), command keys in column 10 of rows 1-5
-- (AHEAD, BACK, ERASE, COPY, END). や ゆ よ and わ を ん sit on columns 5, 7, 9.
local ROWS = { 'あいうえおはひふへほ', 'かきくけこまみむめも', 'さしすせそや ゆ よ', 'たちつてとらりるれろ', 'なにぬねのわ を ん', 'ぁぃぅぇぉっゃゅょ' }
local KEY = {}
for r, row in ipairs(ROWS) do local c = 0 for _, cp in utf8.codes(row) do local ch = utf8.char(cp) if ch ~= ' ' then KEY[ch] = {c, r - 1} end c = c + 1 end end
-- a voiced kana = its plain kana + ゛ (column 10) or ゜ (column 11)
local MARK = {}
local function marks(plain, voiced, col) local p, v = {}, {}
  for _, cp in utf8.codes(plain) do p[#p+1] = utf8.char(cp) end for _, cp in utf8.codes(voiced) do v[#v+1] = utf8.char(cp) end
  for i = 1, #p do MARK[v[i]] = {p[i], col} end end
marks('かきくけこさしすせそたちつてと', 'がぎぐげござじずぜぞだぢづでど', 10)
marks('はひふへほ', 'ばびぶべぼ', 10) marks('はひふへほ', 'ぱぴぷぺぽ', 11)
-- type a password with the pad (line breaks and spaces in the text are skipped; '_' leaves a blank: ERASE first, then
-- AHEAD). A marked kana is the plain one, BACK, the mark, AHEAD; on the 17th the cursor stays, so just the mark.
function type_pw(code, p)
  local n = 0
  if code:find('_') then hit(10, 3, p) wait(50) press({a=true}, 2) wait(200) end
  for _, cp in utf8.codes(code) do local ch = utf8.char(cp)
    if ch ~= ' ' and ch ~= '\n' then
      n = n + 1
      if ch == '_' then if n < 17 then hit(10, 1, p) end
      else local m = MARK[ch] local k = KEY[m and m[1] or ch]
        hit(k[1], k[2], p)
        if m then if n == 17 then hit(m[2], 0, p) else hit(10, 2, p) hit(m[2], 0, p) hit(10, 1, p) end end
      end
    end
  end
end
function press_copy(p) hit(10, 4, p) wait(120) end
