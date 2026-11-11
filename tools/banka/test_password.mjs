// node tools/banka/test_password.mjs : the codec against the ROM's two tables and the cases run in Mesen
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encode, decode, BAD, LAST, sceneOk } from './password.mjs';
const rom = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'roms', 'snes', 'Shin Nekketsu Kouha - Kunio-tachi no Banka (Japan).sfc'));
const at = (bank, a) => (bank & 0x7F) * 0x8000 + a - 0x8000;      // LoROM
// the maker's table at $81B24D: four bytes a scene, [1] = digit 3, [3] = digit 1
for (let s = 0; s <= 0x41; s++) {
  const r = rom.subarray(at(0x81, 0xB24D) + s * 4, at(0x81, 0xB24D) + s * 4 + 4);
  if (s < 2) { assert.deepEqual([r[1], r[3]], [0, 0]); continue; }       // scenes 0 and 1 both show 0?0?
  if (s === 0x31) { assert.deepEqual([r[1], r[3]], [4, 8]); continue; }  // scene 49 shows scene 48's digits
  assert.deepEqual([r[1], r[3]], [Math.floor(s / 10), s % 10], 'scene ' + s);
}
// the check's table at $809677: $0E = refused
const ok = rom.subarray(at(0x80, 0x9677), at(0x80, 0x9677) + 0x3F);
assert.deepEqual([...ok].map((v, i) => v === 0x0E ? i : -1).filter(i => i >= 0), BAD);
assert.equal(ok.length - 1, LAST);
// the tens table the check adds ($818F38)
assert.deepEqual([...rom.subarray(at(0x81, 0x8F38), at(0x81, 0x8F38) + 10)], [0, 10, 20, 30, 40, 50, 60, 70, 80, 90]);
let n = 0;
for (let c = 0; c < 10000; c++) {
  const code = String(c).padStart(4, '0'), d = decode(code);
  if (!d) continue;
  n++;
  assert.ok(sceneOk(d.scene));
  const back = encode(d.scene, d.easy, +code[1], +code[3]);
  assert.equal(back, code);
}
assert.equal(n, 59 * 100 + 4 * 10);      // 59 scenes with any second digit, scene 0 with four
assert.deepEqual(decode('0326'), { scene: 20, easy: false, level: null });   // shown by the game after 0620
assert.deepEqual(decode('1669'), { scene: 61, easy: true, level: null });
assert.deepEqual(decode('0901'), { scene: 0, easy: true, level: 4 });
assert.equal(decode('0000'), null); assert.equal(decode('0800'), null); assert.equal(decode('9040'), null); assert.equal(decode('3060'), null);
assert.equal(encode(2), '2000'); assert.equal(encode(62, true), '2061');
console.log('ok', n, 'passwords');
