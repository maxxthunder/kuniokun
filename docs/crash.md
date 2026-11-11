# Crash 'n the Boys: Street Challenge / Bikkuri Nekketsu Shinkiroku (NES / Famicom, 1992): what was looked at

From the cart's code (`tools/m6502.py --mmc3`). Prior art: a published article on the game, in `res/`.

| Dump | MD5 |
|---|---|
| Crash 'n' the Boys - Street Challenge (USA) | `83123c406816e2e370aec254e020411e` |

No password, no save.

- **The debug menu's labels** (**Known**) are in bank 2: twelve eight-letter names behind a pointer table at `$8523`:
  `400M`, `BOU`, `JUMP`, `HAMMER`, `JUDO`, `SWIM`, a blank, `SHOP`, `PNO TEST`, `SND TEST`, `SYOKUSYU`, `BACKTEST`.
  Added here: the routine that uses them is at `$84FF`. It takes the entry number from `$0631` and copies the name to
  the text buffer at `$05E1`, and it is reached through the bank's own jump table (`$8003`).
  ★ It is not unreferenced: `$F78D` in the last bank calls that entry, and `$F78D` is called from eight places in
  bank 14. It did not run in 24,000 frames of menus and events, and its index `$0631` was only ever set to 0
  there, so what brings the names up is still not known. The Japanese cart has the same routine and table with the names in its own
  letter tiles.
- The debug byte at `$FFF6` that two other Technos carts test is not read by this one.
- No hidden button code was found: five random-pad runs, three of them pressing through the menus into the
  events, reached 25,399 bytes of code, and the fourteen places that test more than one button are all menus and
  moves (`tools/rcr/padscan.py`).
