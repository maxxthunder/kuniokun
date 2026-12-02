// Nekketsu Koukou Dodgeball-bu: PC Soccer Hen (PC Engine, 1992): the four-digit password.
// No algorithm: $45C8 (bank 2) compares the four digits ($3268-$326B) with the 13 rows of the table at $4614, one per
// match, and puts the row in $235C. A password that is not in the table starts match 1.
export const ROWS = ['0000', '7676', '4649', '3614', '7280', '4154', '0141', '5656', '5814', '3939', '2414', '0784', '6210'];
// the opponents, as the match screens name them
export const SCHOOLS = ['優秀院付属高校', '七福学園高校', '死愚魔高校', 'マタギ学園', '吉本工業', '江戸華高校', '一本釣水産高校',
  '恐山商業高校', '山本興業高校', '堀々学園', '服部学園', '四満忠実業高校', '種子島宇宙高校'];
// match 1-13 -> the four digits
export const encode = (match = 1) => ROWS[match - 1];
// -> { match } or null (null: not in the table, which the game takes as match 1)
export function decode(code) {
  const i = ROWS.indexOf(String(code).replace(/\s/g, ''));
  return i < 0 ? null : { match: i + 1 };
}
