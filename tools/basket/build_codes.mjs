// node tools/basket/build_codes.mjs : writes docs/basket_codes.json (passwords made by password.mjs)
import { encode } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const typed = 'Typed with the pad in Mesen';
const list = [
  { code: encode({ first: 127, second: 126, value: 3 }), effect: 'One game from the end: every opponent beaten away and at home except New York at home', versions: V, status: 'new', verified: 'mesen',
    note: typed + '; not played on from there', section: 'Passwords', img: 'last.png' },
  { code: encode({ first: 127, second: 126, value: 3, players: 2 }), effect: 'The same with two players', versions: V, status: 'new', verified: 'mesen',
    note: 'the lowest bit of the first byte is the second player. ' + typed, section: 'Passwords' },
  { code: encode({ first: 1, second: 1, value: 3 }), effect: 'New York beaten away and at home', versions: V, status: 'new', verified: 'mesen',
    note: typed, section: 'Passwords', img: 'one.png' },
  { code: encode({ first: 0, second: 0, value: 3 }), effect: 'A new story, as a password', versions: V, status: 'new', verified: 'mesen',
    note: 'the last digit is the prize list, which the game picks at random from 0-3: 000000, 000011, 000022 and 000033 are all a new story', section: 'Passwords', img: 'new.png' },
  { code: 'Away, then home', effect: 'A password is refused unless the away wins are as many as the home wins or one more, and when all fourteen are won', versions: V, status: 'new', verified: 'mesen',
    note: '$BFC5 counts the flags in both sets; $BF9E refuses both sets full. 300 passwords put into the game, 159 accepted: the same ones the rule gives', section: 'Secrets' },
  { code: 'Prize lists 4 to 15', effect: 'The game only ever picks prize list 0-3, but the password has room for 0-15 and the check does not mind', versions: V, status: 'new', verified: 'mesen',
    note: 'the list is looked up in a table of four at $FF99, so 4-15 read whatever follows it. Typed with every game won but one: list 4 gave thirteen ピカピカのシャツ, list 15 gave items numbered $69, $6A and $A0, past the 32 that exist, with garbage for names', section: 'Secrets', img: 'list15.png' },
  { code: '123456', effect: 'A wrong password is refused with a buzz and stays on the screen', versions: V, status: 'new', verified: 'mesen', note: typed, section: 'Secrets' },
];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'basket_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
