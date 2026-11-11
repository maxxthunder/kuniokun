# The Kunio-kun Game Boy games: what was looked at

Seven games (nine carts with the two foreign ones). Only the soccer game has passwords: see [gbsoccer.md](gbsoccer.md).
No prior art on any of them is in `res/`.

## A scan for hidden button combinations

`tools/gb/padscan.py` looks through a ROM's bytes for the shape a held combination takes: the byte that holds the
buttons is loaded and compared with a value of two or more buttons. The byte and its layout were found for each game
in Mesen (`tools/gb/padbyte.lua`: Left and then Up are held, and the address that follows them is printed). Only that
one byte was scanned for each game.

| Game | Held buttons at | Compared with |
|---|---|---|
| Nekketsu Kouha Kunio-kun: Bangai Rantou Hen (Japan) | `$C903` | A + B (one place) |
| Double Dragon II (USA, Europe) | `$C903` | A + B (one place) |
| Nekketsu Koukou Soccer-bu: World Cup Hen (Japan) | `$C3E8` | A + B (three places) |
| Nintendo World Cup (USA, Europe) | `$C3E8` | A + B (three places) |
| Nekketsu Koukou Dodgeball-bu: Kyouteki! Dodge Soldier no Maki (Japan) | `$C3DF` | A + B (two places) |
| Downtown Nekketsu Koushinkyoku: Dokodemo Daiundoukai (Japan) | `$C58B` | A + B (one place) |
| Downtown Special (Japan) | `$C83E` | A + B (four places), A + B + Down, B + Up, all in bank 1 |
| Nekketsu! Beach Volley da yo Kunio-kun (Japan) | `$D194`, `$D196` | nothing |
| Bikkuri Nekketsu Shinkiroku: Dokodemo Kin Medal (Japan) | `$C01A`, `$C042` | A + B + Select + Start (`$05D3`), and **Down + A + Select** (below) |

Eight of the nine keep A in bit 0 and Down in bit 7. Kin Medal is the other way round: Right `$01`, Left `$02`,
Up `$04`, Down `$08`, A `$10`, B `$20`, Select `$40`, Start `$80` (each held in Mesen and read from `$C01A`).

**What this does not cover.** It is a scan of byte patterns for one shape of test on one byte. A code typed as a
sequence, a combination tested through a table or a register, or one read from the newly-pressed byte would not
show, and none of the places listed was followed to see what it does, apart from the one below. So "nothing" means
no held combination of the plain kind, not that the game has no secrets.

## Kin Medal: Down + A + Select (★ New, from the code only)

`$16CC` (bank 0) is called from three places (`$14C6`, `$1BAF`, `$1D81`). It succeeds when all three of these hold:

- `$C10C` is 5 or more. `$C10C` is a counter that the contest code in bank 11 adds one to after each pairing
  (`$4C37`, `$4CB5`);
- `$C0B0` and `$C0B1` both have bit 7 set. They are the two entries of the current pairing, copied out of a list at
  `$C100` (`$4BE7`, `$4C3D`, `$4C7B`, `$4CBB`). What bit 7 of an entry means was not found;
- the held buttons (`$C01A`) are **exactly `$58`: Down + A + Select** and nothing else.

When it succeeds it writes 2 to `$C4C3`, and each of the three callers then sets the state bytes `$C000`/`$C001` to
`$00`/`$10` instead of carrying on.

**The first two conditions do come up in play.** In a normal game with one player and three computer teams, the
first event (the 400 m hurdles) ran six pairings: `$C10C` went from 0 to 5, `$C0B0` read `$00` while the player's
team was racing and `$83` and then `$81` for the fifth and sixth pairings, which were races between two computer
teams shown on screen (Gouda against Johnny). So bit 7 marks a computer team, and the check is for **a race
between two computer teams, late in the event, with Down + A + Select held**: it looks like a way to cut short a
race the player is only watching.

**It was still not seen working.** The hurdles do not call `$16CC` at all (it never ran in that event), so the
three callers belong to other events, and the scripted play here did not get past the first one: about forty
minutes of game time went into the shop that opens before the second event.

## Tools

- `python tools/gb/padscan.py <rom.gb> <pad address ...>`: the scan. With no address it guesses the pad bytes from
  the joypad routine, which lists far too many: give it the address from `padbyte.lua`.
- `tools/gb/run.sh tools/gb/padbyte.lua <game>`: prints the address of the held-buttons byte.
