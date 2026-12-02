// node tools/pcecd/build_codes.mjs : writes docs/pcecd_codes.json
import { ROWS, SCHOOLS } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const list = ROWS.map((code, i) => ({ code, effect: `Match ${i + 1}${i === 16 ? ', the last' : ''}: ${SCHOOLS[i]}`, versions: V, status: i === 0 ? 'new' : 'known', verified: 'mesen',
  note: `row ${i} of the table at $6623. Typed with the pad in Mesen: the match screen came up` + (i === 0 ? '. Any password not in the table starts here too' : ''),
  section: 'Passwords', img: code + '.png' }));
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'pcecd_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
