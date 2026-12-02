# Nekketsu Koukou Dodgeball-bu: PC Soccer Hen (PC Engine, 1992): passwords

From the card's code and Mesen 2 runs (`tools/pcsoccer/run.sh`). Prior art: a saved cheats page for the Soccer Hen
games in `res/` lists the passwords for matches 2-13 (**Known**); the rest is ★ **New**. The same page lists
passwords for 17 matches of the CD version (PC Engine CD), which was not looked at here.

| Dump | MD5 | Password check | Table |
|---|---|---|---|
| Nekketsu Koukou Dodgeball-bu - PC Soccer Hen (Japan) | `830e071a0ee4773193444950d235d7ef` | `$45C8`, bank 2 | `$4614`, bank 2 |

The PC Engine port (Naxat Soft) of the Famicom Soccer Hen. Run on the title, then Run on the tournament screen,
opens PASS WORD: four digits, Up adds 1, Right moves on, Run enters it.

## The password (Known; the mechanism is ★ New)

No algorithm: `$45C8` compares the four digits (`$3268-$326B`) with the 13 rows of the table at `$4614`, one row a
match, and puts the row in `$235C`. A password that is not in the table is not refused: the tournament starts at
match 1.

| Match | Password | Opponent | | Match | Password | Opponent |
|---|---|---|---|---|---|---|
| 1 | `0000` | 優秀院付属高校 | | 8 | `5656` | 恐山商業高校 |
| 2 | `7676` | 七福学園高校 | | 9 | `5814` | 山本興業高校 |
| 3 | `4649` | 死愚魔高校 | | 10 | `3939` | 堀々学園 |
| 4 | `3614` | マタギ学園 | | 11 | `2414` | 服部学園 |
| 5 | `7280` | 吉本工業 | | 12 | `0784` | 四満忠実業高校 |
| 6 | `4154` | 江戸華高校 | | 13 | `6210` | 種子島宇宙高校 |
| 7 | `0141` | 一本釣水産高校 | | | | |

All thirteen were typed with the pad in Mesen, and each brought up its match screen with `$235C` set to the row
(`img/pcsoccer/<password>.png`). `1128` (the Famicom final) started match 1.

- **The Famicom game's table is in the card too**, byte for byte (bank 7, ROM offset `$EBF4`), with a check of its
  own at `$ABC4` that reads four other digits (`$234E-$2351`). A 1-player tournament never used it: the password
  screen's digits are the ones at `$3268`, and the check is the one in bank 2. Whether any other mode reaches the
  bank 7 check was not looked at.

## Sound test (Known)

In a match, hold Run and II and press Select: the SOUND PLAYER screen comes up (pressed in the first match in Mesen,
`img/pcsoccer/sound.png`). The saved cheats page has it.

## Tools

- `tools/pcsoccer/password.mjs`: `encode(match)`, `decode(code)`, the table and the opponents.
- `tools/pcsoccer/test_code.lua` (`CODE=7676 tools/pcsoccer/run.sh tools/pcsoccer/test_code.lua`): types a password and
  prints the row it loaded.
- `node tools/pcsoccer/build_codes.mjs` writes `pcsoccer_codes.json`.
