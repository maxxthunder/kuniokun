// node tools/league/fuzz.mjs gen N > codes.lua   : N passwords (half random digits, half valid for a random state)
// node tools/league/fuzz.mjs check out.txt       : compare the game's "CODE ..." lines (fuzz.lua) with password.mjs
import { encode, decode } from './password.mjs';
import { readFileSync } from 'node:fs';
const [, , cmd, arg] = process.argv;
let s = 12345; const rnd = n => (s = (s * 1103515245 + 12345) >>> 0, (s >>> 8) % n);
if (cmd === 'gen') {
  const out = [];
  for (let i = 0; i < +arg; i++) out.push(i & 1 ? encode({ wins: Array.from({ length: 12 }, () => rnd(4)), points: rnd(256) }, rnd(4))
    : Array.from({ length: 10 }, () => '0123456789ABCDEF'[rnd(16)]).join(''));
  console.log('CODES = {' + out.map(c => `'${c}'`).join(',') + '}');
} else {
  let n = 0, ok = 0, bad = 0;
  for (const l of readFileSync(arg, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^CODE (\w+) ((?:[0-9a-f]{2} ){12})pts=(\d+) loss=\d+ wins=(\d+)/);
    if (!m) continue;
    n++;
    const d = decode(m[1]), st = d.ok ? d.state : { wins: Array(12).fill(0), points: 0 };
    const want = st.wins.map(w => ['00', '81', 'c2', 'e3'][w]).join(' ') + ' ' + st.points + ' ' + st.wins.reduce((a, b) => a + b, 0);
    const got = m[2].trim() + ' ' + m[3] + ' ' + m[4];
    if (d.ok) ok++;
    if (want !== got) { bad++; console.log('MISMATCH', m[1], 'game:', got, 'codec:', want); }
  }
  console.log(n, 'passwords,', ok, 'valid,', bad, 'mismatches');
  process.exit(bad || !n ? 1 : 0);
}
