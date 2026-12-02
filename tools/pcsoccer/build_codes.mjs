// node tools/pcsoccer/build_codes.mjs : writes docs/pcsoccer_codes.json
import { ROWS, SCHOOLS } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const list = ROWS.map((code, i) => ({ code, effect: `Match ${i + 1}${i === 12 ? ', the last' : ''}: ${SCHOOLS[i]}`, versions: V, status: i === 0 ? 'new' : 'known', verified: 'mesen',
  note: `row ${i} of the table at $4614 (bank 2). Typed with the pad in Mesen: the match screen came up` + (i === 0 ? '. Any password not in the table starts here too' : ''),
  section: 'Passwords', img: code + '.png' }));
list.push(
  { code: '1128', effect: "The Famicom game's passwords do not work here: 1128 (the Famicom final) starts match 1", versions: V, status: 'new', verified: 'mesen',
    note: "the Famicom table is in the card too (bank 7, with its own check at $ABC4, which reads other digits), but a 1-player tournament never used it: the password screen's check is the one in bank 2", section: 'Secrets' },
  { code: 'Run + II, then Select', effect: 'Opens a sound test (SOUND PLAYER): in a match, hold Run and II and press Select', versions: V, status: 'known', verified: 'mesen',
    note: 'pressed in the first match in Mesen: the SOUND PLAYER screen came up', section: 'Secrets', img: 'sound.png' },
);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'pcsoccer_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
