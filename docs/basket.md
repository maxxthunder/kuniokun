# Nekketsu! Street Basket: Ganbare Dunk Heroes (Famicom, 1993): the story password

Everything here comes from the cart's code (`tools/m6502.py --mmc3`) and from Mesen 2 runs (`tools/basket/run.sh`).
No prior art on this password was found in `res/`, so everything below is marked ★ **New**.

| Dump | MD5 | Password code |
|---|---|---|
| Nekketsu! Street Basket - Ganbare Dunk Heroes (Japan) | `d6dfee1e186d396fada5c80bc1993ff4` | encoder `$BECD`, decoder `$BF52`, bank 3 |

## Where it is

- **Shown** on the story's map screen, bottom right: six digits, 0-9 and A-F.
- **Typed** from Password on the mode menu. Up and Down change a digit, Left and Right move, A moves on and enters the
  password from the last digit, B goes back (`$A5D7`, bank 7; digits in `$03CB-$03D0`, position `$03D1`).

## What it holds (★ New)

The six digits are three bytes.

| Byte | Holds |
|---|---|
| 1 | bits 1-7: the away games won, one flag per opponent (`$06D2`). Bit 0: two players (`$058D`) |
| 2 | the home games won, one flag per opponent (`$06D3`) |
| 3 | low digit: the prize list, 0-15 (`$06D4`). High digit: the check |

The check is away flags + home flags + prize list + the player bit, AND 15 (`$BF89`).

The flags, lowest bit first: New York, San Francisco, Texas, US Navy, Hawaii, Las Vegas, Florida (map slot to stage at
`$82BE`, stage to flag at `$84C1`; the names read off the map).

- ★ **The story is away, then home.** With as many away wins as home wins the map asks where to go, and the away
  flags block the places already won; with one more away win it asks whom to invite, and the home flags do
  (`$80CB`, bank 6). The decoder counts the flags in both sets and refuses a password unless the away set has the same
  number as the home set or one more (`$BFC5`).
- ★ **Also refused**: a wrong check, bit 7 of the second byte, and both sets full, which is the finished story
  (`$BF9E`). A refused password buzzes and stays on the screen, with the fields set to 0.
- ★ **The prize list.** A new story picks a random number 0-3 (`$A205`, bank 7) and keeps it for the whole game: it
  chooses one of four lists at `$FF99`, each with two prizes per opponent, and a loaded password rebuilds what you
  have won from the flags and that list (`$A8C1`). So a new story has four passwords: `000000`, `000011`, `000022`
  and `000033`.
- ★ **Prize lists 4 to 15** fit in the digit and pass the check, but the table has four entries, so they read what
  follows it. Typed with every game won but one: list 4 (`FE7E14`) gave thirteen ピカピカのシャツ, and list 15
  (`FE7ECF`) gave items numbered `$69`, `$6A` and `$A0`, past the 32 that exist, which the equipment screen shows
  with garbage for names (`img/basket/list15.png`). What wearing one does was not tried.

## The prizes (★ New)

Every win hands out one piece of clothing. There are 32: shirts 0-9, pants 10-20, shoes 21-31 (names read off the
equipment screen). The four lists, home win / away win for each opponent:

| Opponent | List 0 | List 1 | List 2 | List 3 |
|---|---|---|---|---|
| New York | ピカピカのシャツ / ロケットシャツ | こまげた / ダンシングシューズ | ダンカーのシャツ / うもうのくつ | ピカピカのパンツ / ダンシングシューズ |
| San Francisco | ブルースのシャツ / ロケットパンツ | ダンカーのシャツ / エアシューズ | ロケットパンツ / まぼろしのくつ | ブルースのパンツ / いっぽんあしのゲタ |
| Texas | オニのパンツ / オニのパンツ | しみつきぱんつ / ロケットシューズ | ピカピカのシャツ / ヌメヌメのシャツ | ダンカーのシャツ / Tバックパンツ |
| US Navy | ブルースのパンツ / エアシューズ | しわしわパンツ / 2だんめのシャツ | コウテツシャツ / Tバックパンツ | うもうのシャツ / オニのパンツ |
| Hawaii | まっはパンツ / 2だんめのシャツ | ロケットパンツ / しみつきぱんつ | たいようのシャツ / まぼろしのくつ | ダンシングシューズ / テクノシューズ |
| Las Vegas | ナリキンシューズ / コウテツシャツ | ばんのうパンツ / コウテツシャツ | ナリキンシューズ / いっぽんあしのゲタ | ナリキンシューズ / まぼろしのパンツ |
| Florida | うもうのパンツ / うもうのシャツ | たいようのシャツ / うもうのシャツ | ダンシングシューズ / まっはパンツ | うもうのパンツ / まぼろしのシャツ |

## What the prizes do (★ New)

A player wears one shirt, one pair of pants and one pair of shoes (`$06E4`-`$06E6` for player 1, three bytes a
player). When the team screen is closed, `$AD45` (bank 7) works out each player's five stats from the character's
own numbers and what he wears: Stamina `$0615`, Power `$0619`, Speed `$061D`, Jump `$0621`, Shoot `$0625`, each kept
between 0 and 7 (the screen shows one more bar than the number). Each item has one stat and an amount in the tables
at `$AE08` and `$AE29`, and five have a routine of their own (3, 9, 17, 25 and 31).

| # | Item | Stats |
|---|---|---|
| 0 | ピカピカのシャツ | Speed +3 |
| 3 | コウテツシャツ | Jump +1, Stamina -1 |
| 8 | うもうのシャツ | Power +3 |
| 9 | まぼろしのシャツ | all five at the top |
| 10 | ピカピカのパンツ | Speed +2 |
| 12 | ばんのうパンツ | Speed +1 |
| 13 | うもうのパンツ | Power +3 |
| 16 | ブルースのパンツ | Speed +2 |
| 17 | しわしわパンツ | Jump +7, Shoot halved |
| 18 | オニのパンツ | Shoot +7 |
| 19 | しみつきぱんつ | Stamina +1 |
| 20 | まぼろしのパンツ | Stamina +5 |
| 22 | ロケットシューズ | Stamina +7 |
| 25 | テクノシューズ | Jump +5; Stamina, Power, Speed and Shoot -1 |
| 28 | うもうのくつ | Power +7 |
| 29 | こまげた | Stamina +7 |
| 31 | まぼろしのくつ | all five at the top |

Checked in Mesen (`tools/basket/items.lua`): seven sets of clothes put on player 1 and the stats read back after the
team screen. Bare he had 5 / 3 / 6 / 4 / 3; with item 9, or item 31, 7 / 7 / 7 / 7 / 7; with 3, 4 / 3 / 6 / 5 / 3;
with 17, 5 / 3 / 6 / 7 / 1; with 0, 10 and 25 together, 4 / 2 / 7 / 7 / 2; with 8, 18 and 29, 7 / 6 / 6 / 4 / 7. All as
the tables give. The clothes were written into memory, not put on through the equipment screen.

**The other fifteen change no stat.** Thirteen of them are tested by number in the match code. What each test
does is read from the code below; none was tried in a match, so the effects in play are not confirmed.

| # | Item | What the code does |
|---|---|---|
| 1 | ロケットシャツ | sets the player's special shot to move `$0D` (`$9EFC`, bank 12, table `$9F48`) |
| 5 | たいようのシャツ | sets it to move `$13` |
| 6 | ヌメヌメのシャツ | sets it to move `$14` |
| 7 | ダンカーのシャツ | sets it to a move picked at random |
| 2 | ブルースのシャツ | on the two actions `$1B` and `$1C` the shirt is looked at, and a 16-bit value at `$06A2` becomes `$0110` (`$E0A9`, table `$E124`) |
| 4 | 2だんめのシャツ | the same test, with `$00B0`; without either shirt the value comes from other conditions |
| 11 | ロケットパンツ | on any other action the same routine at `$E0A9` looks at the pants, and `$06A2` becomes `$0068`; and under one condition on `$066A` and `$9C`, the player's action is replaced by `$5A` or `$5C` (`$EE8B`) |
| 15 | Tバックパンツ | the same two routines, with `$00A0` and the other condition |
| 14 | まっはパンツ | when the low four bits of the action are 0 or 4, a pointer is taken from another entry of the table at `$A022` (`$9FC3`) |
| 23 | エアシューズ | where the code otherwise clears four bytes (`$0478`, `$0485`, `$0492`, `$049F`), it writes `$04D3` = 0 and `$04C6` = `$80` instead (`$EC38`) |
| 26 | いっぽんあしのゲタ | one test at `$82C6`: with `$B6` at `$D0` or more, `$C3` zero and `$04B9` not negative, `$051F` is cleared |
| 30 | ダンシングシューズ | the player's action becomes `$5A` or `$5C` at random (`$EE77`) |
| 27 | ナリキンシューズ | a basket adds 4, 3, 3 or 3 to `$0166`,Y from the table at `$9226`; with these shoes on a player's team, 2 more (`$91CA`, bank 8) |

Without a special shirt the special shot comes from the team's row in `$9F68`, moves `$0D` to `$17`, so shirts 1, 5
and 6 look like other teams' special shots, and `$0166` with its 4 and 3s looks like the score, which would make
ナリキンシューズ worth two extra points a basket. Those two readings are the likeliest, not checked.

Shoes 21 ピカピカシューズ and 24 ブルースのくつ are in no table and no test that was found.

## Checks

- `node tools/basket/test_password.mjs`: the stage tables against the ROM, round trips, the fixed cases.
- 300 passwords (random digits, right check with random flags, and valid ones) put into the entry screen in Mesen and
  the loaded fields read back: 159 accepted, 0 mismatches with `password.mjs` (`tools/basket/fuzz.lua`, `fuzz.mjs`).
- 28 passwords typed with the pad through to the map, among them one win flag at a time to fix the order of the
  opponents (`img/basket/new.png`, `img/basket/one.png`, `img/basket/last.png`).

Not looked at: the game after the last match.

## Tools

- `tools/basket/password.mjs`: `encode({ first, second, value, players })`, `decode(code)`, `STAGES`.
- `tools/basket/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `node tools/basket/fuzz.mjs gen 300` makes the list for `fuzz.lua`; `fuzz.mjs check out.txt` compares.
