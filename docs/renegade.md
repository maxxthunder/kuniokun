# Renegade / Nekketsu Kouha Kunio-kun (NES / Famicom, 1987): level select

From the cart's code (`tools/m6502.py`) and Mesen 2 runs (`tools/renegade/run.sh`). Prior art: the GameFAQs codes page
and a published article on the game, in `res/`. Marks: ★ **New**, **Known**.

| Dump | MD5 | Level select |
|---|---|---|
| Renegade (USA) | `acf198e52f55418e4468405702b97558` | check `$D862`, table `$D8B6` (last bank) |
| Renegade (USA) (Beta) | `003b4e91d2f6542e8b0ab05a3fd06ae3` | the same bytes at the same place |
| Nekketsu Kouha Kunio-kun (Japan) | `9703e4f24dcb6660b1b2bdcfef8bb3d0` | the same check and table, at `$D99A` |

No password and no save. The cart has one hidden input, the level select (**Known**).

| Start at | Controller 2 holds | Controller 1 presses, then Start |
|---|---|---|
| Mission 2 | Left | Down, Up, Right, Up, Left, Up |
| Mission 3 | Down | Up, Down, Left, Down, Right, Down |
| Mission 4 | Up | Down, Down, Up, Up, Right, Left |

All three typed with two pads in Mesen on the US cart (`img/renegade/mission2.png`, `mission3.png`, `mission4.png`).

How it works (added here):

- `$D862` runs on the title menu. Controller 2 must hold exactly Left, Down or Up (`$F8` AND `$0F` = 2, 4 or 8). While
  it does, each new direction pressed on controller 1 is stored at `$04A6`, six at most (`$04A5` counts them).
- At the sixth the six are compared with the row of `$D8B6` for the direction controller 2 is holding. A match puts
  1, 2 or 3 in `$0700`, the mission to start at.
- ★ **You get one try.** The count stops at six and nothing on the menu clears it, so after six directions entered
  wrong (with controller 2 holding a direction) the code can no longer be entered until the title screen comes round
  again.
- ★ **There are only these three rows**: the table is 24 bytes, three rows of six buttons and two zeros. No fourth
  code is in the cart, and the beta has the same three.
- The directions on controller 1 still move the menu cursor while you enter the code.

Not looked at: the rest of the cart (no scan for unused code or data was run).

## Tools

- `tools/renegade/run.sh script.lua [us|beta|jp]`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `tools/renegade/test_codes.lua`: enters the three codes with two pads.
