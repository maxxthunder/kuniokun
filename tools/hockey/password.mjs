// Ike Ike! Nekketsu Hockey-bu: Subette Koronde Dairantou (Famicom, 1992): the scenario passwords.
// Four digits compared with a table of twelve rows at $EB18 (check at $EAC8); the row number goes to $04C2.
// Rows 1-10 are the ten games, row 11 the sound test, row 12 the hard scenario. No row matches: game 1, no error.
export const ROWS = ['1323', '2437', '6088', '4994', '6342', '7153', '8368', '6562', '0508', '9250', '7031', '4728'];
// the opponents, from each game's VS screen
export const TEAMS = ['Nekketsu Hockey Club', 'Nekketsu Kendo Club', 'Nekketsu Baseball Club', "Yurigaoka Girls' High",
  'Hanazono American Football Club', 'Tanibana Roller Team', 'Shirogane Hockey Club', 'Banba Hockey Club',
  'Shitennouji Hockey Club', 'Daisetsuzan Hockey Club'];
export const SOUND = 11;
export const HARD = 12;
// row 1-12 -> password
export const encode = (row = 1) => ROWS[row - 1];
// password -> { row, game?, sound?, hard? } or null (the game then starts at game 1)
export function decode(code) {
  const row = ROWS.indexOf(code) + 1;
  if (!row) return null;
  if (row === SOUND) return { row, sound: true };
  if (row === HARD) return { row, game: 2, hard: true };
  return { row, game: row };
}
