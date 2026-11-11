// node tools/basket/test_password.mjs : password.mjs against the ROM's bytes (roms/ needed), fixed cases and round trips
import { encode, decode, STAGES, ITEMS, PRIZES, prizes } from './password.mjs';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const rom = new URL('../../roms/Nekketsu! Street Basket - Ganbare Dunk Heroes (Japan).nes', import.meta.url);
let roms = 0;
if (existsSync(rom)) {
  const d = readFileSync(rom), b6 = 16 + 6 * 0x2000;
  assert.deepEqual([...d.subarray(b6 + 0x2BE, b6 + 0x2C6)], [0, 1, 4, 7, 3, 5, 2, 6]);       // $82BE: map slot -> stage
  assert.deepEqual([...d.subarray(b6 + 0x4C1, b6 + 0x4C9)], [0, 1, 2, 4, 8, 16, 32, 64]);    // $84C1: stage -> flag
  const bf = 16 + 15 * 0x2000;                                                              // $FF99: four pointers, then the lists
  PRIZES.forEach((t, k) => { const p = d[bf + 0x1F99 + 2 * k] | d[bf + 0x1F9A + 2 * k] << 8; assert.deepEqual([...d.subarray(bf + p - 0xE000, bf + p - 0xE000 + 14)], t); });
  roms++;
}
assert.equal(STAGES.length, 7); assert.equal(ITEMS.length, 32);
// the list the game built for FE7ED0 (read from $D3 in Mesen)
assert.deepEqual(prizes(decode('FE7ED0').fields), [0x02, 0x12, 0x10, 0x0e, 0x1b, 0x0d, 0x01, 0x0b, 0x12, 0x17, 0x04, 0x03, 0x08]);
assert.deepEqual(prizes(decode('FE7E03').fields), [0x10, 0x07, 0x08, 0x1e, 0x1b, 0x0d, 0x1e, 0x1a, 0x0f, 0x12, 0x19, 0x14, 0x09]);
assert.equal(prizes(decode('FE7ECF').fields), null);
assert.equal(encode({ first: 0, second: 0, value: 3 }), '000033');       // what the game shows at the start (its value was 3)
assert.deepEqual(decode('fe7e03'), { ok: true, fields: { first: 127, second: 126, value: 3, players: 1 } });
assert.equal(decode('FF7E13').fields.players, 2);
assert.equal(decode('000000').ok, true);
assert.equal(decode('123456').error, 'check');
assert.equal(decode(encode({ first: 127, second: 127 })).error, 'full');
assert.equal(decode(encode({ first: 1, second: 6 })).error, 'count');
assert.equal(decode('0080' + '03').error, 'check'); assert.equal(decode('008033').error, 'second');
let s = 1, n = 0; const rnd = k => (s = (s * 1103515245 + 12345) >>> 0, (s >>> 8) % k);
for (let i = 0; i < 20000; i++) {
  const f = { first: rnd(128), second: rnd(128), value: rnd(16), players: 1 + rnd(2) }, d = decode(encode(f));
  if (d.ok) { assert.deepEqual(d.fields, f); n++; } else assert.ok(['full', 'count'].includes(d.error));
}
console.log('ok', n, 'round trips,', roms, 'ROM checked');
