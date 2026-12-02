// Nekketsu Koukou Dodgeball-bu: Soccer Hen MD (Mega Drive, 1992): the four-digit password.
// The digits are one BCD word ($F878). $0C5E first tests it for 4126 (the sound test), then looks it up in the
// 16 words at $0F58; if it is not there it looks up the word minus 1 (a binary subtraction) and sets $F804 to 1:
// the same match in a 2-player tournament. The row picks the match from the table at $0ED0 (eight bytes a row).
// A password in neither starts match 1.
export const ROWS = ['0000', '0000', '0255', '4900', '6503', '8086', '0303', '0726', '7403', '1992', '2916', '3618', '5963', '7777', '3193', '0000'];
export const SOUND_TEST = '4126';
export const LOCKER = '3193';   // row 14: a scene in the locker room, then the title screen
// the opponents of matches 1-12, as the match screens name them (match 13, 7777, starts with no match screen)
export const SCHOOLS = ['優秀院付属高校', '七福学園高校', '死愚魔高校', 'マタギ学園', '吉本工業高校', '江戸華高校', '一本釣水産高校',
  '恐山商業高校', '山本興業高校', '堀々学園', '服部学園', '四満忠実業高校'];
const plus1 = c => (parseInt(c, 16) + 1).toString(16).padStart(4, '0');
// match 1-13, players 1 or 2 -> the four digits (2 players: the 1-player password plus 1)
export function encode(match = 2, players = 1) {
  const c = match === 1 ? '0000' : ROWS[match];
  return players === 2 ? plus1(c) : c;
}
// -> { match, players } / { sound: true } / { locker: true, players } or null (null: the game starts match 1)
export function decode(code) {
  const c = String(code).replace(/\s/g, '');
  if (!/^\d{4}$/.test(c)) return null;
  if (c === SOUND_TEST) return { sound: true };
  const look = (w, players) => {
    const i = ROWS.indexOf(w);
    if (i < 0) return null;
    return i === 14 ? { locker: true, players } : { match: i < 2 || i === 15 ? 1 : i, players };
  };
  return look(c, 1) || look((parseInt(c, 16) - 1).toString(16).padStart(4, '0'), 2);
}
