// node tools/kakutou/build_codes.mjs      : writes docs/kakutou_codes.json (passwords made by password.mjs)
// node tools/kakutou/build_codes.mjs lua  : the typed cases as a CASES table for test_codes.lua
import { encode, tiles, nameTiles, castFields } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const F = (name, o = {}) => ({ blood: 0, name: nameTiles(name), level: 1, month: 1, day: 1, style: 0, ...o });
const P = { max: encode(F('まっくす', { level: 32, style: 3, month: 4, day: 2 })), kunio32: encode(F('くにお', { level: 32 })), riki: encode(F('りき', { level: 32 })),
  m15d31: encode(F('てすと', { month: 15, day: 31 })), m0d0: encode(F('てすと', { month: 0, day: 0 })), new: encode(F('てすと')), bad: 'あああああああああああい' };
if (process.argv[2] === 'lua') { console.log('CASES = {' + Object.entries(P).map(([n, p]) => `{'${n}',{${tiles(p).join(',')}}}`).join(',') + '}'); process.exit(0); }
const typed = 'Typed with the pad in Mesen';
const list = [
  { code: P.max, effect: 'A level 32 fighter: HP 255 and every stat at 96-99 (まっくす, throws style)', versions: V, status: 'new', verified: 'mesen',
    note: 'the level is five bits, 1-32. ' + typed, section: 'Passwords', img: 'max.png' },
  { code: P.kunio32, effect: 'Kunio at level 32', versions: V, status: 'new', verified: 'mesen',
    note: 'a fighter named くにお is Kunio himself, portrait and stats. ' + typed, section: 'Passwords', img: 'kunio32.png' },
  { code: P.riki, effect: 'Riki at level 32, with the blood type shown as ?', versions: V, status: 'new', verified: 'mesen',
    note: 'the name りき sets blood type 4, which the two bits in the password cannot hold ($8DFF). ' + typed, section: 'Passwords', img: 'riki.png' },
  { code: encode(castFields(16)), effect: 'Play as the boss Toraichi: HP 255 and stats of 82-101 at level 1', versions: V, status: 'new', verified: 'mesen',
    note: 'a fighter named とらいち is the boss himself. His own status screen leaves the password blank; this one was put into the game and loaded', section: 'Secrets', img: 'toraichi.png' },
  { code: encode(castFields(17)), effect: 'Play as the boss Toraji: HP 254 and stats of 75-101 at level 1', versions: V, status: 'new', verified: 'mesen',
    note: 'the same for とらじ. Put into the game and loaded', section: 'Secrets', img: 'toraji.png' },
  { code: encode(castFields(4, 32)), effect: 'A level 32 Riki as your partner', versions: V, status: 'new', verified: 'mesen',
    note: 'in a one-player game the partner password must be one of the sixteen regular fighters with their own birthday, blood type and style ($B369); the level is free. Anyone else gets "this password cannot be used as a partner"', section: 'Secrets', img: 'partner.png' },
  { code: '56 passwords for every fighter', effect: 'The game shows one of 8 keys at random; the decoder takes 14, and two bits of the tenth kana are never read', versions: V, status: 'new', verified: 'mesen',
    note: 'key $8C55 (random AND $0D), accepted $31-$3E at $8D40. 150 valid passwords with every key and spare bits put into the game: all loaded', section: 'Secrets' },
  { code: 'Any style for any fighter', effect: 'Edit works the style out from the fighter\'s own stats; a password can carry any of the four, and the status screen shows the bonus moved to punches, kicks or throws', versions: V, status: 'new', verified: 'mesen',
    note: 'worked out at $8F01, read from the password at $8DDB. Four passwords for the same fighter, one per style', section: 'Secrets' },
  { code: P.m15d31, effect: 'A birthday the game never checks: the 31st of month 15, with a broken star sign and portrait', versions: V, status: 'new', verified: 'mesen',
    note: 'month is four bits and day five, taken as they come. ' + typed, section: 'Secrets', img: 'm15d31.png' },
  { code: P.m0d0, effect: 'Born on day 0 of month 0', versions: V, status: 'new', verified: 'mesen', note: typed, section: 'Secrets' },
  { code: P.bad, effect: 'A wrong password gets no message: the screen goes back to asking for a name', versions: V, status: 'new', verified: 'mesen',
    note: 'the check kana is wrong here. ' + typed, section: 'Secrets' },
];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'kakutou_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
