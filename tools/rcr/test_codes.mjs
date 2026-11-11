// node tools/rcr/test_codes.mjs [us|eu] [name ...] : type the passwords below with the pad in Mesen (test_codes.lua; MESEN and
// SCRATCH set), read the stats back and compare with password.mjs. Screenshots land in $SCRATCH/rcr/rcr_codes_<ver>/.
import { decode, encode, START, STATS, SHIN } from './password.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const all = v => Object.fromEntries(STATS.map(n => [n, v]));
const BOOKS = [0xB0, 0xB1, 0xB2, 0xB3, 0xB4, 0xB5];
export const CODES = {
  new: encode(),
  max: encode({ ...all(63), stamina: 127, maxPower: 127, skills: 63, money: 999.99, items: [...BOOKS, 0, 0], flags: 0 }),
  max_end: encode({ ...all(63), stamina: 127, maxPower: 127, skills: 63, money: 999.99, items: [...BOOKS, 0, 0], flags: 0xDFFF }),
  key32: encode({ ...all(40), stamina: 100, maxPower: 120, skills: 5, money: 123.45, items: [1, 60, 0x3E, 0, 0, 0, 0, 0] }, 32),
  key40: encode({}, 40),
  key63: "Y'U'D'q'k'w'p'W'p'f'V'J'H'U'a'N'T'e'e'F'd'p'r'v'O's'y'j'Z'e'r'y'B'",   // every letter accented: key 63 (B')
  items: encode({ items: [0x50, 0x7C, 0x7D, 0x7F, 0x81, 0xD0, 0xFF, 0x3C] }),
  money_hex: encode({ money: [9, 0x8F, 0x7A] }),
  zero: encode({ ...all(0), stamina: 0, maxPower: 0, money: 0 }),
  shin: SHIN,
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ver = process.argv[2] || 'us';
  const out = join(process.env.SCRATCH, 'rcr_codes.lua');
  // Mesen's test runner sometimes quits mid-run: what is missing is typed again in the next run (one run at a time)
  let log = '', todo = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(CODES);
  const names = [...todo];
  for (let tries = 0; todo.length && tries < 6; tries++) {
    writeFileSync(out, 'CODES={' + todo.map(n => `{"${n}","${CODES[n]}"}`).join(',') + '}\n' + readFileSync(join(here, 'test_codes.lua'), 'utf8'));
    const l = execFileSync('sh', [join(here, 'run.sh'), out, ver], { encoding: 'utf8', maxBuffer: 1 << 26 });
    log += l;
    if (l.includes('MAXF')) console.log('stuck on', todo[[...l.matchAll(/^CODE /gm)].length]);
    const got = new Set([...l.matchAll(/^CODE (\S+)/gm)].map(m => m[1]));
    todo = todo.filter(n => !got.has(n));
  }
  const want = s => [...STATS.map(n => s[n]), s.stamina, s.maxPower, s.skills, s.money[2], s.money[1], s.money[0], ...s.items, s.flags & 255, s.flags >> 8].join(',');
  let bad = 0, seen = 0;
  for (const m of log.matchAll(/^CODE (\S+) (\S+)/gm)) {
    seen++;
    const d = decode(CODES[m[1]]);
    const exp = want(d.ok && !d.ignored ? d.state : START);
    console.log(m[1].padEnd(10), CODES[m[1]], m[2] === exp ? 'ok' : 'MISMATCH game ' + m[2] + ' js ' + exp);
    if (m[2] !== exp) bad++;
  }
  console.log(`${seen} of ${names.length} typed, ${bad} mismatches`);
  if (bad || seen !== names.length) process.exit(1);
}
