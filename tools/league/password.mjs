// Kunio-kun no Nekketsu Soccer League (Famicom, 1993): the Nekketsu League password, ten hex digits (3-3-4).
// It holds the wins against each of the twelve teams (0-3 each) and the points (0-255), nothing else.
//   digits 1-6: two teams per digit, two bits each (team 2n+1 low, team 2n+2 high)
//   digits 7-8: the points, high digit first
//   digit 9:    bits 2-3 = key (0-3, random), bits 0-1 = the check's low two bits
//   digit 10:   the check's high four bits; check = (digits 1-8 added up) & 63
// Digits 1-8 then have T[key*8 + n] added, digit 10 has T[key*8 + 1] added; digit 9 is left as it is.
// T is not a table: the game indexes the 32 bytes of code that follow the routine ($B9C4, bank 11).
// Encoder $B8A5, decoder $B913. Losses and draws are not kept, and neither is the difficulty.
export const T = [0xad, 0x2d, 0x05, 0x29, 0x0f, 0x4a, 0x4a, 0xa8, 0xb9, 0x8e, 0xba, 0x8d, 0x29, 0x05, 0x20, 0x05,
  0xc0, 0x29, 0x03, 0x85, 0x1c, 0xad, 0x4a, 0x05, 0x30, 0x04, 0xa9, 0x0b, 0xd0, 0x03, 0xad, 0x2d];
// the twelve opponents in password order (each one's stars checked on the league screen)
export const TEAMS = ['Korea', 'Mongolia', 'Thailand', 'Guinea', 'Senegal', 'Cameroon', 'Germany', 'England', 'Italy', 'Brazil', 'Argentina', 'Mexico'];
// the league screen read row by row (Asia, Africa, South America, Europe), as indexes into TEAMS
export const SCREEN = [0, 2, 1, 5, 3, 4, 10, 9, 11, 7, 8, 6];
export const LEAGUES = ['Asia', 'Africa', 'South America', 'Europe'];
const HEX = '0123456789ABCDEF';
// "049 B03 DDC4" or "049b03ddc4" -> ten values, or null
export function values(code) {
  const s = String(code).replace(/[\s-]/g, '').toUpperCase();
  return /^[0-9A-F]{10}$/.test(s) ? [...s].map(c => HEX.indexOf(c)) : null;
}
export const text = v => v.map(x => HEX[x]).join('');
export const show = code => { const s = text(values(code)); return s.slice(0, 3) + ' ' + s.slice(3, 6) + ' ' + s.slice(6); };
// { wins: [12 x 0-3], points: 0-255 }, key 0-3 -> the ten digits as a string
export function encode(state = {}, key = 0) {
  const w = state.wins || [], q = Array(10).fill(0);
  for (let x = 0; x < 12; x++) q[x >> 1] |= ((w[x] | 0) & 3) << (x & 1 ? 2 : 0);
  q[6] = (state.points | 0) >> 4 & 15; q[7] = (state.points | 0) & 15;
  const sum = q.slice(0, 8).reduce((a, b) => a + b, 0) & 63;
  q[8] = (key & 3) << 2 | sum & 3;
  q[9] = sum >> 2;
  const k = (key & 3) * 8;
  for (let i = 0; i < 8; i++) q[i] = q[i] + T[k + i] & 15;
  q[9] = q[9] + T[k + 1] & 15;
  return text(q);
}
// -> { ok, key, state: { wins, points }, total } ; ok false: the game starts a new league instead, with no message
export function decode(code) {
  const p = values(code);
  if (!p) return { ok: false, error: 'length' };
  const key = p[8] >> 2, k = key * 8, q = p.slice();
  for (let i = 0; i < 8; i++) q[i] = p[i] - T[k + i] & 15;
  q[9] = p[9] - T[k + 1] & 15;
  const sum = q.slice(0, 8).reduce((a, b) => a + b, 0) & 63;
  if ((q[9] << 2 | p[8] & 3) !== sum) return { ok: false, key, error: 'check' };
  const wins = Array.from({ length: 12 }, (_, x) => q[x >> 1] >> (x & 1 ? 2 : 0) & 3);
  return { ok: true, key, state: { wins, points: q[6] << 4 | q[7] }, total: wins.reduce((a, b) => a + b, 0) };
}
