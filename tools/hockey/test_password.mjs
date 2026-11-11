// node tools/hockey/test_password.mjs : password.mjs against the table in the ROM (roms/ needed) and fixed cases
import { ROWS, TEAMS, encode, decode } from './password.mjs';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const rom = new URL('../../roms/Ike Ike! Nekketsu Hockey-bu - Subette Koronde Dairantou (Japan).nes', import.meta.url);
let roms = 0;
if (existsSync(rom)) {
  const d = readFileSync(rom), off = 16 + 15 * 0x2000 + 0x0B18;   // $EB18 in the last bank
  assert.deepEqual(Array.from({ length: 12 }, (_, i) => [...d.subarray(off + 4 * i, off + 4 * i + 4)].join('')), ROWS);
  assert.equal(d[16 + 15 * 0x2000 + 0x0AE8], 0x0C);               // $EAE7 CMP #$0C: twelve rows
  roms++;
}
assert.equal(TEAMS.length, 10);
assert.equal(new Set(ROWS).size, 12);
for (let r = 1; r <= 12; r++) assert.equal(decode(encode(r)).row, r);
assert.deepEqual(decode('9250'), { row: 10, game: 10 });
assert.deepEqual(decode('7031'), { row: 11, sound: true });
assert.deepEqual(decode('4728'), { row: 12, game: 2, hard: true });
assert.equal(decode('0000'), null); assert.equal(decode('132'), null);
console.log('ok', roms, 'ROM table checked');
