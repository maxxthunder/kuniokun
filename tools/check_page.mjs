// Check the built index.html: pull out its data script (codec, code list, game setup), run it, and assert that every
// password in docs/rcr_codes.json is accepted, shown in three rows, and that wrong ones get a reason.
//   node tools/check_page.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const src = html.match(/<script id="data">([\s\S]*?)<\/script>/)?.[1];
assert.ok(src, 'no <script id="data"> in index.html');
const { RCR, DNM, HKY, LG, KKD, BSK, CODES, GAMES } = new Function(src + '\nreturn { RCR, DNM, HKY, LG, KKD, BSK, CODES, GAMES };')();
const norm = s => String(s).toUpperCase().replace(/[\s-]/g, '');   // the page's default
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
// Ike Ike! Nekketsu Hockey-bu
const h = GAMES.find(x => x.id === 'hockey');
for (const e of CODES.hockey) { if (e.section !== 'Passwords') continue; assert.ok(h.shape.test(e.code) && h.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(h.check('7031').title, 'Sound test');
assert.equal(h.check('4728').fields.game, 2);
assert.equal(h.check('0000'), null);
assert.equal(HKY.encode(10), '9250');
// Kunio-kun no Nekketsu Soccer League
const l = GAMES.find(x => x.id === 'league');
for (const e of CODES.league) { if (e.section !== 'Passwords') continue; assert.ok(l.shape.test(e.code) && l.check(norm(e.code)), 'rejected: ' + e.code); n++; }
assert.equal(l.check('8D9C84F44C').title, '36 wins, 255 points');
assert.match(l.check('CCC9FAEE38').detail, /offer/);
assert.equal(l.check('1234567890'), null);
assert.equal(l.show('dd59faa80d'), 'DD5 9FA A80D');
assert.equal(LG.encode({}, 3), '049B03DDC4');
// Nekketsu Kakutou Densetsu
const k = GAMES.find(x => x.id === 'kakutou');
for (const e of CODES.kakutou) { if (e.section !== 'Passwords') continue; assert.ok(k.shape.test(e.code) && k.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(k.check('ぇぺごぐふづぁみちねぁた').title, 'まっくす, level 32');
assert.equal(k.check('あああああああああああい'), null);
assert.match(k.why('あああああああああああい'), /check kana/);
assert.equal(k.check(KKD.encode(KKD.castFields(16))).title, 'とらいち, level 1');
assert.equal(KKD.decode(KKD.encode({ blood: 2, name: KKD.nameTiles('りき'), level: 7, month: 5, day: 5, style: 1 }, 13)).fields.level, 7);
// Nekketsu! Street Basket
const b = GAMES.find(x => x.id === 'basket');
for (const e of CODES.basket) { if (e.section !== 'Passwords') continue; assert.ok(b.shape.test(e.code) && b.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(b.check('000033').title, 'A new story, 1 player');
assert.equal(b.check('FF7E13').fields.players, 2);
assert.equal(b.check('123456'), null);
assert.match(b.why(BSK.encode({ first: 1, second: 6 })), /one more/);
// Kunio-tachi no Banka
const bk = GAMES.find(x => x.id === 'banka');
for (const e of CODES.banka) { if (e.section !== 'Passwords') continue; assert.ok(bk.shape.test(e.code) && bk.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(bk.check('1669').title, 'Scene 61, EASY'); assert.equal(bk.check('9040'), null);
// Nintendo World Cup (Game Boy)
const gs = GAMES.find(x => x.id === 'gbsoccer');
for (const e of CODES.gbsoccer) { if (e.section !== 'Passwords') continue; assert.ok(gs.shape.test(e.code) && gs.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(gs.check('01633').title, 'The final as Italy'); assert.equal(gs.check('22400'), null);
// the PC Engine and Mega Drive Soccer Hen
const pc = GAMES.find(x => x.id === 'pcsoccer');
for (const e of CODES.pcsoccer) { if (e.section !== 'Passwords') continue; assert.ok(pc.shape.test(e.code) && pc.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(pc.check('6210').title, 'Match 13'); assert.equal(pc.check('1128'), null);
const cd = GAMES.find(x => x.id === 'pcecd');
for (const e of CODES.pcecd) { if (e.section !== 'Passwords') continue; assert.ok(cd.shape.test(e.code) && cd.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(cd.check('5050').title, 'Match 17'); assert.equal(cd.check('6210'), null);
const md = GAMES.find(x => x.id === 'mdsoccer');
for (const e of CODES.mdsoccer) { if (e.section !== 'Passwords') continue; assert.ok(md.shape.test(e.code) && md.check(e.code), 'rejected: ' + e.code); n++; }
assert.equal(md.check('0256').title, 'Match 2, 2 players'); assert.equal(md.check('4126').title, 'Sound test'); assert.equal(md.check('4127'), null);
console.log('ok', n, 'passwords');
