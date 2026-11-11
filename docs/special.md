# Downtown Special: Kunio-kun no Jidaigeki da yo Zenin Shuugou! (Famicom, 1991): hidden modes

From the cart's code (`tools/m6502.py --mmc3`, listing traced from two random-pad runs in Mesen). Prior art: a
published article on the game, in `res/`. The two codes are **Known**; what is added here is how they are tested.

| Dump | MD5 | Check |
|---|---|---|
| Downtown Special - Kunio-kun no Jidaigeki Da yo Zenin Shuugou! (Japan) | `244ea67ed19e870081491ebb00aa4d03` | `$BE80`, bank 5 |

The game saves to battery, so it has no password. Its Game Mode screen (Start during play) hides two modes.

| Mode | On the Game Mode screen, with the cursor on the row of the two characters |
|---|---|
| The computer plays your character | hold B + Down, press Start |
| The enemies can be played from controllers 3 and 4 | hold B + Left or B + Right, press Start |

- The check runs when A, B or Start is pressed with the cursor on the third row (`$88` = 2). It ORs controller 1's
  held and newly pressed buttons and compares the result with three values: `$54` (B, Start, Down), `$52` (B, Start,
  Left) and `$51` (B, Start, Right). **It is an exact compare**: any other button held at the same time, A included,
  and nothing happens.
- **What B + Down does** (added here): the first two rows of the screen are the modes, `1P と COM` and `1P と 2P`, and
  the row of the two characters is a third row that cannot normally be confirmed: A, B or Start there goes back
  to waiting unless the pad matches one of the three values. With B + Start + Down the screen closes with the
  cursor still on that row, and the row number picks the mode's settings from three small tables at `$BE38`. The
  two bytes that say who runs each character, `$76AF` and `$76B0`, come out as `$00`/`$80` for `1P と COM`,
  `$00`/`$00` for `1P と 2P` and **`$80`/`$80` for the third row: both characters marked as the computer's**.
- Left and Right do the same thing: both lower `$7834` by one (0 to `$FF`), put the cursor on the second row and
  play sound `$3C`. Down plays sound `$2E` and leaves the cursor where it is.
- `$7834` is what the controller routine looks at (`$FE52`): while it is 0, controllers 3 and 4 are folded into
  controllers 1 and 2; once it is negative they are kept apart, which is what lets them steer someone else. The
  Game Mode screen sets it back to 0 each time it opens (`$BDCF`).

Entered with the pad in Mesen: the cursor is on the second row, Down is pressed and kept held (it moves the cursor to
the third), then B, then Start. For B + Left, `$7834` went from 0 to `$FF`. For B + Down, `$76AF` and `$76B0` both
read `$80` afterwards and stayed there (`tools/special/mode.lua`); after a normal start they read `$00` and `$80`.
**The computer was still not seen playing**: the opening town has no enemies, the two characters stood still for
25 seconds with no input, controller 1 still walked them about, and in versus mode (Right on the same screen)
they did not attack each other. So the flags are confirmed and the play itself is the prior art's word. No other held combination or typed sequence turned up in a scan of the code
that ran (`tools/rcr/padscan.py` on the listing, 25 places that test more than one button, the rest of them moves).
