// Shin Nekketsu Kouha: Kunio-tachi no Banka (Super Famicom, 1994): the four-digit password.
// Digits 1 and 3 are the scene (units, tens); digit 4 is odd for EASY; digit 2 is free, except at scene 0, where
// it is 5 + a level value ($0144) and must be 5, 6, 7 or 9. The check is at $818ED9, the maker at $80C6C6.
export const LAST = 62;                 // scenes 0-62
export const BAD = [49, 50, 51];        // marked $0E in the table at $809677: refused
export const sceneOk = s => Number.isInteger(s) && s >= 0 && s <= LAST && !BAD.includes(s);
// encode(scene, easy, d2, d4): d2 is the free digit (at scene 0: 5, 6, 7 or 9), d4's parity is replaced by easy
export function encode(scene = 2, easy = false, d2 = scene === 0 ? 5 : 0, d4 = 0) {
  if (!sceneOk(scene)) throw new Error('no such scene: ' + scene);
  if (scene === 0 && ![5, 6, 7, 9].includes(d2)) throw new Error('at scene 0 the second digit must be 5, 6, 7 or 9');
  return '' + scene % 10 + d2 + Math.floor(scene / 10) + ((d4 & 0xE) % 10 | (easy ? 1 : 0));
}
// decode(code) -> { scene, easy, level } or null when the game refuses it. level is null unless the scene is 0.
export function decode(code) {
  if (!/^[0-9]{4}$/.test(code)) return null;
  const [d1, d2, d3, d4] = [...code].map(Number);
  const scene = d1 + 10 * d3;
  if (scene === 0 && ![5, 6, 7, 9].includes(d2)) return null;
  if (!sceneOk(scene)) return null;
  return { scene, easy: (d4 & 1) === 1, level: scene === 0 ? d2 - 5 : null };
}
