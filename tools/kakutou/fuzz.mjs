// node tools/kakutou/fuzz.mjs gen N > cases.lua : N passwords as tile lists (half random kana, half valid fighters)
// node tools/kakutou/fuzz.mjs check out.txt     : compare the game's "CASE ..." lines (fuzz.lua) with password.mjs
import { encode, decode, tiles, text, nameOk } from './password.mjs';
import { readFileSync } from 'node:fs';
const [, , cmd, arg] = process.argv;
let s = 777; const rnd = n => (s = (s * 1103515245 + 12345) >>> 0, (s >>> 8) % n);
const hx = a => a.map(x => x.toString(16).padStart(2, '0')).join(' ');
if (cmd === 'gen') {
  const ok = Array.from({ length: 256 }, (_, t) => t).filter(nameOk), out = [];
  for (let i = 0; i < +arg; i++) {
    const t = i & 1 ? tiles(encode({ blood: rnd(4), name: Array.from({ length: 5 }, () => ok[rnd(ok.length)]), level: 1 + rnd(32), month: rnd(16), day: rnd(32), style: rnd(4) }, rnd(14), rnd(4)))
      : Array.from({ length: 12 }, () => 0x31 + rnd(0x4D));
    out.push(`{${t.join(',')}}`);
  }
  console.log('CASES = {' + out.join(',') + '}');
} else {
  let n = 0, ok = 0, bad = 0;
  for (const l of readFileSync(arg, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^CASE ((?:[0-9a-f]{2} ?){12}) ERR ([0-9a-f]{2}) REC ((?:[0-9a-f]{2} ?){12})/);
    if (!m) continue;
    n++;
    const t = m[1].trim().split(' ').map(x => parseInt(x, 16)), d = decode(text(t)), gameOk = !(parseInt(m[2], 16) & 0xC0);
    let why = d.ok !== gameOk ? 'accept' : '';
    if (d.ok && gameOk) {
      ok++;
      const f = d.fields, riki = f.name.join() === '122,61,0,0,0';   // りき: the blood type becomes 4
      const want = hx([riki ? 4 : f.blood, ...f.name, f.level - 1, f.month, f.day, f.style]);
      if (want !== m[3].trim().slice(0, 29)) why = 'fields ' + want;
    }
    if (why) { bad++; console.log('MISMATCH', l, '|', why, JSON.stringify(d)); }
  }
  console.log(n, 'passwords,', ok, 'valid,', bad, 'mismatches');
  process.exit(bad || !n ? 1 : 0);
}
