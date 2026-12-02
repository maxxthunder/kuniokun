# Nekketsu Koukou Dodgeball-bu CD: Soccer Hen (PC Engine CD, 1992): passwords

From the disc's code and Mesen 2 runs (System Card 3.0). Prior art: a saved cheats page for the Soccer Hen games in
`res/` lists the passwords for matches 2-17 (**Known**); `0000` and how the check works are ★ **New**.

| Dump | MD5 (CHD) | Password check | Table |
|---|---|---|---|
| Nekketsu Koukou Dodgeball-bu CD - Soccer-hen (Japan) | `1cbd595417de1aad64e5dbc9c664acfa` | the routine before the table, loaded from the data track | `$6623` (17 rows) |

The CD version of PC Soccer Hen (Naxat Soft): the same menus (Run on the title, Run on the tournament screen, then
PASS WORD: Up adds 1, Right moves on, Run enters it), with five more matches against national teams at the end.

## The password (Known; the mechanism is ★ New)

The check is the card's: it compares the four digits (`$3267-$326A`) with the 17 rows at `$6623`, one row a match,
and puts the row in `$235C`. A password not in the table is not refused: the tournament starts at match 1.

| Match | Password | Opponent | | Match | Password | Opponent |
|---|---|---|---|---|---|---|
| 1 | `0000` | 優秀院付属高校 | | 10 | `0920` | 堀々学園 |
| 2 | `3894` | 七福学園高校 | | 11 | `0335` | 服部学園 |
| 3 | `4319` | 死愚魔高校 | | 12 | `5321` | 四満忠実業高校 |
| 4 | `1005` | マタギ学園 | | 13 | `6216` | フランス |
| 5 | `7931` | 吉本工業 | | 14 | `5872` | ブラジル |
| 6 | `6512` | 江戸華高校 | | 15 | `3479` | アルゼンチン |
| 7 | `8918` | 一本釣水産高校 | | 16 | `9283` | イタリア |
| 8 | `3161` | 恐山商業高校 | | 17 | `5050` | ドイツ |
| 9 | `6464` | 山本興業高校 | | | | |

All sixteen were typed with the pad in Mesen, and each brought up its match screen with `$235C` set to the row
(`img/pcecd/<password>.png`); `1234` started match 1. The table is not the card's: only `0000` is in both.

## Running it

Mesen 2 loads a `.cue`, so the CHD was unpacked with MAME's `chdman extractcd`, and the System Card 3.0 image goes
in Mesen's `Firmware` folder. `tools/pcecd/test_code.lua` types one password (with `CODE='3894'` put in front of it):
`python tools/emu/mesen_gb.py script.lua shcd.cue`, with `MESEN` set.
