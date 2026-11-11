// node tools/banka/build_codes.mjs : writes docs/banka_codes.json
import { encode } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const shown = 'Shown by the game on its pause screen, after a password for the same scene was typed with the pad in Mesen';
const list = [
  { code: '3604', effect: 'Scene 3: the cell, where the story starts', versions: V, status: 'new', verified: 'mesen', note: shown, section: 'Passwords', img: '3604.png' },
  { code: '0326', effect: 'Scene 20', versions: V, status: 'new', verified: 'mesen', note: shown, section: 'Passwords', img: '0326.png' },
  { code: '2546', effect: 'Scene 42', versions: V, status: 'new', verified: 'mesen', note: shown, section: 'Passwords', img: '2546.png' },
  { code: '1669', effect: 'Scene 61, on EASY', versions: V, status: 'new', verified: 'mesen', note: shown + '. The last digit is odd: EASY', section: 'Passwords', img: '1669.png' },
  { code: encode(62), effect: 'Scene 62, the last one the game takes', versions: V, status: 'new', verified: 'mesen',
    note: 'loaded in Mesen with the digits written to the password box', section: 'Passwords' },
  { code: 'Second digit', effect: 'The second digit means nothing: the game picks it at random, and any of the ten is accepted', versions: V, status: 'new', verified: 'mesen',
    note: 'so every scene has 100 passwords, 50 for NORMAL and 50 for EASY. The one exception is scene 0, where it must be 5, 6, 7 or 9', section: 'Secrets' },
  { code: 'Last digit', effect: 'An odd last digit is EASY, an even one NORMAL', versions: V, status: 'new', verified: 'mesen',
    note: 'the game picks a random even digit and adds the EASY bit ($80C6EA); the check keeps only that bit ($818ED9)', section: 'Secrets' },
  { code: '0500', effect: 'Scene 0, the motorbike ride before the title: a password the game never shows', versions: V, status: 'new', verified: 'mesen',
    note: 'for scenes 0 and 1 the game would show 0?0?, and a new game starts at scene 2. Here the second digit sets a value at $0144: 5, 6, 7 and 9 give 0, 1, 2 and 4, and 8 is refused. What that value does was not worked out', section: 'Secrets' },
  { code: '9040', effect: 'Scenes 49, 50 and 51 are refused, and so is anything from 63 up', versions: V, status: 'new', verified: 'mesen',
    note: 'the check looks the scene up in a table at $809677 and refuses the three marked $0E. A refused password buzzes and the digits go back to blank', section: 'Secrets' },
];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'banka_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
