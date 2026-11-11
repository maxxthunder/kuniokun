# Crash 'n the Boys: Street Challenge / Bikkuri Nekketsu Shinkiroku (NES / Famicom, 1992): what was looked at

From the cart's code (`tools/m6502.py --mmc3`). Prior art: a published article on the game, in `res/`.

| Dump | MD5 |
|---|---|
| Crash 'n' the Boys - Street Challenge (USA) | `83123c406816e2e370aec254e020411e` |

No password, no save.

- **The debug menu's labels** (**Known**) are in bank 2: twelve eight-letter names behind a pointer table at `$8523`:
  `400M`, `BOU`, `JUMP`, `HAMMER`, `JUDO`, `SWIM`, a blank, `SHOP`, `PNO TEST`, `SND TEST`, `SYOKUSYU`, `BACKTEST`.
  Added here: the routine that uses them is at `$84FF`. It takes the entry number from `$0631` and copies the name to
  the text buffer at `$05E1`, and it is reached through the bank's own jump table (`$8003`). Whether anything still
  calls that entry was not settled. The Japanese cart has the same routine and table with the names in its own
  letter tiles.
- The debug byte at `$FFF6` that two other Technos carts test is not read by this one.
- A scan for hidden button codes found nothing, but it means little here: the two random-pad runs never got past
  the team select screen, so only 13,275 bytes of code were reached.
