# Downtown Nekketsu Koushinkyoku: Soreyuke Daiundoukai (Famicom, 1990): the debug byte

From the cart's code (`tools/m6502.py --mmc3`) and Mesen 2 runs (`tools/march/run.sh`). Prior art: a published
article on the game, in `res/`. Everything here is **Known** unless marked ★.

| Dump | MD5 |
|---|---|
| Downtown - Nekketsu Koushinkyoku - Soreyuke Daiundoukai (Japan) | `0ab372e718c612812855d10ddc08057f` |

No password. Byte `$FFF6` of the last bank is 0 and is tested in two places.

| Bit | Game Genie | What it does | Checked |
|---|---|---|---|
| 5 (`$20`) | `AXNYVYAA` | a row of numbers at the top right during an event (`$806F`, bank 12) | set in the ROM in Mesen: the numbers are there (`img/march/debug_display.png`) |
| 7 (`$80`) | `EENYVYAA` | during an event, hold Select and press A to skip to the next place or B to skip the fight (`$F0C4`) | read from the code. Set in Mesen and Select + A / Select + B pressed in the first event: the score bar came up and nothing else happened in twelve seconds, so not reproduced here |

- ★ The published code for the second one, `EKNYVYAA`, sets bits 7 and 6. The game only tests bit 7 (`$F0C7` is a
  plain sign test), so `EENYVYAA` is enough by the code.
- ★ The same byte is tested, with other meanings, in Nintendo World Cup / Soccer Hen (see `nwc.md`). None of the
  other Kunio carts in `roms/` reads it.

Not looked at: the rest of the cart.

## Tools

- `tools/march/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
