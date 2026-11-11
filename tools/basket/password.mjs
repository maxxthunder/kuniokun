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
