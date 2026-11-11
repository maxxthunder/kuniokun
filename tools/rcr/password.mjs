// River City Ransom (NES, USA) passwords: the game's decoder ($BD82, bank 3) and encoder ($BE02, bank 7) in JS.
// A password is 33 characters. Each is a value: A-Z 0-25, a-z 26-51, 0-9 52-61, and a letter with the accent key
// (written here as the letter followed by ') is 62 + its place in A-Z a-z: A' 62, B' 63, C' 64 ... z' 113.
// Values 0-31 XOR (key + K[i]) hold the data, value 31 the check, value 32 the key.
export const K = [13, 5, 24, 7, 11, 17, 29, 16, 21, 19, 23, 9, 15, 25, 31, 12, 20, 5, 3, 22, 6, 12, 18, 7, 10, 11, 27, 18, 14, 13, 12, 24];
const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const PLAIN = LET + '0123456789';
export const STATS = ['punch', 'kick', 'weapon', 'throwing', 'agility', 'defense', 'strength', 'willPower'];
export const SKILLS = ['Stone Hands', 'Dragon Feet', 'Grand Slam', 'Acro Circus', 'Javelin Man', 'Fatal Steps'];
// $44 bit 0-7, then $45 bit 0-7
export const FLAGS = ['Clyde', 'Benny', 'Thor', 'Otis', 'Ivan', 'Tex', 'Randy', 'Andy', 'Roxy', null, 'Cyndi', 'Moose', 'Mojo', 'Turk', 'Rocko', 'Blade'];
// item numbers 0-127 (the game's own spellings); 128-255 are the same items marked # (a book already read)
export const ITEMS = [
  "Nothing", "Donut", "Muffin", "Bagel", "Honey Bun", "Croissant", "Sugar", "Toll House", "Maple Pecan", "Oatmeal",
  "Brownie", "Mint Gum", "Lolly Pop", "Jaw Breaker", "Rock Candy", "Fudge Bar", "Salad Paris", "Onion Soup",
  "Cornish Hen", "Veal Walle", "Vita-mints", "Digestol", "Recharge!", "Karma Jolt", "Omni Elixir", "Date Saver",
  "Love Potion", "Antedote 12", "R & B", "Rock", "Pop", "Soul", "Classical", "Sneakers", "Boat Shoes", "Loafers",
  "Army Boots", "Texas Boots", "Slippers", "Thongs", "Sandals", "Mod Boots", "Insoles", "Maze Craze", "Decathlete",
  "Hyper Ball", "Techno Belt", "Teddy Bear", "Stone Hands", "Dragon Feet", "Grand Slam", "Acro Circus",
  "Javelin Man", "Fatal Steps", "Scandal Rag", "Comic Times", "Mystic Seer", "Nuclear Spy", "Indian Lore",
  "Excaliber", "Zeus' Wand", "Rodan Wing", "Gold Medal", "Isis Scroll", "Sirloin", "Rib-eye", "T-bone", "Lamb Leg",
  "Merv Burger", "Cheese Merv", "Fish Merv", "Mondo Merv", "Milk", "Iced Tea", "Soda", "Merv Malt", "Merv Fries",
  "Merv Rings", "Apple Pie", "Spicy Chili", "Smile", "Chickwich", "Dark Meat", "White Meat", "Combination",
  "Lemonade", "Gravy", "Biscuits", "Corn Cobber", "Cole Slaw", "Coffee", "Tea", "Hot Cocoa", "Pancakes", "Waffles",
  "Ice Cream", "Roman Shake", "Cola Float", "Nero Pizza", "Lasagna", "Fresh Juice", "Lemon Tea", "Herbal Tea",
  "Carrot Cake", "Pound Cake", "Egg", "Octopus", "Squid", "Conger Eel", "Prawn", "Salmon", "Ark Shell",
  "Sea Urchin", "Halibut", "Swordfish", "Salad Roll", "Tuna Roll", "Shrimp Roll", "Mixed Roll", "Egg Roll",
  "Fried Rice", "Garlic Pork", "Pepper Beef", "Chow Mein", "Sauna", "No Thanks", "Nothing", "Main Menu",
];
export const item = n => (n & 128 ? '#' : '') + ITEMS[n & 127];
export const SHIN = 'MShin      Technos    Japan      ';

/** '...' -> 33 values (null for a character the keyboard cannot make); spaces count only inside SHIN */
export function values(code) {
  const out = [];
  for (let i = 0; i < code.length; i++) {
    const c = code[i];
    if (c === ' ' || c === '\n') { if (c === ' ' && code === SHIN) out.push(null); continue; }
    const acc = code[i + 1] === "'";
    const p = PLAIN.indexOf(c);
    if (acc) { i++; out.push(p >= 0 && p < 52 ? 62 + p : null); } else out.push(p < 0 ? null : p);
  }
  return out;
}
export const chr = v => (v < 62 ? PLAIN[v] : LET[v - 62] + "'");
export const text = vals => vals.map(chr).join('');

/** What the game does with 33 values: {ok, key, errors, state}. state is filled in even when ok is false. */
export function decode(code) {
  if (code === SHIN) return { ok: true, shin: true, state: shinState() };
  const raw = Array.isArray(code) ? code : values(code);
  if (raw.length !== 33) return { ok: false, errors: ['length'] };
  const errors = [];
  const v = raw.map((x, i) => { if (x === null) { errors.push('char ' + (i + 1)); return 0; } return x; });
  const key = v[32];
  for (let i = 0; i < 32; i++) v[i] = ((key + K[i]) & 255) ^ v[i];
  let sum = 0;
  for (let i = 0; i < 31; i++) sum += v[i];
  if ((sum & 63) !== v[31]) errors.push('check');
  for (let i = 0; i < 33; i++) if (v[i] >= 64) { errors.push('value ' + (i + 1)); v[i] &= 63; }
  const lim = (x, max, mask, what) => { if (x >= max) { errors.push(what); return x & mask; } return x; };
  const s = {};
  STATS.forEach((n, i) => { s[n] = v[i]; });
  s.stamina = lim((v[10] & 12) << 4 | v[8], 128, 127, 'stamina');
  s.maxPower = lim((v[10] & 3) << 6 | v[9], 128, 127, 'maxPower');
  s.skills = v[11];
  const cents = lim((v[15] & 0x30) << 2 | v[12], 0x9A, 0x77, 'cents');
  const dollars = lim((v[15] & 0x0C) << 4 | v[13], 0x9A, 0x77, 'dollars');
  const hundreds = lim((v[15] & 3) << 6 | v[14], 0x0A, 0x07, 'hundreds');
  s.money = [hundreds, dollars, cents];
  s.items = [];
  for (let k = 0; k < 4; k++) {
    const b = 16 + 3 * k;
    s.items.push((v[b + 2] & 12) << 4 | v[b], (v[b + 2] & 3) << 6 | v[b + 1]);
  }
  s.flags = ((v[30] & 3) << 6 | v[29]) << 8 | (v[30] & 12) << 4 | v[28];
  // $AFC7 skips a good password when the 17 bytes it then holds are all 0: the stats, Stamina, Max Power, value 11,
  // techniques, money, value 16 and the first belonging
  const ignored = v.slice(0, 16).every(x => x === 0) && s.items[0] === 0;
  return { ok: errors.length === 0, key, errors, ignored, state: s };
}

function shinState() {
  const s = { stamina: 127, maxPower: 127, skills: 63, money: [9, 0x99, 0x99], items: [0xB0, 0xB1, 0xB2, 0xB3, 0xB4, 0xB5, 0, 0], flags: 0, name: 'Shin' };
  STATS.forEach(n => { s[n] = 63; });
  return s;
}

/** money as a number (dollars) -> the three BCD bytes; or pass the bytes yourself */
export function bcd(amount) {
  const c = Math.round(amount * 100);
  const d = n => (Math.floor(n / 10) % 10) << 4 | n % 10;
  return [Math.floor(c / 10000) % 10, d(Math.floor(c / 100) % 100), d(c % 100)];
}
export const dollars = ([h, d, c]) => h * 100 + (d >> 4) * 10 + (d & 15) + ((c >> 4) * 10 + (c & 15)) / 100;

export const START = { punch: 15, kick: 15, weapon: 15, throwing: 15, agility: 15, defense: 15, strength: 15, willPower: 15,
  stamina: 63, maxPower: 63, skills: 0, money: [0, 0x20, 0], items: [0, 0, 0, 0, 0, 0, 0, 0], flags: 0 };

/** state -> 33 values with the given key (the game picks 0-31; 0-63 decode). Throws if the key cannot carry it. */
export function encodeValues(st = {}, key = 0) {
  const s = { ...START, ...st };
  if (typeof s.money === 'number') s.money = bcd(s.money);
  const v = STATS.map(n => s[n] & 63);
  v[8] = s.stamina & 63; v[9] = s.maxPower & 63; v[10] = (s.stamina >> 6 & 3) << 2 | (s.maxPower >> 6 & 3);
  v[11] = s.skills & 63;
  const [h, d, c] = s.money;
  v[12] = c & 63; v[13] = d & 63; v[14] = h & 63; v[15] = (c >> 6) << 4 | (d >> 6) << 2 | h >> 6;
  for (let k = 0; k < 4; k++) {
    const a = s.items[2 * k] || 0, b = s.items[2 * k + 1] || 0;
    v.push(a & 63, b & 63, (a >> 6) << 2 | b >> 6);
  }
  const lo = s.flags & 255, hi = s.flags >> 8 & 255;
  v[28] = lo & 63; v[29] = hi & 63; v[30] = (lo >> 6) << 2 | hi >> 6;
  v[31] = v.slice(0, 31).reduce((a, b) => a + b, 0) & 63;
  const out = v.map((x, i) => (key + K[i]) ^ x);
  out.push(key);
  if (out.some(x => x > 113)) throw new Error('key ' + key + ' needs a character the keyboard cannot make');
  return out;
}
export const encode = (st, key = 0) => text(encodeValues(st, key));
export const validate = code => decode(code).ok;
/** 11-11-11 layout as on the screen */
export const lines = code => { const t = values(code).map(x => (x === null ? ' ' : chr(x))); return [0, 11, 22].map(i => t.slice(i, i + 11).join('')).join('\n'); };
