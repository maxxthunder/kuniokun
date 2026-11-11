// node tools/nwc/test_password.mjs : password.mjs against the table in each ROM (roms/ needed) and fixed cases
import { ROWS, TEAMS, encode, encodeJP, decode, decodeJP } from './password.mjs';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const rom = n => new URL('../../roms/' + n, import.meta.url);
// the table in the cart: 12 rows of four digits; US/Europe read it from one byte further on
const table = (file, off) => { const d = readFileSync(rom(file)); return Array.from({ length: 12 }, (_, i) => [...d.subarray(off + 4 * i, off + 4 * i + 4)].join('')); };
let roms = 0;
for (const f of ['Nintendo World Cup (USA).nes', 'Nintendo World Cup (USA) (Rev 1).nes', 'Nintendo World Cup (Europe).nes', 'Nintendo World Cup (Europe) (Rev 1).nes', 'Nintendo World Cup (Europe) (Rev 2).nes']) {
  if (!existsSync(rom(f))) continue;
  assert.deepEqual(table(f, 16 + 7 * 0x2000 + 0x1081), ROWS, f);   // $B081: the row's first digit, which the check skips
  roms++;
}
const jp = 'Nekketsu Koukou Dodgeball-bu - Soccer Hen (Japan).nes';
if (existsSync(rom(jp))) { assert.deepEqual(table(jp, 16 + 7 * 0x2000 + 0x0872), ROWS, jp); roms++; }
assert.equal(TEAMS.length, 13);
assert.equal(encode(9, 11), '62611'); assert.equal(encode(12, 0), '12800'); assert.equal(encode(1, 0), '00000');
assert.deepEqual(decode('62611'), { match: 9, team: 11, canonical: '62611' });
assert.deepEqual(decode('62691'), { match: 9, team: 11, canonical: '62611' });   // any non-zero fourth digit is a 1
assert.equal(decode('12813').team, 0);                                          // team 13 and up: U.S.A.
assert.equal(decode('99999'), null); assert.equal(decode('6261'), null);
for (let m = 1; m <= 12; m++) { for (let t = 0; t < 13; t++) assert.deepEqual(decode(encode(m, t)), { match: m, team: t, canonical: encode(m, t) }); assert.equal(decodeJP(encodeJP(m)).match, m); }
assert.equal(encodeJP(12), '1128'); assert.equal(decodeJP('0128'), null);
console.log('ok', roms, 'ROM tables checked');
