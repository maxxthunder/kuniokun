// node tools/rcr/test_password.mjs : password.mjs round trips and fixed cases (the game side: fuzz.mjs, test_codes.lua)
import { decode, encode, encodeValues, validate, values, text, lines, START, STATS, SHIN, K } from './password.mjs';
import assert from 'node:assert';
// the password a new game shows (key 0), and its 32 siblings the keyboard can type without the accent key
const NEW = 'CKXIEeSfqsXJP5fMUFDWGMSHKLbSONMOA';
assert.equal(encode(), NEW);
assert.deepEqual(decode(NEW).state, START);
assert.equal(K.length, 32);
let n = 0, seed = 5;
const rnd = m => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % m; };
for (let i = 0; i < 20000; i++) {
  const s = { stamina: rnd(128), maxPower: rnd(128), skills: rnd(64), flags: rnd(65536),
    money: [rnd(10), rnd(0x9A), rnd(0x9A)], items: Array.from({ length: 8 }, () => rnd(256)) };
  STATS.forEach(k => { s[k] = rnd(64); });
  for (const key of [rnd(32), 32, 33 + rnd(31)]) {
    let v;
    try { v = encodeValues(s, key); } catch { continue; }   // keys 33-63 cannot carry every state
    const d = decode(text(v));
    assert.ok(d.ok, JSON.stringify(d.errors));
    assert.equal(d.key, key);
    assert.deepEqual(d.state, s);
    n++;
  }
}
// keys 0-32 carry every state with plain letters and digits plus A' and B'
for (let key = 0; key <= 32; key++) assert.ok(encodeValues({ ...START, punch: 63, items: [255, 255, 255, 255, 255, 255, 255, 255], flags: 0xFFFF }, key).every(x => x < 64));
assert.ok(validate(encode({}, 32)) && validate(encode({}, 40)) && decode(encode({}, 40)).key === 40);
// one changed letter breaks the check; a stamina, money or value out of range is refused
assert.ok(!validate('DKXIEeSfqsXJP5fMUFDWGMSHKLbSONMOA'));
const bad = (i, x) => { const v = encodeValues(); v[i] ^= x; return v; };   // key 0: flips bits of value i
const fix = v => { const key = v[32]; let s = 0; for (let i = 0; i < 31; i++) s += (key + K[i]) ^ v[i]; v[31] = (key + K[31]) ^ (s & 63); return v; };
assert.deepEqual(decode(fix(bad(10, 8))).errors, ['stamina']);     // stamina bit 7
assert.deepEqual(decode(fix(bad(10, 2))).errors, ['maxPower']);
assert.deepEqual(decode(fix(bad(15, 0x30))).errors, ['cents']);    // cents $C0
assert.deepEqual(decode(fix(bad(14, 15))).errors, ['hundreds']);
assert.ok(decode(fix(bad(18, 0x30))).ok);                          // bits 4-5 of an item's high-bits value are not read
assert.ok(decode(fix(bad(10, 0x30))).ok);
// accepted but not applied: the 17 bytes $AFC7 looks at are all 0 (the first belonging is the 17th)
const Z = { ...Object.fromEntries(STATS.map(k => [k, 0])), stamina: 0, maxPower: 0, money: 0 };
assert.ok(decode(encode(Z)).ignored && decode(encode({ ...Z, items: [0, 5, 0, 0, 0, 0, 0, 0] })).ignored);
assert.ok(!decode(encode({ ...Z, items: [0x40, 0, 0, 0, 0, 0, 0, 0] })).ignored && !decode(fix((() => { const v = encodeValues(Z); v[10] ^= 16; return v; })())).ignored);
// the debug password
assert.equal(values(SHIN).length, 33);
assert.deepEqual(decode(SHIN).state.items.slice(0, 6), [0xB0, 0xB1, 0xB2, 0xB3, 0xB4, 0xB5]);
assert.equal(lines(NEW), 'CKXIEeSfqsX\nJP5fMUFDWGM\nSHKLbSONMOA');
assert.equal(decode(encode({ money: 999.99 })).state.money.join(), '9,153,153');
console.log('ok', n, 'round trips');
