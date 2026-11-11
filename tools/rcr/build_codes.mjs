// node tools/rcr/build_codes.mjs : writes docs/rcr_codes.json (the code list: passwords from password.mjs, the rest by hand)
import { encode, lines, validate, SHIN, STATS } from './password.mjs';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const all = v => Object.fromEntries(STATS.map(n => [n, v]));
const MAX = { ...all(63), stamina: 127, maxPower: 127, skills: 63, money: 999.99, items: [0xB0, 0xB1, 0xB2, 0xB3, 0xB4, 0xB5, 0, 0] };
const V = ['US', 'EU'];
const TYPED = 'typed with the pad in Mesen on River City Ransom (USA) and Street Gangs (Europe); stats, money, belongings and flags read back from RAM';
const FUZZ = 'made by tools/rcr/password.mjs, which agrees with the game\'s decoder on 600 random passwords run in Mesen';
const pw = (state, key, effect, status, verified, note, img) => {
  const code = encode(state, key);
  if (!validate(code)) throw new Error(effect);
  return { code: lines(code), effect, versions: V, status, verified, note, section: 'Passwords', ...(img ? { img } : {}) };
};
const list = [
  pw(MAX, 0, 'All eight stats 63, Stamina and Max Power 127, all six techniques, $999.99, the six technique books read', 'new', 'mesen', TYPED + '. The same state as the debug password, without the name change', 'max.png'),
  pw({ ...MAX, flags: 0xFDDF }, 0, 'The same, with all 14 boss and event flags set', 'new', 'code', FUZZ + '. Flag names are the 2004 guide\'s. Enter it as player 1: player 2\'s flags are not restored'),
  { code: 'MShin\nTechnos\nJapan', effect: 'Debug password: all stats 63, Stamina and Max Power 127, all techniques, $999.99, the six books read, and player 1 renamed Shin', versions: V, status: 'known',
    verified: 'mesen', note: 'the other 16 positions stay blank. Compared tile for tile at $BD9D before any decoding; loads the 33 bytes at $BE8F. ' + TYPED, section: 'Passwords', img: 'shin.png' },
  pw({}, 0, 'A new game: every stat 15, Stamina and Max Power 63, $20.00', 'known', 'mesen', 'the password the game shows at the start when its key is 0. ' + TYPED),
  pw({}, 32, 'A new game again, under key 32: a 33rd password for the same state', 'new', 'code', 'the game only makes keys 0-31 (last character A-Z, a-f); its decoder takes 0-63. ' + FUZZ),
  pw({ ...all(40), stamina: 100, maxPower: 120, skills: 5, money: 123.45, items: [1, 60, 0x3E, 0, 0, 0, 0, 0] }, 32, 'Key 32: stats 40, Stamina 100, Max Power 120, Stone Hands and Grand Slam, $123.45, Donut, Zeus\' Wand, Gold Medal', 'new', 'mesen', TYPED),
  pw({}, 40, 'A new game under key 40, with accented letters other than A and B', 'new', 'mesen', 'C´ to z´ are worth 64-113; the game never shows them. ' + TYPED, 'key40_typed.png'),
  { code: "Y'U'D'q'k'w'p'W'p'f'V'\nJ'H'U'a'N'T'e'e'F'd'p'\nr'v'O's'y'j'Z'e'r'y'B'", effect: 'Key 63: every one of the 33 letters accented', versions: V, status: 'new', verified: 'mesen',
    note: 'each \' is the accent on the letter before it. Punch 26, Kick 22, Weapon 22, Throwing 46, Agility 40, Defense 62, Strength 59, Will Power 27, Stamina 115, Max Power 79. ' + TYPED, section: 'Passwords', img: 'key63.png' },
  pw({ items: [0x50, 0x7C, 0x7D, 0x7F, 0x81, 0xD0, 0xFF, 0x3C] }, 0, 'Belongings no shop sells to carry: Smile, Sauna, No Thanks, Main Menu, #Donut, #Smile, #Main Menu, and Zeus\' Wand', 'known', 'mesen', 'any item number 0-255 passes; 128-255 are the same names with #. ' + TYPED, 'items_items.png'),
  pw({ money: 999.99 }, 0, 'A new game with $999.99', 'new', 'code', FUZZ),
  pw({ ...all(0), stamina: 0, maxPower: 0, money: 0 }, 0, 'Accepted, then ignored: nothing changes', 'new', 'mesen', 'a password whose stats, Stamina, Max Power, techniques and money are all 0 and whose first belonging is Nothing is skipped by $AFC7. ' + TYPED),
  { code: 'Status screen: hold Left on controller 2, then hold Select + Right on controller 1', effect: 'Hidden screen with the two heroes\' portraits and the twins\' fight music', versions: ['US'], status: 'known', verified: 'mesen',
    note: '$B92B (bank 11): pad 1 exactly Select + Right, pad 2 exactly Left; a 1-player game will do. Run in Mesen', section: 'Secrets', img: 'portraits.png' },
  { code: 'Hold A, press Select (unused)', effect: 'Would skip to the next area: a complete routine at $F985 that nothing calls', versions: [...V, 'JP'], status: 'new', verified: 'mesen',
    note: 'its four RAM writes ($3E, $36, $37, $46 = area + 1) poked in Mesen load the next area; in the Japanese cart the routine is at $F98C', section: 'Unused', img: 'warp_area1.png' },
  { code: 'Music $0D-$11', effect: 'Five music tracks the game never plays', versions: ['US'], status: 'known', verified: 'code',
    note: 'all 72 calls of the sound request routine $FA40 and the tables behind them were listed; none asks for these numbers', section: 'Unused' },
  { code: 'Music $0C', effect: 'A second table entry for track $02, with no request found', versions: ['US'], status: 'new', verified: 'code',
    note: 'its pointer in the table at $8800 (bank 10) equals that of track $02', section: 'Unused' },
  { code: 'Effects $15 $17 $18 $19 $1A $1B $1E $21 $24 $25 $35 $36 $37', effect: '13 sound effects with data and no request found', versions: ['US'], status: 'new', verified: 'code',
    note: 'no call of $FA40 or table behind one asks for them, and the engine command that starts another sound never ran with each of the 64 sounds played in Mesen. $15, $17, $18 and $19 are the two-note, 12-frame blip of effect $14 at other pitches. The clips are rendered from the logged register writes of each sound by tools/emu/apu.py, not recorded from an emulator',
    section: 'Unused', audio: ['15', '17', '18', '19', '1A', '1B', '1E', '21', '24', '25', '35', '36', '37'].map(n => `rcr/effect_${n}.wav`) },
  { code: 'Music $3F', effect: 'A tune on three channels at the end of the sound table, with no request found', versions: ['US'], status: 'new', verified: 'mesen',
    note: 'asked for in a running game in Mesen it was still playing after 30 seconds; the clip is its first 20, rendered from the logged register writes. The entry after it, $40, points into other data: asked for, it froze the emulator',
    section: 'Unused', audio: ['rcr/music_3F.wav'] },
  { code: 'My name is Shin', effect: 'The unused line is the filler of the dialogue table: 29 of its 171 slots point at it', versions: ['US'], status: 'known', verified: 'code',
    note: 'prior art has the line and that the table points at it in several places; the count is added here. The table is 171 pointers at $8020 in bank 2, the line is at $9430, and four more slots are null. tools/rcr/messages.py lists it', section: 'Unused' },
  { code: 'TRUK: and BEBBY:', effect: 'Eleven dialogue slots hold only the name of a speaker, one after the lines of each boss; three are misspelled (TRUK twice, after the lines of Turk, and BEBBY, after those of Benny)', versions: ['US'], status: 'new', verified: 'code',
    note: 'slots 15, 19, 23, 24, 28, 32, 34, 36, 40, 44 and 47 of the table at $8020. They are a fifth list of lines for each boss (table at $9DF7, bank 12); the routine that picks a list, $9DBF, is only ever asked for the first four', section: 'Unused' },
  { code: 'Shop 24', effect: 'The 24 shops are numbers 0-23; number 24, one past the table, opens a screen of garbage', versions: ['US'], status: 'new', verified: 'mesen',
    note: 'the shop number is $0686 and $8BB0 (bank 4) enters it; written in Mesen for every number', section: 'Unused' },
  { code: 'Unused controller readers', effect: 'Three spare pad-reading routines, one keeping the expansion-port pads as pads 3 and 4', versions: V, status: 'new', verified: 'code',
    note: '$FD34, $FD4A and $FD66 (bank 15); no call, jump or pointer to them in any bank of either cart', section: 'Unused' },
  ...[['TOSNAVYE', 'Both players start with 30 in all eight stats', '$F6D8: $0F -> $1E'], ['LVNYIVYL', 'Stamina and Max Power start at 99', '$F6F5: $3F -> $63'],
    ['AGENAYAZ', 'Player 1 starts with $40.00', '$F708: $20 -> $40'], ['AGOYYYAZ', 'Player 2 starts with $40.00', '$F717: $20 -> $40'],
    ['PAENIYAA', 'Player 1 starts with $100 more', '$F70D: $00 -> $01'], ['PAONGYAA', 'Player 2 starts with $100 more', '$F71C: $00 -> $01']]
    .map(([code, effect, patch]) => ({ code, effect, versions: ['US'], status: 'known', verified: 'code', note: 'official Game Genie code. ' + patch + ' in the new-game routine; the compare byte matches the cart', section: 'Game Genie' })),
];
const out = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'rcr_codes.json');
writeFileSync(out, JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'codes ->', out);
