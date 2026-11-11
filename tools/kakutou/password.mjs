// Nekketsu Kakutou Densetsu (Famicom, 1992): the fighter password, 12 kana.
// Kana are tile numbers in Unicode order from ぁ = $31 (so が = か + 1); a password uses ぁ ($31) to ろ ($7D).
//   kana 11: the key, $31-$3E (ぁ to ぎ). The game makes 8 of them, the decoder takes all 14.
//   kana 12: the check: (kana 1-11 added up) & 63, + $31
//   kana 1-10: each minus the key is a 6-bit value; the 60 bits in order are
//     blood type (2), the name's five tiles (8 each), level - 1 (5), birth month (4), birth day (5), style (2),
//     and two bits nothing reads.
// Encoder $8C01, decoder $8D22 (check $8D35, unpack $8D72), bank 8.
export const A = 0x31;
export const BLOOD = ['A', 'B', 'O', 'AB'];
// what the status screen shows for each style value: which of throws / punches / kicks gets the bonus
export const STYLES = ['All-round', 'Punches', 'Kicks', 'Throws'];
export const kana = t => String.fromCharCode(0x3041 + t - A);
export const tile = ch => ch.charCodeAt(0) - 0x3041 + A;
// name tiles the decoder allows: blank, ー, and ぁ-ん without ゎ ゐ ゑ ($8E13)
export const nameOk = t => t === 0 || t === 0x0B || (t >= 0x31 && t <= 0x83 && t !== 0x7E && t !== 0x80 && t !== 0x81);
export const nameText = ts => ts.map(t => t === 0 ? '' : t === 0x0B ? 'ー' : kana(t)).join('');
export const nameTiles = s => { const t = [...String(s).normalize('NFC')].map(c => c === 'ー' ? 0x0B : tile(c)); while (t.length < 5) t.push(0); return t; };
// "らふまずけ ぁぁぁおぞぁて" -> 12 tiles, or null
export function tiles(code) {
  const s = [...String(code).normalize('NFC').replace(/\s/g, '')];
  if (s.length !== 12) return null;
  const t = s.map(tile);
  return t.every(x => x >= A && x <= 0x83) ? t : null;
}
export const text = ts => ts.map(kana).join('');
// { blood 0-3, name: [5 tiles], level 1-32, month 0-15, day 0-31, style 0-3 }, key 0-13, spare 0-3 -> 12 kana
export function encode(f, key = 0, spare = 0) {
  const n = f.name, b6 = (f.level - 1) & 31, b7 = f.month & 15, b8 = f.day & 31;
  const v = [(f.blood & 3) << 4 | n[0] >> 4, (n[0] & 15) << 2 | n[1] >> 6, n[1] & 63, n[2] >> 2, (n[2] & 3) << 4 | n[3] >> 4,
    (n[3] & 15) << 2 | n[4] >> 6, n[4] & 63, b6 << 1 | b7 >> 3, (b7 & 7) << 3 | b8 >> 2, (b8 & 3) << 4 | (f.style & 3) << 2 | spare & 3];
  const k = A + key, c = v.map(x => x + k);
  c.push(k);
  c.push((c.reduce((a, b) => a + b, 0) & 63) + A);
  return text(c);
}
// -> { ok, error?, key, spare, fields }
export function decode(code) {
  const c = tiles(code);
  if (!c) return { ok: false, error: 'length' };
  const k = c[10];
  if (k < A || k > 0x3E) return { ok: false, error: 'key' };
  if ((c.slice(0, 11).reduce((a, b) => a + b, 0) & 63) + A !== c[11]) return { ok: false, error: 'check' };
  const v = c.slice(0, 10).map(x => x - k);
  if (v.some(x => x < 0 || x > 63)) return { ok: false, error: 'range' };
  const name = [(v[0] & 15) << 4 | v[1] >> 2, (v[1] & 3) << 6 | v[2], v[3] << 2 | v[4] >> 4, (v[4] & 15) << 4 | v[5] >> 2, (v[5] & 3) << 6 | v[6]];
  if (!name.every(nameOk)) return { ok: false, error: 'name' };
  const fields = { blood: v[0] >> 4, name, level: (v[7] >> 1) + 1, month: (v[7] & 1) << 3 | v[8] >> 3, day: (v[8] & 7) << 2 | v[9] >> 4, style: v[9] >> 2 & 3 };
  return { ok: true, key: k - A, spare: v[9] & 3, fields };
}
// the cast (table at $8AE1, bank 8, 16 bytes each): name, blood type, birth month, birth day. The style of the first
// sixteen is their row on the partner screen (index >> 2). A fighter with one of these names is that character.
// The last two are the bosses: the status screen shows no password for them, but one made here loads.
export const CAST = [['くにお', 3, 11, 27], ['しばた', 3, 10, 17], ['いしづき', 2, 4, 4], ['やまいし', 0, 6, 28], ['りき', 4, 5, 5], ['えびはら', 3, 9, 2],
  ['ましば', 0, 8, 20], ['じんない', 2, 6, 11], ['ひめやま', 1, 1, 19], ['らいどう', 2, 12, 20], ['あおい', 3, 3, 3], ['あんざわ', 1, 7, 3],
  ['みどう', 1, 1, 1], ['ふじくら', 0, 11, 6], ['すが', 0, 5, 25], ['おおくま', 2, 2, 19], ['とらいち', 3, 12, 6], ['とらじ', 1, 9, 1]];
// the fields of cast member i as the game itself would save them. In a one-player game the partner's password must be
// one of the first sixteen of these (name, blood type, style and star sign all checked at $B369); the level is free.
export const castFields = (i, level = 1) => ({ blood: CAST[i][1] & 3, name: nameTiles(CAST[i][0]), level, month: CAST[i][2], day: CAST[i][3], style: i < 16 ? i >> 2 : 0 });
