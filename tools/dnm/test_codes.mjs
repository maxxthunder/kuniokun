// node tools/dnm/test_codes.mjs [name ...] : type the passwords below with the pad in Mesen (test_codes.lua; MESEN
// and SCRATCH set), read the stats back and compare with password.mjs. Screenshots land in $SCRATCH/dnm/dnm_codes_jp/.
import { decode, encode, copyTrick, START, STATS } from './password.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const all = v => Object.fromEntries(STATS.map(n => [n, v]));
// [password, mode]: "pw" = entered normally, "copy" = the copy trick (12 kana, the rest blank)
export const CODES = {
  new: [encode(), 'pw'],
  max: [encode({ ...all(63), stamina: 127, money: 99999 }), 'pw'],
  key63: [encode({ ...all(40), stamina: 100, money: 12345 }, 63), 'pw'],
  wrong: ['いたたたたたたたであうあずああああ', 'pw'],
  small: ['ぁたたたたたたたであうあずああああ', 'pw'],
  copy_da: ['だだだだだだだだだだだだ_____', 'copy'],
  copy_mix: ['あぱだんかどばぽだぱばど_____', 'copy'],
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let log = '', todo = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CODES);
  const names = [...todo];
  const out = join(process.env.SCRATCH, 'dnm_codes.lua');
  for (let tries = 0; todo.length && tries < 6; tries++) {
    writeFileSync(out, 'CODES={' + todo.map(n => `{"${n}","${CODES[n][0]}","${CODES[n][1]}"}`).join(',') + '}\n' + readFileSync(join(here, 'test_codes.lua'), 'utf8'));
    const l = execFileSync('sh', [join(here, 'run.sh'), out, 'jp'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    log += l;
    const got = new Set([...l.matchAll(/^CODE (\S+)/gm)].map(m => m[1]));
    todo = todo.filter(n => !got.has(n));
  }
  // stats(): 8 stats, Stamina, Max Power, techniques, cents, dollars, hundreds, 8 belongings, 2 flag bytes
  const want = s => [...STATS.map(n => s[n]), s.stamina, 63, 0, s.money[2], s.money[1], s.money[0], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].join(',');
  let bad = 0, seen = 0;
  for (const m of log.matchAll(/^CODE (\S+) (\S+)/gm)) {
    seen++;
    const [code, mode] = CODES[m[1]];
    const d = mode === 'copy' ? { ok: true, state: copyTrick(code) } : decode(code);
    const exp = d.ok ? want(d.state) : 'WRONG';
    console.log(m[1].padEnd(9), code, m[2] === exp ? 'ok' : 'MISMATCH game ' + m[2] + ' js ' + exp);
    if (m[2] !== exp) bad++;
  }
  console.log(`${seen} of ${names.length} typed, ${bad} mismatches`);
  if (bad || seen !== names.length) process.exit(1);
}
