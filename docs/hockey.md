# Ike Ike! Nekketsu Hockey-bu: Subette Koronde Dairantou (Famicom, 1992): passwords

Everything here comes from the cart's code (`tools/m6502.py --mmc3`) and from Mesen 2 runs (`tools/hockey/run.sh`).
Prior art: the GameFAQs codes page and a published article on the game, in `res/`. Marks: ★ **New**, **Known**
(prior art has it; the mechanism is added here).

| Dump | MD5 | Password check |
|---|---|---|
| Ike Ike! Nekketsu Hockey-bu - Subette Koronde Dairantou (Japan) | `26d654a0c0e658ac7728adf2f3f50899` | `$EAC8`, last bank; table `$EB18` |

## The password

Choosing the scenario on the mode menu opens a second menu with a four-digit number under the 1P / 2P choice. Up and
Down change the blinking digit, Left and Right move along it (`$EA4A`; digits in `$04FE-$0501`, position in `$0454`).
Start begins the scenario.

There is no arithmetic: `$EAC8` compares the four digits with a table of twelve rows at `$EB18`, and the number of the
matching row goes to `$04C2`.

| Row | Password | What it starts | |
|---|---|---|---|
| 1 | `1323` | game 1, against Nekketsu Hockey Club | ★ New |
| 2 | `2437` | game 2, against Nekketsu Kendo Club | Known |
| 3 | `6088` | game 3, against Nekketsu Baseball Club | Known |
| 4 | `4994` | game 4, against Yurigaoka Girls' High | Known |
| 5 | `6342` | game 5, against Hanazono American Football Club | Known |
| 6 | `7153` | game 6, against Tanibana Roller Team | Known |
| 7 | `8368` | game 7, against Shirogane Hockey Club | Known |
| 8 | `6562` | game 8, against Banba Hockey Club | Known |
| 9 | `0508` | game 9, against Shitennouji Hockey Club | Known |
| 10 | `9250` | game 10, against Daisetsuzan Hockey Club | Known |
| 11 | `7031` | the sound test: `$EAF4` sets the mode (`$04BD`) to 4 | Known |
| 12 | `4728` | the hard scenario: starts at game 2 and sets a flag at `$06C0` (`$EB7B`) | Known |

The opponents' names are read from each game's VS screen.

- ★ **`1323` is a password nobody needs.** Row 1 is game 1, which is also where the scenario starts with the number
  left at `0000`.
- ★ **A wrong password is not refused.** When no row matches, `$EAEB` sets the row to 0 and the scenario starts at
  game 1, with no message. So all 10,000 numbers start something, and twelve of them are in the table.
- Rows 11 and 12 are not games: for those two `$EB04` adds 1 to the row and uses it as the next step of the menu
  (`$04BC`), which is how the sound test and the hard scenario are reached.
- ★ **The sound test** (`7031`) has two rows: music `00`-`23` and effects `00`-`27`, 24 and 28 entries. Left and
  Right change the number and stop at each end, Up and Down change rows (stepped to the end of both rows in Mesen:
  `$0507` and `$0509` hold the two numbers).
- **What the hard scenario's flag does**, from the four places in bank 8 that read `$06C0`: `$8B92` fixes the
  player's team (`$04D7` = `$0C`), `$8F7E` and `$9033` skip the two steps that widen a choice after games 5 and 8,
  and `$8BCC` skips writing the password to the screen. That matches the prior art's description (the first game's
  teammates throughout, no extra uniforms, no passwords). Only the start was run here; the rest is read from the code.

All twelve were typed with the pad in Mesen, with `0000` and `1324` as wrong ones, and the row, mode and hard flag read
back from RAM (`img/hockey/9250.png`, `img/hockey/7031.png`, `img/hockey/4728.png`).

## Tools

- `tools/hockey/password.mjs`: `encode(row)`, `decode(code)`, the table and the opponents.
- `node tools/hockey/test_password.mjs`: reads the table out of the ROM in `roms/` and checks the codec against it.
- `tools/hockey/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set);
  `tools/hockey/test_codes.lua` types every password.
