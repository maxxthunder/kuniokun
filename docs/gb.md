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

## Kin Medal: pause, then Down + A + Select (★ New)

**While two computer teams are competing late in an event, pause with Start and hold Down + A + Select: the race
ends at once and the event's medal ceremony (メダル授与式) comes up** (`img/kinmedal/skip.png`). It saves watching a
race the player has no part in.

Done with the pad in Mesen (`tools/gb/kinmedal_skip.lua`): a normal one-player game against three computer teams,
the 400 m hurdles played to its sixth pairing (two computer teams, `$C10C` = 5, `$C0B0`/`$C0B1` = `$81`/`$84`),
Start, then the three buttons. The check passed on the first frame they were held, `$C4C3` became 2, and the state
bytes `$C000`/`$C001` went from `$01`/`$05` to `$00`/`$10` and on to `$00`/`$0F`, the ceremony. The same ceremony
stood ten seconds later.

How it works:

- Every event is a list of steps picked by `$C001`, and step 5 is the pause: Start puts the event there (the step
  it came from is kept in `$C002`) and Start again puts it back (`$0AB9`). Nothing on screen says the game is paused.
- Three events call the check `$16CC` from their pause step (`$14C6`, `$1BAF`, `$1D81`: the events with `$C000` = 1,
  4 and 5: the hurdles, the judo and the high dive). That is why it never ran in earlier tries here: they never paused.
- The check passes when `$C10C` is 5 or more (it counts the pairings done in the event: bank 11, `$4C37`, `$4CB5`),
  `$C0B0` and `$C0B1` both have bit 7 set (the two sides of the pairing are computer teams: with the player's team
  racing it read `$00`), and the held buttons (`$C01A`) are exactly `$58`, Down + A + Select.
- It then writes 2 to `$C4C3` and the event goes to state `$00`/`$10`.

**What it skips.** The same race left alone ran 4,752 frames more (79 seconds) and then went the same way: state
`$00`/`$10`, the ceremony at `$00`/`$0F`, the medals handed out, and the team screen and the shop before the next
event. So the ceremony is the event's own, and the code only cuts the race short. In the hurdles `$C10C` reaches 5
only for the sixth and last pairing, so there it works on one race.

**The judo too.** A ショート game starts at the event picked from the list and runs on to the last one, so the
later events can be reached without the ones before (`tools/gb/kinmedal_short.lua`). Started at the fifth entry,
はちゃめちゃ柔道 (`$C000` = 4), the pairings shown were 0, 3, 4 and 5, and the last was two computer teams
(`$C0B0`/`$C0B1` = `$83`/`$84`). Start a few seconds into the bout put it in step 5, the check ran for the first time,
passed with the three buttons held, and the state went to `$00`/`$10` as in the hurdles. A second game gave the
same with `$81`/`$84`. Start pressed during the bout's opening did not pause it.

**The third event with the check gave no chance to use it.** カチ争奪高飛び込み, the third entry, is `$C000` = 5.
In three distinct games there (the default, and two with the cursor moved on the team screen first; four more runs
with a different start delay came out identical to the default) the pairings logged were numbers 0, 3 and 5, each
with the player's team in it (`$C0B0` = `$00`), so the sixth pairing was never between two computer teams and the
check did not come up. Not confirmed: that the cursor moves picked another team (no screenshot was taken), and
what the game does at pairings 1, 2 and 4, which the log does not show because it only prints while an event is in
its step 2. The fourth entry, ビル越え棒幅飛び, is `$C000` = 2 and has no check, like the hammer-throw golf
(`$C000` = 3).

**Menus, for the record.** The mode menu is `$C000` = 7 and takes no input until its prompt is up; the team screens
are 9 and 8; the town before each later event is 6, with やめる at the bottom to leave.

Not checked: what the cut race or bout is scored as (`$C4C3` = 2 may be what decides it).

## Tools

- `python tools/gb/padscan.py <rom.gb> <pad address ...>`: the scan. With no address it guesses the pad bytes from
  the joypad routine, which lists far too many: give it the address from `padbyte.lua`.
- `tools/gb/run.sh tools/gb/padbyte.lua <game>`: prints the address of the held-buttons byte.
- `tools/gb/run.sh tools/gb/kinmedal_skip.lua kiroku`: the Kin Medal skip, played with the pad.
- `tools/gb/run.sh tools/gb/kinmedal_short.lua kiroku`: the same in a Short game, in the judo.
