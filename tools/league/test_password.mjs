// node tools/league/test_password.mjs : password.mjs against the ROM's bytes (roms/ needed), fixed cases and round trips
import { T, TEAMS, SCREEN, encode, decode, show } from './password.mjs';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const rom = new URL('../../roms/Kunio-kun no Nekketsu Soccer League (Japan).nes', import.meta.url);
let roms = 0;
if (existsSync(rom)) {
  const d = readFileSync(rom), o = 16 + 11 * 0x2000 + 0x19C4;   // $B9C4, bank 11: the code the key "table" points into
  assert.deepEqual([...d.subarray(o, o + 32)], T);
  roms++;
}
assert.equal(TEAMS.length, 12); assert.deepEqual([...SCREEN].sort((a, b) => a - b), [...Array(12).keys()]);
// the two passwords the game showed for a new league (keys 0 and 3)
assert.equal(encode({}, 0), 'DD59FAA80D'); assert.equal(encode({}, 3), '049B03DDC4');
assert.equal(show('dd59faa80d'), 'DD5 9FA A80D');
// typed in Mesen (tools/league/test_codes.lua)
assert.deepEqual(decode('BAC80BEAB5').state, { wins: [3, 2, 1, 0, 1, 2, 3, 0, 0, 1, 2, 3], points: 69 });
assert.deepEqual(decode('8D9C84F44C'), { ok: true, key: 1, state: { wins: Array(12).fill(3), points: 255 }, total: 36 });
assert.equal(decode('1234567890').ok, false); assert.equal(decode('0000000000').ok, false); assert.equal(decode('123').ok, false);
let s = 1, n = 0; const rnd = k => (s = (s * 1103515245 + 12345) >>> 0, (s >>> 8) % k);
for (let i = 0; i < 20000; i++) {
  const st = { wins: Array.from({ length: 12 }, () => rnd(4)), points: rnd(256) }, key = rnd(4), c = encode(st, key), d = decode(c);
  assert.ok(d.ok && d.key === key); assert.deepEqual(d.state, st); n++;
}
// one in 64 of all ten-digit numbers passes the check: count over one slice
let ok = 0; for (let i = 0; i < 65536; i++) if (decode('ABCDEF' + i.toString(16).padStart(4, '0')).ok) ok++;
assert.equal(ok, 1024);
console.log('ok', n, 'round trips,', roms, 'ROM checked');
