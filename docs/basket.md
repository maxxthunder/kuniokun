# Nekketsu! Street Basket: Ganbare Dunk Heroes (Famicom, 1993): the story password

Everything here comes from the cart's code (`tools/m6502.py --mmc3`) and from Mesen 2 runs (`tools/basket/run.sh`).
No prior art on this password was found in `res/`, so everything below is marked ★ **New**.

| Dump | MD5 | Password code |
|---|---|---|
| Nekketsu! Street Basket - Ganbare Dunk Heroes (Japan) | `d6dfee1e186d396fada5c80bc1993ff4` | encoder `$BECD`, decoder `$BF52`, bank 3 |

## Where it is

- **Shown** on the story's map screen, bottom right: six digits, 0-9 and A-F.
- **Typed** from Password on the mode menu. Up and Down change a digit, Left and Right move, A moves on and enters the
  password from the last digit, B goes back (`$A5D7`, bank 7; digits in `$03CB-$03D0`, position `$03D1`).

## What it holds (★ New)

The six digits are three bytes.

| Byte | Holds |
|---|---|
| 1 | bits 1-7: the away games won, one flag per opponent (`$06D2`). Bit 0: two players (`$058D`) |
| 2 | the home games won, one flag per opponent (`$06D3`) |
| 3 | low digit: the prize list, 0-15 (`$06D4`). High digit: the check |

The check is away flags + home flags + prize list + the player bit, AND 15 (`$BF89`).

The flags, lowest bit first: New York, San Francisco, Texas, US Navy, Hawaii, Las Vegas, Florida (map slot to stage at
`$82BE`, stage to flag at `$84C1`; the names read off the map).

- ★ **The story is away, then home.** With as many away wins as home wins the map asks where to go, and the away
  flags block the places already won; with one more away win it asks whom to invite, and the home flags do
  (`$80CB`, bank 6). The decoder counts the flags in both sets and refuses a password unless the away set has the same
  number as the home set or one more (`$BFC5`).
- ★ **Also refused**: a wrong check, bit 7 of the second byte, and both sets full, which is the finished story
  (`$BF9E`). A refused password buzzes and stays on the screen, with the fields set to 0.
- ★ **The prize list.** A new story picks a random number 0-3 (`$A205`, bank 7) and keeps it for the whole game: it
  chooses one of four lists at `$FF99`, each with two prizes per opponent, and a loaded password rebuilds what you
  have won from the flags and that list (`$A8C1`). So a new story has four passwords: `000000`, `000011`, `000022`
  and `000033`.
- ★ **Prize lists 4 to 15** fit in the digit and pass the check, but the table has four entries, so they read what
  follows it. `02000F` was typed and accepted; what those lists hand out was not looked at.

## Checks

- `node tools/basket/test_password.mjs`: the stage tables against the ROM, round trips, the fixed cases.
- 300 passwords (random digits, right check with random flags, and valid ones) put into the entry screen in Mesen and
  the loaded fields read back: 159 accepted, 0 mismatches with `password.mjs` (`tools/basket/fuzz.lua`, `fuzz.mjs`).
- 28 passwords typed with the pad through to the map, among them one win flag at a time to fix the order of the
  opponents (`img/basket/new.png`, `img/basket/one.png`, `img/basket/last.png`).

Not looked at: what each prize is, and the game after the last match.

## Tools

- `tools/basket/password.mjs`: `encode({ first, second, value, players })`, `decode(code)`, `STAGES`.
- `tools/basket/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `node tools/basket/fuzz.mjs gen 300` makes the list for `fuzz.lua`; `fuzz.mjs check out.txt` compares.
