# Nekketsu Koukou Dodgeball-bu: Soccer Hen MD (Mega Drive, 1992): passwords

From the cart's code (MAME's `unidasm -arch m68000`) and MAME runs (`tools/mdsoccer/run.sh`, headless with a Lua
script). Prior art: a saved cheats page for the Soccer Hen games in `res/` lists the passwords for matches 2-12 and
`4126` for the sound test (**Known**). `0000`, `7777`, `3193` and the 2-player rule are not in it (★ **New**).

| Dump | MD5 | Password check | Tables |
|---|---|---|---|
| Nekketsu Koukou Dodgeball-bu - Soccer Hen MD (Japan) | `ff7a9a6fb74a640f40f10dff53e9cf4d` | `$0C5E` | `$0F58` (passwords), `$0ED0` (what each row loads) |

The Mega Drive port (Pal Soft). PASS WORD is the fourth entry of the title menu: four digits, Down adds 1, Up takes 1
off, Right moves on, Start enters it.

## The password (matches 2-12 and 4126 Known; the rest ★ New)

The four digits are one BCD word (`$F878`). `$0C5E` checks it in this order:

1. **`4126` opens a sound test** (SOUND TEST in the password box).
2. **The table at `$0F58`**: 16 words. On a hit the row is the match, loaded from the table at `$0ED0` (eight bytes a
   row: the match - 1 to `$F852`, a step to `$F806`, the state to `$F800`).
3. **The password minus 1**, taken off the BCD word as a plain binary number, looked up again: on a hit `$F804` is
   set to 1, the 2-player tournament. So **every password plus 1 is the same match for two players** (`0256` is
   match 2 for two, `7778` match 13).
4. Anything else starts match 1, in a 1-player tournament. Nothing is refused.

| Match | Password | Opponent | | Match | Password | Opponent |
|---|---|---|---|---|---|---|
| 1 | `0000` (rows 0, 1, 15) | 優秀院付属高校 | | 8 | `7403` | 恐山商業高校 |
| 2 | `0255` | 七福学園高校 | | 9 | `1992` | 山本興業高校 |
| 3 | `4900` | 死愚魔高校 | | 10 | `2916` | 堀々学園 |
| 4 | `6503` | マタギ学園 | | 11 | `3618` | 服部学園 |
| 5 | `8086` | 吉本工業高校 | | 12 | `5963` | 四満忠実業高校 |
| 6 | `0303` | 江戸華高校 | | 13 | `7777` | (no match screen) |
| 7 | `0726` | 一本釣水産高校 | | | | |

- **`7777` (row 13)** loads match 13 with state `$10`, not `$0C` as every other row does: the team line-up comes up at
  once, with no match screen, and then kick-off. It is the same state the game sets itself at `$5810` when a match
  is won at step `$DC`. In play `$F852` then read `$0D`, not the table's `$0C`. Who match 13 is against was not seen. (On the PC Engine, match 13 is 種子島宇宙高校.)
- **`3193` (row 14)** loads match 1 with step `$1C` (the others start at `$20`): a scene in the locker room, Misako
  saying "the promised kiss!", then the title screen.
- Typed with the pad in MAME: `0000` to `5963` (each brought up its match screen; `img/mdsoccer/<password>.png`),
  `7777`, `3193`, `4126`, `0001` and `0256` (PLAYER I and PLAYER II on the line-up). `1230` started match 1.

## Tools

- `tools/mdsoccer/password.mjs`: `encode(match, players)`, `decode(code)`, the table and the opponents.
- `tools/mdsoccer/test_code.lua` (`CODE=0255 tools/mdsoccer/run.sh tools/mdsoccer/test_code.lua`, with `MAME` and
  `SCRATCH` set): types a password and prints what the check loaded. `tools/mdsoccer/mame.lua` runs a script's
  `PLAN` (presses, snapshots, stop) frame by frame.
- `node tools/mdsoccer/build_codes.mjs` writes `mdsoccer_codes.json`.
