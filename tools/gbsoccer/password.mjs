// Nintendo World Cup / Nekketsu Koukou Soccer-bu: World Cup Hen (Game Boy, 1991): the tournament password.
// Five digits: three for the match (table at $02C7, eleven rows, matches 2-12) and two for the team (table at
// $02E8, thirteen rows, in the order of the Choose Your Team screen). Check at $712D (US) / $71AB (Japan), bank 3.
// Both halves must be in their tables; anything else starts the tournament at the first match, with no message.
export const MATCHES = ['224', '033', '530', '363', '172', '429', '561', '513', '971', '086', '016'];
export const CODES = ['31', '41', '59', '26', '54', '17', '72', '45', '38', '51', '13', '62', '33'];
export const TEAMS = ['U.S.A.', 'Holland', 'Japan', 'France', 'Cameroon', 'U.S.S.R.', 'Mexico', 'England', 'Spain', 'Brazil', 'Germany', 'Argentina', 'Italy'];
// match 2-12, team 0-12 -> "22431"
export const encode = (match = 2, team = 0) => MATCHES[match - 2] + CODES[team];
// -> { match, team } or null
export function decode(code) {
  const s = String(code).replace(/\s/g, '');
  if (!/^\d{5}$/.test(s)) return null;
  const m = MATCHES.indexOf(s.slice(0, 3)), t = CODES.indexOf(s.slice(3));
  return m < 0 || t < 0 ? null : { match: m + 2, team: t };
}
