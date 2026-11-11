// node tools/league/build_codes.mjs : writes docs/league_codes.json (passwords made by password.mjs, the rest by hand)
import { encode, show } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const V = ['JP'];
const W = n => { const w = Array(12).fill(0); for (let i = 0; n > 0; i++) { w[i] = Math.min(3, n); n -= w[i]; } return w; };
const pw = (wins, points, key = 0) => show(encode({ wins: W(wins), points }, key));
const list = [
  { code: show('8D9C84F44C'), effect: 'Straight to the Technos Japan Cup: 36 wins and 255 points', versions: V, status: 'new', verified: 'mesen',
    note: 'every team beaten three times. Typed with the pad in Mesen', section: 'Passwords', img: 'cup.png' },
  { code: pw(36, 70), effect: 'Straight to the Technos Japan Cup with the fewest points that allow it: 36 wins, 70 points', versions: V, status: 'new', verified: 'mesen',
    note: '$B2C3: 70 points and 36 wins. Typed with the pad in Mesen', section: 'Passwords' },
  { code: pw(16, 70), effect: 'The offer to enter the Technos Japan Cup: 16 wins, 70 points', versions: V, status: 'new', verified: 'mesen',
    note: '$B2D4: 70 points and 16 wins bring up the question; with 15 wins or 69 points the league goes on. Typed with the pad in Mesen', section: 'Passwords', img: 'offer.png' },
  { code: show('BAC80BEAB5'), effect: 'A league half played: 18 wins, 69 points', versions: V, status: 'new', verified: 'mesen',
    note: 'typed with the pad in Mesen', section: 'Passwords', img: 'league.png' },
  { code: show(encode({}, 0)), effect: 'A new league, as a password', versions: V, status: 'new', verified: 'mesen',
    note: 'what the game shows before the first match; the other three spellings are 9EA D95 054E, 093 5CD A589 and 049 B03 DDC4', section: 'Passwords' },
  { code: 'Four passwords for every league', effect: 'The game picks one of four keys at random each time it shows the password, so the same record has four spellings', versions: V, status: 'new', verified: 'mesen',
    note: 'the key is the top two bits of the ninth digit ($B8F8)', section: 'Secrets' },
  { code: 'Losses and draws are forgotten', effect: 'The password keeps only the wins against each team and the points: a team you lost to or drew with comes back unplayed, and the losses count returns to 0', versions: V, status: 'new', verified: 'code',
    note: '$B8B2 counts the win marks only; $B968 sets the matches played to the number of wins', section: 'Secrets' },
  { code: '1234567890', effect: 'A wrong password is not refused: a new league starts', versions: V, status: 'new', verified: 'mesen',
    note: 'one ten-digit number in 64 passes the check. Typed 123 456 7890', section: 'Secrets' },
  { code: pw(36, 69), effect: 'Every team beaten three times but one point short: 36 wins, 69 points, and the league screen comes up instead of the cup', versions: V, status: 'new', verified: 'mesen',
    note: 'the game itself gives at least two points a win, so only a password gets here. Typed with the pad in Mesen; not played on from there', section: 'Secrets', img: 'short.png' },
  { code: pw(36, 120), effect: 'The cup draw depends on the points: under 90, 90 to 119, 120 and up', versions: V, status: 'new', verified: 'mesen',
    note: '$B50E picks one of three draws. Typed 36 wins with 70, 90 and 120 points', section: 'Secrets', img: 'draw120.png' },
];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'league_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
