// Nintendo World Cup (NES, USA and Europe) and Nekketsu Koukou Dodgeball-bu: Soccer Hen (Famicom, Japan) passwords.
// No algorithm: the game looks the first digits up in a 12-row table, one row per match ($B082 in bank 7 of the
// US/European carts, $A872 in the Japanese one). Japan types all four digits of a row; the US/European check starts
// one byte later, so it sees the last three, and two more digits pick the team.
export const ROWS = ['0000', '0103', '0307', '1015', '1220', '0721', '1115', '0424', '0626', '0602', '0223', '1128'];
// team numbers as on the "Choose your team" screen
export const TEAMS = ['U.S.A.', 'Holland', 'Japan', 'France', 'Cameroon', 'Russia', 'Mexico', 'England', 'Spain', 'Brazil', 'W. Germany', 'Argentina', 'Italy'];

/** match 1-12 (12 = the final), team 0-12 -> the five digits the US/European game shows */
export function encode(match = 1, team = 0) {
  return ROWS[match - 1].slice(1) + String(team).padStart(2, '0');
}
/** match 1-12 -> the four digits of the Japanese game */
export const encodeJP = (match = 1) => ROWS[match - 1];

/** US/European password -> {match, team, canonical} or null. The fourth digit only counts as zero or not zero, and a
 *  team number over 12 becomes 0 (U.S.A.), as $B068 does. */
export function decode(code) {
  const c = String(code).replace(/\D/g, '');
  if (c.length !== 5) return null;
  const match = ROWS.findIndex(r => r.slice(1) === c.slice(0, 3)) + 1;
  if (!match) return null;
  let team = (c[3] === '0' ? 0 : 10) + +c[4];
  if (team >= 13) team = 0;
  return { match, team, canonical: encode(match, team) };
}
/** Japanese password -> {match} or null */
export function decodeJP(code) {
  const c = String(code).replace(/\D/g, '');
  const match = c.length === 4 ? ROWS.indexOf(c) + 1 : 0;
  return match ? { match } : null;
}
