// node tools/mdsoccer/build_codes.mjs : writes docs/mdsoccer_codes.json
import { ROWS, SCHOOLS, encode } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const typed = 'Typed with the pad in MAME';
const list = [];
list.push({ code: '0000', effect: `Match 1: ${SCHOOLS[0]}`, versions: V, status: 'new', verified: 'mame',
  note: `rows 0, 1 and 15 of the table at $0F58. ${typed}: the match screen came up. Any password the game does not know starts here too`, section: 'Passwords', img: '0000.png' });
for (let m = 2; m <= 12; m++) list.push({ code: ROWS[m], effect: `Match ${m}: ${SCHOOLS[m - 1]}`, versions: V, status: 'known', verified: 'mame',
  note: `row ${m} of the table at $0F58. ${typed}: the match screen came up`, section: 'Passwords', img: ROWS[m] + '.png' });
list.push(
  { code: '7777', effect: 'Match 13: straight to the line-up, with no match screen', versions: V, status: 'new', verified: 'mame',
    note: `row 13 of the table at $0F58: match 13 with state $10 where every other row has $0C, the state the game itself sets at $5810 after a won match. Who it is against was not seen. ${typed}: the team line-up came up, then kick-off`, section: 'Passwords', img: '7777.png' },
  { code: encode(1, 2), effect: 'Match 1, 2 players (any password plus 1)', versions: V, status: 'new', verified: 'mame',
    note: `when the password is not in the table, $0C8A takes 1 off it and looks again, and on a hit sets $F804 to 1, the 2-player tournament. So 0256 is match 2 for two players, 7778 match 13. ${typed}: PLAYER I and PLAYER II on the line-up`, section: 'Passwords', img: '0001.png' },
  { code: '4126', effect: 'Opens a sound test', versions: V, status: 'known', verified: 'mame',
    note: `$0C62 tests for it before the table. ${typed}: SOUND TEST came up in the password box`, section: 'Secrets', img: '4126.png' },
  { code: '3193', effect: 'A scene in the locker room (Misako: "the promised kiss!"), then the title screen', versions: V, status: 'new', verified: 'mame',
    note: `row 14 of the table at $0F58: match 1 with a different step ($F806 = $1C, the others $20 and up). ${typed}`, section: 'Secrets', img: '3193.png' },
);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'mdsoccer_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
