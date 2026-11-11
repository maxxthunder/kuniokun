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
  ★ **No caller of the routine was found: it looks like all that is left of the menu.** An earlier
  note here said `$F78D` in the last bank calls the routine. That was wrong: `$F78D` switches to banks 0 and 1 and
  calls `$8003` there, which is another routine. Looked at again:
  - the routine is entry `$8003` of bank 2's jump table, and `JSR $8003` appears once in the whole ROM, in that
    `$F78D` stub for bank 0. No `JMP $8003`, and no other reference to `$84FF`. The bytes `02 80` or `03 80` turn up
    four more times (banks 1, 4 and 8), each inside a run of data, not a pointer table. How the rest of bank 2's
    table is called was not worked out, so a call through a computed address is not ruled out;
  - the entry number `$0631` is read only by this routine and written in three places (`$B487`, `$B626`, `$D78C`),
    each time with 0;
  - the routine sets only the low byte of the text's screen address (`$05DF` = `$6D`); the caller that would set the
    high byte is not there;
  - Mesen's code log has never marked the routine as run, in any of the runs here.
  The Japanese cart is the same: the routine at `$84F0`, `$0631` only ever set to 0, and a stub at `$F60C` in the
  last bank that would call it (banks 2 and 3, `$8003`) which nothing calls.
- The debug byte at `$FFF6` that two other Technos carts test is not read by this one.
- No hidden button code was found: five random-pad runs, three of them pressing through the menus into the
  events, reached 25,399 bytes of code, and the fourteen places that test more than one button are all menus and
  moves (`tools/rcr/padscan.py`).
