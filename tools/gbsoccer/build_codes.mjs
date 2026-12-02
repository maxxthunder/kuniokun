// node tools/gbsoccer/build_codes.mjs : writes docs/gbsoccer_codes.json (every match's password from password.mjs)
import { encode } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const A = ['US', 'EU', 'JP'];
const name = m => (m === 12 ? 'the final' : m === 11 ? 'the semifinal' : 'match ' + m);
const typed = { 2: 'one.png', 12: null };
const list = [];
for (let m = 2; m <= 12; m++) list.push({ code: encode(m, 0), effect: `Start at ${name(m)} as U.S.A.`, versions: A, status: 'known', verified: m === 2 ? 'mesen' : 'code',
  note: 'the last two digits are the team. Row ' + (m - 1) + ' of the table at $02C7, the same in both carts' + (m === 2 ? '. Typed with the pad in Mesen on both carts' : ''), section: 'Passwords', ...(m === 2 ? { img: 'match2.png' } : {}) });
list.push(
  { code: encode(12, 12), effect: 'The final as Italy', versions: ['US', 'EU'], status: 'known', verified: 'mesen',
    note: 'typed with the pad in Mesen. On the Japanese cart the same password is the final too', section: 'Passwords', img: 'final.png' },
  { code: 'Team codes', effect: 'The last two digits pick the team: 31 U.S.A., 41 Holland, 59 Japan, 26 France, 54 Cameroon, 17 U.S.S.R., 72 Mexico, 45 England, 38 Spain, 51 Brazil, 13 Germany, 62 Argentina, 33 Italy', versions: A, status: 'known', verified: 'mesen',
    note: 'the table at $02E8. The first four, 31 41 59 26, are the first eight digits of pi; the rest do not follow it. Teams 0, 1, 2, 9, 11 and 12 typed in Mesen', section: 'Secrets' },
  { code: '22400', effect: 'A wrong password is not refused: the tournament starts at the first match', versions: A, status: 'new', verified: 'mesen',
    note: 'both halves must be in their tables. Typed 22400, 00031 and 22499: Choose Your Team came up each time', section: 'Secrets' },
);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'gbsoccer_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
