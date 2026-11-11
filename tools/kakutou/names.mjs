// node tools/kakutou/names.mjs [name ...] : what a name gives a fighter at level 1, before the style bonus, and the
// best and worst kana for each of the five letters. Reads the five letter tables out of the ROM in roms/.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kana, nameOk, nameTiles } from './password.mjs';
const rom = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'roms', 'Nekketsu Kakutou Densetsu (Japan).nes'));
const tab = a => [...rom.subarray(16 + 8 * 0x2000 + a - 0x8000, 16 + 8 * 0x2000 + a - 0x8000 + 81)];
// letter -> [what, table]; a letter's index is tile - $31, blank $4F, ー $50 ($8EC0)
export const T = [['speed base', tab(0x9196)], ['HP', tab(0x8FF7)], ['kicks', tab(0x909D)], ['punches', tab(0x904A)], ['throws', tab(0x90F0)]];
export const DEF = tab(0x9143);  // letter 3 also sets defense
const idx = t => t === 0 ? 0x4F : t < 0x30 ? 0x50 : t - 0x31;
const ch = i => i === 0x4F ? '(blank)' : i === 0x50 ? 'ー' : kana(i + 0x31);
export function stats(name) {
  const t = nameTiles(name).map(idx);
  return { speedBase: T[0][1][t[0]], hp: T[1][1][t[1]], kicks: T[2][1][t[2]], defense: DEF[t[2]], punches: T[3][1][t[3]], throws: T[4][1][t[4]] };
}
const ok = i => i === 0x4F || i === 0x50 || nameOk(i + 0x31);
if (process.argv[1] && process.argv[1].endsWith('names.mjs')) {
  for (const n of process.argv.slice(2)) console.log(n, JSON.stringify(stats(n)));
  const rows = [...T.map(([w, t], k) => [k + 1, w, t]), [3, 'defense', DEF]];
  for (const [k, w, t] of rows) {
    const all = t.map((v, i) => [v, i]).filter(([, i]) => ok(i) && !(k === 1 && i === 0x4F));
    const hi = Math.max(...all.map(x => x[0])), lo = Math.min(...all.map(x => x[0]));
    console.log(`letter ${k} ${w}: ${lo}-${hi}; best ${all.filter(x => x[0] === hi).map(x => ch(x[1])).join(' ')}; worst ${all.filter(x => x[0] === lo).map(x => ch(x[1])).join(' ')}`);
  }
}
