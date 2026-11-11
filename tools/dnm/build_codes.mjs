// node tools/dnm/build_codes.mjs : writes docs/dnm_codes.json (passwords from password.mjs, the rest by hand)
import { encode, lines, validate, STATS } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const all = v => Object.fromEntries(STATS.map(n => [n, v]));
const V = ['JP'];
const TYPED = 'typed with the pad in Mesen; stats and money read back from RAM';
const FUZZ = 'made by tools/dnm/password.mjs, which agrees with the game\'s decoder on 300 random passwords run in Mesen';
const pw = (state, key, effect, status, verified, note, img) => {
  const code = encode(state, key);
  if (!validate(code)) throw new Error(effect);
  return { code: lines(code), effect, versions: V, status, verified, note, section: 'Passwords', ...(img ? { img } : {}) };
};
const list = [
  pw({ ...all(63), stamina: 127, money: 99999 }, 0, 'All eight stats 63, Stamina 127, 99,999 yen', 'new', 'mesen', TYPED + '. A password holds no belongings, techniques, bosses or Max Power', 'max.png'),
  pw({}, 0, 'A new game: every stat 15, Stamina 63, 200 yen', 'known', 'mesen', 'the password the game shows at the start when its key is 0. ' + TYPED),
  pw({ ...all(40), stamina: 100, money: 12345 }, 63, 'Stats 40, Stamina 100, 12,345 yen, under key 63', 'new', 'mesen', 'each state has 64 passwords, one per key. ' + TYPED),
  pw({ money: 99999 }, 0, 'A new game with 99,999 yen', 'new', 'code', FUZZ),
  { code: 'だだだだだ\nだだだだだだだ', effect: 'Copy trick: every stat 63 and Stamina 127', versions: V, status: 'known', verified: 'mesen',
    note: 'twelve だ with the last five positions blank, then COPY, END, COPY, END. The kana are loaded undecoded: stat = tile AND $3F. The money bytes become $7F each, which is not a real amount. ' + TYPED, section: 'Secrets', img: 'copy_da.png' },
  { code: 'COPY drops the ゜ mark', effect: 'A password with ぱ ぴ ぷ ぺ ぽ in it changes when it is traded to the other player', versions: V, status: 'new', verified: 'mesen',
    note: 'COPY redraws both passwords and keeps ゛ but not ゜: ぱ arrives as は. Name table read in Mesen before and after', section: 'Secrets' },
  { code: 'ぁ ぃ ぅ ぇ ぉ', effect: 'The five small vowels are on the keyboard but no password can use them', versions: V, status: 'new', verified: 'mesen',
    note: 'their tiles ($B5-$B9) are outside every range the decoder takes ($BE11). ' + TYPED, section: 'Secrets' },
];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'dnm_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
