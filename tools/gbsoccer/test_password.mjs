// node tools/gbsoccer/test_password.mjs : password.mjs against the tables in both ROMs (roms/gb needed) and fixed cases
import { MATCHES, CODES, TEAMS, encode, decode } from './password.mjs';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
let roms = 0;
for (const f of ['Nintendo World Cup (USA, Europe).gb', 'Nekketsu Koukou Soccer-bu - World Cup Hen (Japan).gb']) {
  const p = new URL('../../roms/gb/' + f, import.meta.url);
  if (!existsSync(p)) continue;
  const d = readFileSync(p), txt = (o, n) => String.fromCharCode(...d.subarray(o, o + n));
  assert.deepEqual(MATCHES.map((_, i) => txt(0x2C7 + 3 * i, 3)), MATCHES, f);
  assert.deepEqual(CODES.map((_, i) => txt(0x2E8 + 2 * i, 2)), CODES, f);
  roms++;
}
assert.equal(TEAMS.length, 13);
// typed in Mesen (tools/gb/soccer_code.lua): 2nd match as U.S.A., the final as Italy, the 10th as Argentina
assert.equal(encode(2, 0), '22431'); assert.equal(encode(12, 12), '01633'); assert.equal(encode(10, 11), '97162');
assert.deepEqual(decode('08651'), { match: 11, team: 9 });
assert.equal(decode('22400'), null); assert.equal(decode('00031'), null); assert.equal(decode('2243'), null);
for (let m = 2; m <= 12; m++) for (let t = 0; t < 13; t++) assert.deepEqual(decode(encode(m, t)), { match: m, team: t });
console.log('ok', roms, 'ROM tables checked');
