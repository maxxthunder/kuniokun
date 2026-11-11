// node tools/kakutou/test_password.mjs : password.mjs against the ROM's bytes (roms/ needed), fixed cases and round trips
import { encode, decode, tiles, text, nameTiles, nameText, nameOk, CAST, castFields } from './password.mjs';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert';
const rom = new URL('../../roms/Nekketsu Kakutou Densetsu (Japan).nes', import.meta.url);
let roms = 0;
if (existsSync(rom)) {
  const d = readFileSync(rom), o = 16 + 8 * 0x2000;
  assert.deepEqual([...d.subarray(o + 0xE84, o + 0xE8E)], [4, 2, 0xFF, 6, 4, 2, 0xFF, 1, 3, 1]);   // $8E84: bits shifted out of each kana
  assert.deepEqual([...d.subarray(o + 0xE8F, o + 0xE94)], nameTiles('りき'));                     // $8E8F: the name that sets blood type 4
  assert.deepEqual([d[o + 0xD41], d[o + 0xD45]], [0x31, 0x3F]);                                    // $8D40: the key's range
  CAST.forEach(([n, blood, month, day], i) => {                                                    // $8AE1: the cast
    const r = d.subarray(o + 0xAE1 + 16 * i, o + 0xAF1 + 16 * i);
    assert.deepEqual([[...r.subarray(0, 5)], r[7], r[14], r[15]], [nameTiles(n), blood, month, day], n);
  });
  roms++;
}
// what the game showed for きがぱ, level 1, 1/1, blood A, style 3 (read from $05DC), and the record it loads back
const shown = text([0x3d, 0x6e, 0x76, 0x52, 0x4a, 0x3a, 0x3a, 0x3a, 0x42, 0x56, 0x3a, 0x6e]);
assert.deepEqual(decode(shown), { ok: true, key: 9, spare: 0, fields: { blood: 0, name: nameTiles('きがぱ'), level: 1, month: 1, day: 1, style: 3 } });
assert.equal(encode(decode(shown).fields, 9), shown);
assert.equal(nameText(nameTiles('まっくす')), 'まっくす'); assert.equal(nameText([0x3d, 0x0b, 0, 0, 0]), 'きー');
// typed in Mesen (tools/kakutou/test_codes.lua)
assert.equal(decode('ぇぺごぐふづぁみちねぁた').fields.level, 32);
assert.equal(decode('あああああああああああい').error, 'check');
assert.equal(decode('あああ').error, 'length');
// partner passwords accepted in Mesen: Riki and Ookuma at level 32
assert.deepEqual(castFields(15, 32), { blood: 2, name: nameTiles('おおくま'), level: 32, month: 2, day: 19, style: 3 });
assert.equal(castFields(4, 32).style, 1); assert.equal(CAST.length, 18);
let s = 1, n = 0; const rnd = k => (s = (s * 1103515245 + 12345) >>> 0, (s >>> 8) % k);
const ok = Array.from({ length: 256 }, (_, t) => t).filter(nameOk);
for (let i = 0; i < 20000; i++) {
  const f = { blood: rnd(4), name: Array.from({ length: 5 }, () => ok[rnd(ok.length)]), level: 1 + rnd(32), month: rnd(16), day: rnd(32), style: rnd(4) };
  const key = rnd(14), spare = rnd(4), c = encode(f, key, spare), d = decode(c);
  assert.ok(d.ok && d.key === key && d.spare === spare, c); assert.deepEqual(d.fields, f);
  assert.ok(tiles(c).every(t => t >= 0x31 && t <= 0x7D)); n++;
}
console.log('ok', n, 'round trips,', roms, 'ROM checked');
