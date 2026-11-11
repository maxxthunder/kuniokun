// node tools/nwc/build_codes.mjs : writes docs/nwc_codes.json (every match's password from password.mjs, the rest by hand)
import { encode, encodeJP } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const W = ['US', 'EU'];
const name = m => (m === 12 ? 'the final' : 'match ' + m);
const list = [];
for (let m = 1; m <= 12; m++) list.push({ code: encode(m, 0), effect: `Start at ${name(m)} as U.S.A.`, versions: W, status: m === 1 ? 'new' : 'known', verified: 'code',
  note: 'the last two digits are the team, 00-12. Row ' + m + ' of the table at $B082, read from all five carts', section: 'Passwords' });
for (let m = 1; m <= 12; m++) list.push({ code: encodeJP(m), effect: `Start at ${name(m)}`, versions: ['JP'], status: 'new', verified: 'code',
  note: 'row ' + m + ' of the table at $A872', section: 'Passwords' });
list.push(
  { code: '62691', effect: 'The same as 62611 (match 9, Argentina): a fourth digit of 2-9 counts as 1', versions: W, status: 'new', verified: 'mesen',
    note: '$B068 only asks whether the fourth digit is zero. Typed with the pad in Mesen on all five carts', section: 'Secrets' },
  { code: '12813', effect: 'The final as U.S.A.: a team number of 13-19 becomes 00', versions: W, status: 'new', verified: 'mesen',
    note: '$B071. Typed with the pad in Mesen on all five carts', section: 'Secrets' },
  { code: 'Choose your team after a password', effect: 'The team digits only place the cursor: pick any team and play the same match with it', versions: W, status: 'new', verified: 'mesen',
    note: 'typed 62611, moved the cursor down and started the 9th match as Italy', section: 'Secrets', img: 'match9_argentina.png' },
);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'nwc_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
