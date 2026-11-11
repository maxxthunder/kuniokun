// node tools/dnm/test_password.mjs : password.mjs round trips and fixed cases (the game side: fuzz.mjs, test_codes.mjs)
import { decode, encode, encodeValues, validate, values, lines, copyTrick, copyKana, yen, bcd, START, STATS, KANA } from './password.mjs';
import assert from 'node:assert';
assert.equal(KANA.length, 75);
// the two passwords a new game showed (keys 0 and 7)
assert.equal(encode(), 'たたたたたたたたであうあずああああ');
assert.deepEqual(decode('けけけけけ けけけじくかく づくくああ').state, START);
assert.equal(decode('けけけけけけけけじくかくづくくああ').key, 7);
assert.equal(lines(encode()), 'たたたたた\nたたたであうあ\nずああああ');
let n = 0, seed = 9;
const rnd = m => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % m; };
for (let i = 0; i < 20000; i++) {
  const s = { stamina: rnd(128), money: bcd(rnd(100000)) };
  STATS.forEach(k => { s[k] = rnd(64); });
  const key = rnd(64), d = decode(encode(s, key));
  assert.ok(d.ok && d.key === key);
  assert.deepEqual({ ...d.state }, { stamina: s.stamina, money: s.money, ...Object.fromEntries(STATS.map(k => [k, s[k]])) });
  n++;
}
// every key 0-63 carries every state: no value ever passes 74
for (let key = 0; key < 64; key++) assert.ok(encodeValues({ ...Object.fromEntries(STATS.map(k => [k, 63])), stamina: 127, money: 99999 }, key).every(v => v <= 74));
assert.equal(yen(decode(encode({ money: 12345 })).state.money), 12345);
// one changed kana, a small vowel, a blank: refused
assert.ok(!validate('いたたたたたたたであうあずああああ') && !validate('ぁたたたたたたたであうあずああああ') && !validate('たたたた'));
assert.deepEqual(decode('いたたたたたたたであうあずああああ').errors, ['check']);
assert.equal(values('ぁ')[0], -0x35);
// the copy trick: tiles straight into the stats; a ゜ mark is lost on the way
assert.deepEqual(copyTrick('だだだだだだだだだだだだ'), { stamina: 127, money: [127, 127, 127], ...Object.fromEntries(STATS.map(k => [k, 63])) });
assert.equal(copyTrick('ぱ').punch, 25);
assert.equal(copyKana(63), 'だ'); assert.equal(copyKana(15), 'た'); assert.equal(copyKana(50), null); assert.equal(copyKana(127, 127), 'だ');
console.log('ok', n, 'round trips');
