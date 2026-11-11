# Super Dodge Ball / Nekketsu Koukou Dodgeball-bu (NES / Famicom, 1988): what was looked at

From the cart's code (`tools/m6502.py`, listing traced from two random-pad runs in Mesen). Prior art: the GameFAQs
codes page and a published article on the game, in `res/`.

| Dump | MD5 |
|---|---|
| Super Dodge Ball (USA) | `f8b41a9c3444061b148fe948685b7138` |

No password, no save.

- **Game Genie `GEUOLZZA`** (**Known**): Bean Ball for 3 and 4 players, as in the Japanese cart. It decodes to
  address `$92BB`, value `$04`, compare `$02`, and the US cart has `CMP #$02` there (bank 4, `$92B9`: the count of
  choices on that menu), so the code matches the cart. Not run here.
- **No hidden button code was found.** `tools/rcr/padscan.py` on the listing (41,597 bytes of code reached) shows
  six places that test the pads against a constant or a table, and all six are the controller routine itself. The
  runs were a random pad for about eight minutes of play in all, so code that only an untaken path leads to was not
  scanned.
- The debug byte at `$FFF6` that two other Technos carts test is not read by this one.

Not looked at: the microphone easter eggs the prior art describes, unused graphics and music.
