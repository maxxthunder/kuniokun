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
  { code: 'Select at power-on, then A', effect: 'Shorter matches: hold Select as the game starts and press A once for each minute a half should last', versions: ['US'], status: 'known', verified: 'mesen',
    note: 'held Select from power-on and pressed A twice on the US cart: the first match started at 1:58, not 3:57. Select alone left it at 3:57', section: 'Secrets', img: 'time2.png' },
);
const A = ['US', 'EU', 'JP'];
list.push(
  { code: 'EENYVYAA', effect: 'Debug mode: during a match, hold Select and press A to win it on the spot 1-0, or Select + B to jump to half time', versions: A, status: 'new', verified: 'mesen',
    note: 'sets bit 7 of the debug byte at $FFF6, which is 0 in every cart. The byte was set in the ROM in Mesen and the buttons pressed on controller 1, on the US and Japanese carts; the code itself was not typed into a Game Genie', section: 'Game Genie', img: 'debug_win.png' },
  { code: 'Debug match select', effect: 'With the same bit set, A on controller 2 at the match screen of a one-player tournament steps through the matches up to the final', versions: A, status: 'new', verified: 'mesen',
    note: 'the check at $E899 reads controller 2. A pressed on a second pad in Mesen: one match a press, from the 1st match to the final', section: 'Secrets', img: 'debug_final.png' },
  { code: 'ZENYVYAA', effect: 'Debug: the whole game in grey', versions: A, status: 'new', verified: 'mesen',
    note: 'bit 1 of $FFF6. Set in the ROM in Mesen on the US cart; the code was not typed into a Game Genie', section: 'Game Genie', img: 'debug_grey.png' },
  { code: 'PENYVYAA', effect: 'Debug: VS Match Mode for two players only, and a shorter match clock', versions: A, status: 'new', verified: 'mesen',
    note: 'bit 0 of $FFF6. Set in the ROM in Mesen on the US cart; the code was not typed into a Game Genie', section: 'Game Genie', img: 'debug_bit0.png' },
);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'nwc_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
