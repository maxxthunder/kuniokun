// node tools/rcr/fuzz.mjs [n] [seed] : n random passwords (default 300) through the game's decoder in Mesen
// (fuzz.lua; MESEN and SCRATCH set) and compare with password.mjs. A third are valid states under keys 0-63, a third
// are those with one value changed, a third are 33 random values.
import { decode, encodeValues, START, STATS, SHIN } from './password.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const N = +process.argv[2] || 300;
let seed = +process.argv[3] || 1;
const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % n; };
const state = () => {
  const s = { ...START, stamina: rnd(128), maxPower: rnd(128), skills: rnd(64), flags: rnd(65536),
    money: [rnd(10), rnd(10) << 4 | rnd(16), rnd(10) << 4 | rnd(16)], items: Array.from({ length: 8 }, () => rnd(256)) };
  if (s.money[1] >= 0x9A) s.money[1] &= 0x77;
  if (s.money[2] >= 0x9A) s.money[2] &= 0x77;
  STATS.forEach(n => { s[n] = rnd(64); });
  return s;
};
const codes = [[...SHIN].map(() => -1)];   // slot 1: the debug password (tiles written by the Lua side)
const shin = [0xCC, 0xD2, 0xE1, 0xE2, 0xE7, 0, 0, 0, 0, 0, 0, 0xD3, 0xDE, 0xDC, 0xE1, 0xE7, 0xE8, 0xEC, 0, 0, 0, 0, 0xC9, 0xDA, 0xE9, 0xDA, 0xE7, 0, 0, 0, 0, 0, 0];
while (codes.length < N) {
  const kind = codes.length % 3;
  let v;
  if (kind === 2) v = Array.from({ length: 33 }, () => rnd(114));
  else {
    for (;;) { try { v = encodeValues(state(), rnd(4) ? rnd(32) : rnd(64)); break; } catch { /* key cannot carry it */ } }
    if (kind === 1) v[rnd(33)] = rnd(114);
  }
  codes.push(v);
}
const out = join(process.env.SCRATCH, 'rcr_fuzz.lua');
mkdirSync(process.env.SCRATCH, { recursive: true });
const T = v => (v < 62 ? 0xC0 + v : 0x70 + v - 62);
// Mesen's test runner sometimes quits mid-run: 50 codes a run, one run at a time, and what is missing runs again
let log = '', todo = codes.map((c, n) => n);
for (let tries = 0; todo.length && tries < 40; tries++) {
  const part = todo.slice(0, 50);
  const lua = 'IDS={' + part.map(n => n + 1).join(',') + '}\nCODES={' + part.map(n => '{' + (n ? codes[n].map(T) : shin).join(',') + '}').join(',') + '}\n' + readFileSync(join(here, 'fuzz.lua'), 'utf8');
  writeFileSync(out, lua);
  const l = execFileSync('sh', [join(here, 'run.sh'), out, process.argv[4] || 'us'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  log += l;
  const got = new Set([...l.matchAll(/^F (\d+) /gm)].map(m => +m[1] - 1));
  todo = todo.filter(n => !got.has(n));
}
let bad = 0, seen = 0, okN = 0;
const want = s => [...STATS.map(n => s[n]), s.stamina, s.maxPower, s.skills, s.money[2], s.money[1], s.money[0], ...s.items, s.flags & 255, s.flags >> 8].join(',');
const base = want(START);
for (const l of log.split('\n')) {
  const m = l.match(/^F (\d+) (\d) (\S+)/);
  if (!m) continue;
  seen++;
  const n = +m[1], d = n === 1 ? decode(SHIN) : decode(codes[n - 1]);
  const exp = d.ok ? want(d.state) : base;
  if (d.ok) okN++;
  if (+m[2] !== (d.ok ? 1 : 0) || m[3] !== exp) { bad++; if (bad < 12) console.log('MISMATCH', n, 'game', m[2], m[3], 'js', d.ok ? 1 : 0, exp, JSON.stringify(d.errors)); }
}
console.log(`${seen} of ${codes.length} codes run, ${okN} valid, ${bad} mismatches`);
if (bad || seen !== codes.length) process.exit(1);
