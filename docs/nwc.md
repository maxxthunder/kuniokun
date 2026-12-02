# Nintendo World Cup / Nekketsu Koukou Dodgeball-bu: Soccer Hen (NES / Famicom, 1990): passwords

Everything here comes from the carts' code (`tools/m6502.py --mmc3`) and from Mesen 2 runs (`tools/nwc/run.sh`).
Prior art: the GameFAQs codes page and a published article on the game, in `res/`. Marks: ★ **New**, **Known**
(prior art has it; the mechanism is added here).

| Dump | MD5 | Password check |
|---|---|---|
| Nintendo World Cup (USA) | `44c6fa0f2b5f8435bdbb874a8761f526` | `$B044`, bank 7; table `$B082` |
| Nintendo World Cup (USA) (Rev 1) | `e8bd33492d07e719c27749df6e88e290` | the same bytes at the same place |
| Nintendo World Cup (Europe) | `ebd244bbcd3582d9769ee704b22da9df` | the same |
| Nintendo World Cup (Europe) (Rev 1) | `cc5cf2d585f863b07f89973e3abdce5d` | the same |
| Nintendo World Cup (Europe) (Rev 2) | `073149a92826dda543de58bda83944bb` | the same |
| Nekketsu Koukou Dodgeball-bu - Soccer Hen (Japan) | `7cdf147bc6ae6ca0dbdd5564b9a02f55` | `$A840`, bank 7; table `$A872` |

## The password

The PASSWORD prompt comes up when Tournament Mode is chosen on the title screen. There is no arithmetic in it: the
game compares the digits with a table of twelve rows, one per match, and the row number becomes the match.

| Match | Japan | USA / Europe | | Match | Japan | USA / Europe |
|---|---|---|---|---|---|---|
| 1 | `0000` | `000` + team | | 7 | `1115` | `115` + team |
| 2 | `0103` | `103` + team | | 8 | `0424` | `424` + team |
| 3 | `0307` | `307` + team | | 9 | `0626` | `626` + team |
| 4 | `1015` | `015` + team | | 10 | `0602` | `602` + team |
| 5 | `1220` | `220` + team | | 11 | `0223` | `223` + team |
| 6 | `0721` | `721` + team | | 12 (final) | `1128` | `128` + team |

- **Japan: four digits**, all four compared (`$A846-$A85D`, digits in `$F1-$F4`). The match goes to `$FF`.
- **USA / Europe: five digits** in `$2C-$30`. The first three are compared with the **same table read from one byte
  further on** (★ New): the rows are still four bytes, so the US check sees digits 2-4 of each Japanese row and the
  Japanese first digit sits unused in front. A US password is the Japanese one without its first digit, plus a team.
  The match goes to `$0106`.
- **The team** is the last two digits, 00-12 in the order of the Choose your team screen: 00 U.S.A., 01 Holland,
  02 Japan, 03 France, 04 Cameroon, 05 Russia, 06 Mexico, 07 England, 08 Spain, 09 Brazil, 10 W. Germany,
  11 Argentina, 12 Italy (`$0514`). The Japanese game has one team, so no team digits.
- No match in the table: no error, the game simply starts at match 1.

### What the check lets through (★ New)

| Input | What happens | Checked |
|---|---|---|
| a fourth digit of 2-9 | counts as 1: `$B068` only asks whether it is zero. `62691` is `62611` (match 9, Argentina) | typed in Mesen, all five carts |
| a team of 13-19 | becomes 00, U.S.A. (`$B071`) | typed: `12813` is the final as U.S.A. |
| `00000` | a valid password for match 1 (it sets the continue flag, `$E7` bit 3) | typed |
| a different team on the next screen | the team digits only put the cursor on that team: Choose your team still comes up, and picking another team plays the same match with it | typed: `62611`, cursor moved down, started the 9th match as Italy |

So 1,200 of the 100,000 five-digit numbers work, 100 for each match.

Typed with the pad in Mesen on all five US and European carts (nine passwords each, the match and team read back
from RAM; `img/nwc/match9_argentina.png`, `img/nwc/final_usa.png`) and on the Japanese cart (seven passwords;
`img/nwc/jp_match12.png`).

## The debug byte (★ New)

Byte `$FFF6` of the last bank is 0 in all six carts, and the game tests its bits in nine places (ten in the Japanese
cart). Prior art describes the same byte in a later Technos game; nothing was found on it for this one. Each bit was
set in the ROM image in Mesen (`tools/nwc/debug.lua`); the Game Genie codes are worked out from the address and were
not typed into a Game Genie.

| Bit | Game Genie | What it does | Checked |
|---|---|---|---|
| 7 (`$80`) | `EENYVYAA` | **In a match, hold Select and press A: the match ends at once as a 1-0 win**, with the next password (`$F2B3`). **Select + B: straight to half time.** | pressed on controller 1 in Mesen, US and Japanese carts (`img/nwc/debug_win.png`, `img/nwc/debug_half.png`) |
| 7 (`$80`) | | **Match select**: in a one-player tournament, on the "THE 1st MATCH" screen, **A on controller 2** steps to the next match, up to the final, and that match is then played (`$E899` reads `$DB`, controller 2's new presses; a second copy at `$ECF5` reads `$DD`, controller 4's) | A pressed on a second pad in Mesen: the match number went from 0 to 11 one press at a time, and the screen from THE 1st MATCH to THE FINAL MATCH (`img/nwc/debug_final.png`). With the empty settings file used here Mesen had nothing in port 2, which is why earlier tries saw no press; the setting is in `tools/nwc/debug.lua`. Before that the press was written into controller 2's byte as the game read its pads, and the final was then played; the same press written into controller 3's or 4's byte did nothing |
| 0 (`$01`) | `PENYVYAA` | the title menu offers VS Match Mode for 2 players only, and the match clock read 1:28 where it normally reads 3:57 | booted and played into a match (`img/nwc/debug_bit0.png`) |
| 1 (`$02`) | `ZENYVYAA` | the whole picture is drawn in grey: every frame's interrupt calls `$EAE3` | booted (`img/nwc/debug_grey.png`) |
| 3 (`$08`) | `AENYVYAE` | the screen stays black: at start-up `$E4DE` calls `$EB12` and then leaves the normal path | booted; nothing more seen |
| 6 (`$40`) | `AKNYVYAA` | a B press on controller 2 flips bit 7 of `$0717` (`$EF4C`), and the screen that routine draws (`$EEDF`) waits for as long as the bit is set: a pause for one screen | read from the code only. The routine never ran here: not at the title, the match screens, a match or the result |

Select + Start is tested as well (`$F2CB`, it sets bit 1 of `$E8`), but Start pauses the game first and nothing came
of it here.

A further check in bank 6 (`$881A`, 8 KB banks) runs every few frames during a match with bit 7 set. It wants Select
newly pressed in `$DC` and, on the same frame, A, B, Right or Left newly pressed on controller 2, and then writes
`$80`, `$81`, `$82` or `$83` to `$0531`. `$DC` is not controller 1 (Select held there left it 0); the match's pad
routine fills it from the second data line of port 1, which is a third controller on a Famicom. With the two
presses written into those bytes in midfield, `$0531` took each of the four values and was cleared again
(`$8813`), and nothing showed on screen. The game sets `$0531` to `$80` by itself during play, so these
are four of its own match events started by hand; which ones was not worked out.

## Match length (Known)

Hold Select as the game starts and press A once for each minute a half should last (the saved cheats page has it).
On the US cart, Select held from power-on with two presses of A started the first match at 1:58, not 3:57; Select
alone left it at 3:57 (`img/nwc/time2.png`). The other carts and where the count is kept were not looked at.

## Tools

- `tools/nwc/password.mjs`: `encode(match, team)`, `encodeJP(match)`, `decode`, `decodeJP`.
- `node tools/nwc/test_password.mjs`: reads the table out of each ROM in `roms/` and checks the codec against it.
- `tools/nwc/run.sh script.lua [us|us1|eu|eu1|eu2|jp]`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set);
  `tools/nwc/test_codes.lua` and `test_codes_jp.lua` type a list of passwords; `tools/nwc/debug.lua` sets the debug byte.
