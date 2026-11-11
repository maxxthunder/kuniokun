// node tools/dnm/fuzz.mjs [n] [seed] : n random passwords (default 300) through the game's decoder in Mesen
// (fuzz.lua; MESEN and SCRATCH set) and compare the error count and the stats with password.mjs. A third are valid
// states under keys 0-63, a third are those with one value changed, a third are 17 random values (0-79: 75-79 stand
// for tiles the decoder refuses).
import { decode, encodeValues, START, STATS, bcd } from './password.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const N = +process.argv[2] || 300;
let seed = +process.argv[3] || 1;
const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; };
const state = () => { const s = { stamina: rnd(128), money: bcd(rnd(100000)) }; STATS.forEach(n => { s[n] = rnd(64); }); return s; };
const codes = [];
while (codes.length < N) {
  const kind = codes.length % 3;
  let v;
  if (kind === 2) v = Array.from({ length: 17 }, () => rnd(80));
  else { v = encodeValues(state(), rnd(64)); if (v.some(x => x > 74)) continue; if (kind === 1) v[rnd(17)] = rnd(80); }
  codes.push(v);
}
const out = join(process.env.SCRATCH, 'dnm_fuzz.lua');
mkdirSync(process.env.SCRATCH, { recursive: true });
const T = v => (v < 50 ? 0xC0 + v : v < 65 ? 0x75 + v - 50 : v < 70 ? 0x89 + v - 65 : v < 75 ? 0x39 + v - 70 : 0xB5 + v - 75);   // 75-79: the small vowels
// Mesen's test runner sometimes quits mid-run: 50 codes a run, one run at a time, and what is missing runs again
let log = '', todo = codes.map((c, n) => n);
for (let tries = 0; todo.length && tries < 40; tries++) {
  const part = todo.slice(0, 50);
  const lua = 'IDS={' + part.map(n => n + 1).join(',') + '}\nCODES={' + part.map(n => '{' + codes[n].map(T).join(',') + '}').join(',') + '}\n' + readFileSync(join(here, 'fuzz.lua'), 'utf8');
  writeFileSync(out, lua);
  const l = execFileSync('sh', [join(here, 'run.sh'), out, 'jp'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  log += l;
  const got = new Set([...l.matchAll(/^F (\d+) /gm)].map(m => +m[1] - 1));
  todo = todo.filter(n => !got.has(n));
}
let bad = 0, seen = 0, okN = 0;
// stats() order: 8 stats, Stamina, Max Power, techniques, cents, dollars, hundreds, 8 belongings, 2 flag bytes; a
// password sets the first nine and the money and leaves the rest as a new game has them
const want = s => [...STATS.map(n => s[n]), s.stamina, 63, 0, s.money[2], s.money[1], s.money[0], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].join(',');
const base = want(START);
for (const l of log.split('\n')) {
  const m = l.match(/^F (\d+) (\d+) (\S+)/);
  if (!m) continue;
  seen++;
  const n = +m[1], v = codes[n - 1].map(x => (x > 74 ? -(0x35 + x - 75) : x)), d = decode(v);
  const exp = d.ok ? want(d.state) : base;
  if (d.ok) okN++;
  if (+m[2] !== d.errors.length || m[3] !== exp) { bad++; if (bad < 12) console.log('MISMATCH', n, 'game', m[2], m[3], 'js', d.errors.length, exp, JSON.stringify(d.errors)); }
}
console.log(`${seen} of ${codes.length} codes run, ${okN} valid, ${bad} mismatches`);
if (bad || seen !== codes.length) process.exit(1);
