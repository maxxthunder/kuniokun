// node tools/hockey/build_codes.mjs : writes docs/hockey_codes.json (the twelve rows from password.mjs, the rest by hand)
import { ROWS, TEAMS } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const list = [];
for (let g = 1; g <= 10; g++) list.push({ code: ROWS[g - 1], effect: `Start at game ${g}, against ${TEAMS[g - 1]}`, versions: V,
  status: g === 1 ? 'new' : 'known', verified: 'mesen',
  note: `row ${g} of the table at $EB18` + (g === 1 ? '. Any number that is not in the table does the same' : '') + '. Typed with the pad in Mesen',
  section: 'Passwords', ...(g === 10 ? { img: '9250.png' } : {}) });
list.push(
  { code: ROWS[10], effect: 'Sound test: music and sound effects by number', versions: V, status: 'known', verified: 'mesen',
    note: 'row 11: $EAF4 sets the mode ($04BD) to 4. Typed with the pad in Mesen', section: 'Secrets', img: '7031.png' },
  { code: ROWS[11], effect: 'Hard scenario: starts at game 2 with your team fixed, no new choices later on and no passwords shown', versions: V, status: 'known', verified: 'mesen',
    note: 'row 12: $EB7B sets a flag at $06C0, read at $8B92, $8BCC, $8F7E and $9033 in bank 8. The start typed with the pad in Mesen; the later effects read from the code', section: 'Secrets', img: '4728.png' },
  { code: '0000', effect: 'A wrong password is not refused: the scenario starts at game 1', versions: V, status: 'new', verified: 'mesen',
    note: '$EAEB: no row matched, row 0 is used. Typed 0000 and 1324', section: 'Secrets' },
);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'hockey_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
