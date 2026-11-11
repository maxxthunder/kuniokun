// node tools/basket/fuzz.mjs gen N > codes.lua : N passwords (a third random digits, a third with a right check, a third valid)
// node tools/basket/fuzz.mjs check out.txt     : compare the game's "CODE ..." lines (fuzz.lua) with password.mjs
import { encode, decode } from './password.mjs';
import { readFileSync } from 'node:fs';
const [, , cmd, arg] = process.argv;
let s = 4242; const rnd = n => (s = (s * 1103515245 + 12345) >>> 0, (s >>> 8) % n);
const pick = n => { let m = 0; while (n) { const b = 1 << rnd(7); if (!(m & b)) { m |= b; n--; } } return m; };
if (cmd === 'gen') {
  const out = [];
  for (let i = 0; i < +arg; i++) {
    if (i % 3 === 0) out.push(Array.from({ length: 6 }, () => '0123456789ABCDEF'[rnd(16)]).join(''));
    else if (i % 3 === 1) out.push(encode({ first: rnd(128), second: rnd(128), value: rnd(16), players: 1 + rnd(2) }));
    else { const n = rnd(7), one = rnd(2); out.push(encode({ first: pick(n + one), second: pick(n), value: rnd(16), players: 1 + rnd(2) })); }
  }
  console.log('CODES = {' + out.map(c => `'${c}'`).join(',') + '}');
} else {
  let n = 0, ok = 0, bad = 0;
  for (const l of readFileSync(arg, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^CODE (\w+) ok=\d first=(\w+) second=(\w+) value=(\d+) players=(\d)/);
    if (!m) continue;
    n++;
    const d = decode(m[1]), f = d.ok ? d.fields : { first: 0, second: 0, value: 0, players: 1 };
    if (d.ok) ok++;
    const want = [f.first, f.second, f.value, f.players].join(), got = [parseInt(m[2], 16), parseInt(m[3], 16), +m[4], +m[5]].join();
    if (want !== got) { bad++; console.log('MISMATCH', l, '| codec', want, d.error || ''); }
  }
  console.log(n, 'passwords,', ok, 'valid,', bad, 'mismatches');
  process.exit(bad || !n ? 1 : 0);
}
