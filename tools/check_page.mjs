// Check the built index.html: pull out its data script (codec, code list, game setup), run it, and assert that every
// password in docs/rcr_codes.json is accepted, shown in three rows, and that wrong ones get a reason.
//   node tools/check_page.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.match(/<script id="data">([\s\S]*?)<\/script>/)?.[1];
assert.ok(src, 'no <script id="data"> in index.html');
const { RCR, DNM, CODES, GAMES } = new Function(src + '\nreturn { RCR, DNM, CODES, GAMES };')();
const g = GAMES.find(x => x.id === 'rcr');
let n = 0;
for (const e of CODES.rcr) {
  if (!g.shape.test(e.code) || e.section !== 'Passwords') continue;
  const k = g.check(g.norm(e.code));
  assert.ok(k, 'rejected: ' + e.code);
  assert.equal(g.show(e.code).split('\n').length, 3, 'three rows: ' + e.code);
  n++;
}
assert.ok(n >= 10, 'passwords found');
assert.equal(g.check(g.norm('MShin Technos Japan')).title, 'Debug password');
assert.equal(g.check(g.norm('CKXIEeSfqsX JP5fMUFDWGM SHKLbSONMOA')).fields.punch, 15);
// an accent typed as ' or as an accented letter
assert.equal(g.norm('Áb'), "A'b");
assert.ok(g.check(g.norm("Y'U'D'q'k'w'p'W'p'f'V'J'H'U'a'N'T'e'e'F'd'p'r'v'O's'y'j'Z'e'r'y'B'")).fields.key === 63);
assert.ok(g.show("iq3okA'yB'KM3pvZB's0lj2msynqr7yutsug").includes('Á'));
// one wrong letter: refused, with the reason
assert.equal(g.check(g.norm('DKXIEeSfqsX JP5fMUFDWGM SHKLbSONMOA')), null);
assert.match(g.why(g.norm('DKXIEeSfqsX JP5fMUFDWGM SHKLbSONMOA')), /check value/);
assert.ok(g.short('CKX') && !g.short('CKXIEeSfqsXJP5fMUFDWGMSHKLbSONMOA'));
// the all-zero password is accepted and flagged as ignored
assert.match(g.check(g.norm(RCR.encode({ ...Object.fromEntries(RCR.STATS.map(s => [s, 0])), stamina: 0, maxPower: 0, money: 0 }))).title, /ignores/);
// Downtown Nekketsu Monogatari
const j = GAMES.find(x => x.id === 'dnm');
for (const e of CODES.dnm) {
  if (e.section !== 'Passwords') continue;
  assert.ok(j.shape.test(e.code) && j.check(e.code), 'rejected: ' + e.code);
  n++;
}
assert.equal(j.check('たたたたた たたたであうあ ずああああ').fields.punch, 15);
assert.equal(j.check('いたたたたたたたであうあずああああ'), null);
assert.match(j.why('ぁたたたたたたたであうあずああああ'), /never accepts/);
assert.equal(DNM.copyTrick('だだだだだだだだだだだだ').punch, 63);
// Nintendo World Cup
const w = GAMES.find(x => x.id === 'nwc');
for (const e of CODES.nwc) { if (e.section !== 'Passwords') continue; assert.ok(w.shape.test(e.code) && w.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(w.check('62691').fields.team, 11);
assert.equal(w.check('1128').fields.match, 12);
assert.equal(w.check('99999'), null);
console.log('ok', n, 'passwords');
