// Downtown Nekketsu Monogatari (Famicom, Japan) passwords: the game's decoder ($BE02, bank 3) and encoder ($BD15,
// bank 7) in JS. A password is 17 kana (5-7-5), each one of 75 values:
//   0-49  あ-ん (46 kana in keyboard order) then っ ゃ ゅ ょ      tiles $C0-$F1
//   50-64 が-ど                                                  tiles $75-$83
//   65-69 ば-ぼ                                                  tiles $89-$8D
//   70-74 ぱ-ぽ                                                  tiles $39-$3D
// The small ぁ ぃ ぅ ぇ ぉ on the keyboard are tiles $B5-$B9, which the decoder refuses.
export const KANA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんっゃゅょ',
  ...'がぎぐげござじずぜぞだぢづでど', ...'ばびぶべぼ', ...'ぱぴぷぺぽ'];
export const STATS = ['punch', 'kick', 'weapon', 'throwing', 'agility', 'defense', 'strength', 'willPower'];
// a new game: every stat 15, Stamina 63, 200 yen (money bytes: cents, dollars, hundreds in the US game's terms)
export const START = { punch: 15, kick: 15, weapon: 15, throwing: 15, agility: 15, defense: 15, strength: 15, willPower: 15, stamina: 63, money: [0, 2, 0] };

/** text -> values; spaces and line breaks are dropped. A small vowel is -(its tile AND $7F), which is what the decoder
 *  carries on with after counting it as an error; anything else unknown (a blank) is null */
export const SMALL = [...'ぁぃぅぇぉ'];
export function values(code) {
  return [...String(code).normalize('NFC')].filter(c => !/\s/.test(c)).map(c => {
    const i = KANA.indexOf(c), k = SMALL.indexOf(c);
    return i >= 0 ? i : k >= 0 ? -(0x35 + k) : null;
  });
}
export const text = vals => vals.map(v => KANA[v]).join('');
export const lines = code => { const t = [...String(code).normalize('NFC')].filter(c => !/\s/.test(c)); return [t.slice(0, 5), t.slice(5, 12), t.slice(12)].map(r => r.join('')).join('\n'); };

/** the three money bytes (BCD) as yen: the game shows hundreds, dollars, cents as six digits */
export const yen = ([h, d, c]) => (h & 15) * 10000 + (d >> 4) * 1000 + (d & 15) * 100 + (c >> 4) * 10 + (c & 15);
export function bcd(n) {
  const d = k => Math.floor(n / k) % 10;
  return [d(10000), d(1000) << 4 | d(100), d(10) << 4 | d(1)];
}

/** state -> 17 values. key 0-63 (the game takes it from a counter). */
export function encodeValues(st = {}, key = 0) {
  const s = { ...START, ...st };
  if (typeof s.money === 'number') s.money = bcd(s.money);
  const [h, d, c] = s.money;
  const b = [...STATS.map(n => s[n] & 255), s.stamina & 255, c, d, h];
  b[12] = b.reduce((a, x) => a + x, 0) & 127;                 // the check, over the full money bytes
  b[13] = key & 63;
  let b14 = (c >> 7) << 2 | (d >> 7) << 1 | h >> 7;           // bit 7 of each money byte
  b[9] &= 127; b[10] &= 127; b[11] &= 127;
  const f = (i, v) => { v ^= key; return v >= 75 ? [v - 75, 1] : [v, 0]; };   // $BE72: one subtraction of 75, its carry kept
  const run = (from, to, acc) => { for (let i = from; i <= to; i++) { const [v, cy] = f(i, b[i]); b[i] = v; acc = (acc << 1 | cy) & 255; } return acc; };
  b[14] = run(0, 2, b14);
  b[15] = run(3, 8, 0);
  b[16] = run(9, 14, 0);      // values 10-15, the key among them (key XOR key = 0) and the carry byte b[14]
  b[13] = key & 63;
  return b;
}
export function encode(st, key = 0) {
  const v = encodeValues(st, key);
  if (v.some(x => x > 74)) throw new Error('that state has no password under key ' + key);
  return text(v);
}

/** What the decoder makes of 17 values: {ok, errors, key, state}. With errors the game's own clean-up is applied
 *  to state (stats and Stamina halved, money cut down), as $BF07 does. */
export function decode(code) {
  const raw = Array.isArray(code) ? code : values(code);
  if (raw.length !== 17) return { ok: false, errors: ['length'] };
  let err = 0;
  const errors = [];
  const bad = what => { err++; errors.push(what); };
  const b = raw.map((x, i) => { if (x === null || x < 0) { bad('char ' + (i + 1)); return x === null ? 0 : -x; } return x; });
  const key = b[13];
  const un = (i, cy) => { b[i] = ((b[i] + (cy ? 75 : 0)) & 255) ^ key; };
  let acc = b[16] & 0xFD;                                     // the key's own carry bit is dropped
  for (let i = 14; i >= 9; i--) { un(i, acc & 1); acc >>= 1; }
  acc = b[15];
  for (let i = 8; i >= 3; i--) { un(i, acc & 1); acc >>= 1; }
  acc = b[14];
  for (let i = 2; i >= 0; i--) { un(i, acc & 1); acc >>= 1; }
  for (const i of [11, 10, 9]) { b[i] = (b[i] & 127) | (acc & 1) << 7; acc >>= 1; }
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += b[i];
  if ((sum & 127) !== b[12]) bad('check');
  for (let i = 0; i < 8; i++) if (b[i] >= 64) { bad(STATS[i]); b[i] &= 63; }
  if (b[8] >= 128) { bad('stamina'); b[8] &= 127; }
  if (b[11] & 0xF0) { bad('money'); b[11] = 0; }
  if ((b[11] & 15) >= 10) { bad('money'); b[11] = (b[11] & 15) >> 1; }
  for (const i of [10, 9]) {
    if ((b[i] & 0xF0) >= 0xA0) { bad('money'); b[i] = ((b[i] & 0xF0) >> 1 & 0xF0) | (b[i] & 15); }
    if ((b[i] & 15) >= 10) { bad('money'); b[i] = (b[i] & 0xF0) | (b[i] & 15) >> 1; }
  }
  // $BF07: with errors (unless their count happens to equal the check value) everything is cut down
  const penalty = err > 0 && b[12] !== err;
  if (penalty) {
    for (let i = 0; i <= 8; i++) b[i] >>= 1;
    b[11] = 0;
    b[10] = (b[10] & 15) >> 1;
    b[9] = (b[9] & 0xF0) >> 1 & 0xF0 | (b[9] & 15) >> 1;       // the game reads the high digit from player 1's byte for both players
  }
  const state = { stamina: b[8] & 127, money: [b[11], b[10], b[9]] };
  STATS.forEach((n, i) => { state[n] = b[i] & 63; });
  return { ok: err === 0, errors, key, penalty, state };
}
export const validate = code => decode(code).ok;

// ---- the copy trick: COPY, END, COPY, END applies player 1's password without decoding it ----
// COPY trades the two players' passwords. With it pressed before each END, each END checks the other player's
// (valid) password, and $B02B then loads player 1's stats straight from the 17 tiles typed: stat = tile AND $3F,
// Stamina = tile AND $7F, the three money bytes = the tiles themselves.
export const tileOf = v => (v === null || v === undefined ? 0 : v < 0 ? 0x80 - v : v < 50 ? 0xC0 + v : v < 65 ? 0x75 + v - 50 : v < 70 ? 0x89 + v - 65 : 0x39 + v - 70);
/** what the copy trick loads from a typed password ('_' or a missing character = a blank) */
export function copyTrick(code) {
  // COPY redraws both passwords and drops every ゜ mark on the way: ぱ arrives as は
  const plain = c => { const i = 'ぱぴぷぺぽ'.indexOf(c); return i < 0 ? c : 'はひふへほ'[i]; };
  const t = [...String(code).normalize('NFC')].filter(c => !/\s/.test(c)).map(c => (c === '_' ? 0 : tileOf(values(plain(c))[0])));
  while (t.length < 12) t.push(0);
  const state = { stamina: t[8] & 127, money: [t[11], t[10], t[9]] };
  STATS.forEach((n, i) => { state[n] = t[i] & 63; });
  return state;
}
/** the kana that gives a stat value (0-63) with the copy trick, or null when no key makes it */
export function copyKana(value, mask = 63) {
  const all = [...KANA.slice(0, 70), ...SMALL];   // not the ぱ row: its mark is lost
  const k = all.find(c => (tileOf(values(c)[0]) & mask) === value);
  return k === undefined ? (value === 0 ? '_' : null) : k;
}
