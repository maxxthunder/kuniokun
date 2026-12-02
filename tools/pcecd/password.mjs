// Nekketsu Koukou Dodgeball-bu CD: Soccer Hen (PC Engine CD, 1992): the four-digit password.
// No algorithm, as on the card: the check compares the four digits ($3267-$326A) with the 17 rows of the table at
// $6623 (loaded from the CD), one per match, and puts the row in $235C. A password not in the table starts match 1.
export const ROWS = ['0000', '3894', '4319', '1005', '7931', '6512', '8918', '3161', '6464', '0920', '0335', '5321', '6216',
  '5872', '3479', '9283', '5050'];
// the opponents, as the match screens name them: the card's first twelve, then five national teams
export const SCHOOLS = ['優秀院付属高校', '七福学園高校', '死愚魔高校', 'マタギ学園', '吉本工業', '江戸華高校', '一本釣水産高校',
  '恐山商業高校', '山本興業高校', '堀々学園', '服部学園', '四満忠実業高校', 'フランス', 'ブラジル', 'アルゼンチン', 'イタリア', 'ドイツ'];
// match 1-17 -> the four digits
export const encode = (match = 1) => ROWS[match - 1];
// -> { match } or null (null: not in the table, which the game takes as match 1)
export function decode(code) {
  const i = ROWS.indexOf(String(code).replace(/\s/g, ''));
  return i < 0 ? null : { match: i + 1 };
}
