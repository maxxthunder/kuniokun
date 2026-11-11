// Nekketsu! Street Basket: Ganbare Dunk Heroes (Famicom, 1993): the story password, six hex digits = three bytes.
//   byte 1: bits 1-7 = the away games won, one flag per opponent ($06D2); bit 0 = two players ($058D)
//   byte 2: the home games won ($06D3); bit 7 must be clear
//   byte 3: low digit = which prize list this game uses, 0-3 in play ($06D4); high digit = the check: (first + second + value + players) & 15
// Refused: a wrong check, both sets full, or the away set not holding as many flags as the home set or one more
// (the games alternate: away, then home).
// Encoder $BECD, decoder $BF52, bank 3.
// the seven opponents by flag bit (map slot -> stage at $82BE, stage -> flag at $84C1; names read off the map)
export const STAGES = ['New York', 'San Francisco', 'Texas', 'US Navy', 'Hawaii', 'Las Vegas', 'Florida'];
const HEX = '0123456789ABCDEF';
const bits = x => { let n = 0; for (; x; x >>= 1) n += x & 1; return n; };
export const clean = code => String(code).replace(/[\s-]/g, '').toUpperCase();
// { first 0-127, second 0-127, value 0-15, players 1-2 } -> "000033"
export function encode(f = {}) {
  const a = f.first & 127, b = f.second & 127, c = (f.value ?? 3) & 15, p = f.players === 2 ? 1 : 0;
  return [a << 1 | p, b, (a + b + c + p & 15) << 4 | c].map(x => HEX[x >> 4] + HEX[x & 15]).join('');
}
// -> { ok, error?, fields }
export function decode(code) {
  const s = clean(code);
  if (!/^[0-9A-F]{6}$/.test(s)) return { ok: false, error: 'length' };
  const [b0, b1, b2] = [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16));
  const first = b0 >> 1, players = (b0 & 1) + 1, second = b1, value = b2 & 15;
  if ((first + second + value + (b0 & 1) & 15) !== b2 >> 4) return { ok: false, error: 'check' };
  if ((first & second & 127) === 127) return { ok: false, error: 'full' };
  if (second & 128) return { ok: false, error: 'second' };
  const d = bits(first) - bits(second);
  if (d !== 0 && d !== 1) return { ok: false, error: 'count' };
  return { ok: true, fields: { first, second, value, players } };
}
// the 32 prizes, by item number: shirts 0-9, pants 10-20, shoes 21-31 (names read off the equipment screen)
export const ITEMS = ['ピカピカのシャツ', 'ロケットシャツ', 'ブルースのシャツ', 'コウテツシャツ', '2だんめのシャツ', 'たいようのシャツ', 'ヌメヌメのシャツ', 'ダンカーのシャツ',
  'うもうのシャツ', 'まぼろしのシャツ', 'ピカピカのパンツ', 'ロケットパンツ', 'ばんのうパンツ', 'うもうのパンツ', 'まっはパンツ', 'Tバックパンツ',
  'ブルースのパンツ', 'しわしわパンツ', 'オニのパンツ', 'しみつきぱんつ', 'まぼろしのパンツ', 'ピカピカシューズ', 'ロケットシューズ', 'エアシューズ',
  'ブルースのくつ', 'テクノシューズ', 'いっぽんあしのゲタ', 'ナリキンシューズ', 'うもうのくつ', 'こまげた', 'ダンシングシューズ', 'まぼろしのくつ'];
// the four prize lists ($FFA1, $FFAF, $FFBD, $FFCB): for each opponent in STAGES order, the item for the home win
// and the item for the away win
export const PRIZES = [[0x00, 0x01, 0x02, 0x0b, 0x12, 0x12, 0x10, 0x17, 0x0e, 0x04, 0x1b, 0x03, 0x0d, 0x08],
  [0x1d, 0x1e, 0x07, 0x17, 0x13, 0x16, 0x11, 0x04, 0x0b, 0x13, 0x0c, 0x03, 0x05, 0x08],
  [0x07, 0x1c, 0x0b, 0x1f, 0x00, 0x06, 0x03, 0x0f, 0x05, 0x1f, 0x1b, 0x1a, 0x1e, 0x0e],
  [0x0a, 0x1e, 0x10, 0x1a, 0x07, 0x0f, 0x08, 0x12, 0x1e, 0x19, 0x1b, 0x14, 0x0d, 0x09]];
// the item numbers a password hands out, in the order the game lists them ($A8C1: home wins first, then away wins);
// null for prize lists 4-15, which read past the four tables
export function prizes(f) {
  const t = PRIZES[f.value];
  if (!t) return null;
  const out = [];
  for (let i = 0; i < 7; i++) if (f.second >> i & 1) out.push(t[2 * i]);
  for (let i = 0; i < 7; i++) if (f.first >> i & 1) out.push(t[2 * i + 1]);
  return out;
}
