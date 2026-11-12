# Downtown Nekketsu Koushinkyoku: Soreyuke Daiundoukai (Famicom, 1990): a watch mode and the debug byte

From the cart's code (`tools/m6502.py --mmc3`) and Mesen 2 runs (`tools/march/run.sh`). Prior art: a published
article on the game, in `res/`. Everything here is **Known** unless marked ★.

| Dump | MD5 |
|---|---|
| Downtown - Nekketsu Koushinkyoku - Soreyuke Daiundoukai (Japan) | `0ab372e718c612812855d10ddc08057f` |

No password.

## Watch mode (★ New)

Hold Select and Up, and nothing else, on the title screen for its first nine seconds, then start a one-player
game: the computer plays your team in the events as well (`img/march/watch.png`). The menus between events still
wait for the pad.

- The title's loop (`$ED5F`) leaves on A, B or Start. When bit 1 of `$07FE` clears, 514 frames after the title comes
  up (most likely its tune ending; not checked by ear), it compares pad 1's held buttons (`$CB`) with `$28`, Select +
  Up exactly, and sets `$0707` to `$80`. The buttons only have to be down at that moment.
- Setting up an event (`$D9BC`, bank 14) clears the computer flag `$044C` + n for the teams with a player and sets
  it for the rest. With `$0707` set and one player (`$04FC` = 0) it sets team 1's as well.
- Entered with the pad in Mesen: `$0707` became `$80`, and the whole cross country ran with no input: the player's
  team came second, with 100 points. Without the code Kunio stood at the start. With the code and Left held all
  through, the picture forty seconds in was the same as with nothing held, so the pad is not read for the team.
  Only the first event was watched; the game then waited at the choice of runner for the next one.
- Pressing A, B or Start in those nine seconds leaves the title without the check. `$0707` is cleared only at
  power-on (`$EA06`, called once from `$E865`; it ran at frame 5 and not again), so the mode stays until reset.

## The debug byte

Byte `$FFF6` of the last bank is 0 and is tested in two places.

| Bit | Game Genie | What it does | Checked |
|---|---|---|---|
| 5 (`$20`) | `AXNYVYAA` | a row of numbers at the top right during an event (`$806F`, bank 12) | set in the ROM in Mesen: the numbers are there (`img/march/debug_display.png`) |
| 7 (`$80`) | `EENYVYAA` | during an event, hold Select and press A to skip to the next place or B to skip the fight (`$F0C4`) | set in the ROM in Mesen and both pressed in the cross country (`img/march/debug_skip.png`): A put the player a stretch further on in first place, B ended the event and went to the results |

- ★ The published code for the second one, `EKNYVYAA`, sets bits 7 and 6. The game only tests bit 7 (`$F0C7` is a
  plain sign test), so `EENYVYAA` is enough by the code.
- The routine reads pad 1 only: Select held (`$0708`) and A or B newly pressed (`$0709`). Unless Down is pressed with
  the button, or `$04FC` is set, it also writes `$FF` to `$0559` and 7 to `$055D`. B sets bit 1 of `$DB`, A sets bit 0 and
  writes the places 0-3 to `$0507`-`$050A`.
- ★ It does nothing while the game is paused: Start sets bit 7 of `$DB` and the loop that calls `$F0C4` (`$E8D7`)
  stops running. An earlier attempt here failed for that reason (one Start too many on the way in).
- ★ The same byte is tested, with other meanings, in Nintendo World Cup / Soccer Hen (see `nwc.md`). None of the
  other Kunio carts in `roms/` reads it.

## What was looked at

Two coverage runs (random pad, 100,000 frames each; 39,031 bytes ran as code, a count that also holds the debug
skip runs made before them, since Mesen kept its log between runs then) and `tools/rcr/padscan.py` over the
listing: 28 places test pad bytes `$CB`-`$D2` (held and newly pressed, four pads) against a constant. All but two
are the controls of the events and menus; the two are the watch mode and the debug skip above. Not looked at:
unused text and graphics, and code the runs did not reach.

## Tools

- `tools/march/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `tools/emu/cov_generic.lua`: the coverage run. `tools/rcr/padscan.py <listing> CB CC CD CE CF D0 D1 D2 0708 0709`: the pad tests.
