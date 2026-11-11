# Kunio-kun no Nekketsu Soccer League (Famicom, 1993): the league password

Everything here comes from the cart's code (`tools/m6502.py --mmc3`) and from Mesen 2 runs (`tools/league/run.sh`).
No prior art on this password was found in `res/`, so everything below is marked ★ **New**.

| Dump | MD5 | Password code |
|---|---|---|
| Kunio-kun no Nekketsu Soccer League (Japan) | `54947cb5718ba8579e0c3a0a731f60e4` | encoder `$B8A5`, decoder `$B913`, bank 11 |

## Where it is

- **Shown** on the league screen (Nekketsu League), under the record line: ten hex digits as `XXX XXX XXXX`.
- **Typed** on the mode menu: choose Nekketsu League and 1P or 2P, and the cursor drops to the digits. Up and Down
  change a digit, Left and Right move, A goes on to the difficulty (`$8540`; digits in `$046E-$0477`, position
  `$05CA`).

## What it holds (★ New)

Forty bits:

| Digits | Holds |
|---|---|
| 1-6 | the wins against each of the twelve teams, 0-3 each, two teams per digit (the first in bits 0-1) |
| 7-8 | the points, 0-255, high digit first (`$0555`) |
| 9 | bits 2-3: the key, 0-3. Bits 0-1: the low two bits of the check |
| 10 | the high four bits of the check |

The check is digits 1-8 added up, AND 63 (`$B98D`). Then digits 1-8 each have a key byte added (`$B9A1`), digit 10 has
the second key byte added, and digit 9 is left as it is.

Teams in password order: Korea, Mongolia, Thailand, Guinea, Senegal, Cameroon, Germany, England, Italy, Brazil,
Argentina, Mexico (each one's stars checked on the league screen).

- ★ **Four passwords for every record.** The key comes from the random number routine each time the password is drawn
  (`$B8F8`), so the same league shows any of four spellings. A new league is `DD5 9FA A80D`, `9EA D95 054E`,
  `093 5CD A589` or `049 B03 DDC4`.
- ★ **The key table is the program itself.** The key bytes are read from `$B9C4 + key*8 + n`, and `$B9C4` is not a
  table: it is the first 32 bytes of the routine that follows the password code (`LDA $052D / AND #$0F / LSR / LSR ...`).
  Only the low four bits of each byte matter.
- ★ **Losses and draws are forgotten.** In play each team's byte (`$053E-$0549`) counts the matches played in its low
  bits and gets one mark per win in its top three bits. The encoder counts only the marks (`$B8B2`), and the decoder
  sets the matches played to the number of wins (`$B968`). So a team you lost to or drew with comes back unplayed, and
  the losses count (`$0557`) returns to 0. The wins total (`$0558`) is rebuilt by adding the twelve up.
- ★ **The difficulty is not in the password**: it is chosen again after typing.
- ★ **A wrong password is not refused.** The decoder returns before setting anything and the menu goes on: a new
  league starts with no message. One ten-digit number in 64 passes the check.

## The Technos Japan Cup from a password (★ New)

After each match `$B2C0` looks at the points and the wins:

| Points | Wins | What happens | Typed in Mesen |
|---|---|---|---|
| 70 or more | 36 | straight to the Technos Japan Cup | `CC4 8E9 EE06` (36 wins, 70 points) |
| 70 or more | 16-35 | the question: you have earned a place, enter? | `CCC 9FA EE38` (16 wins, 70 points) |
| 70 or more | 15 or fewer | the league goes on | `CC8 9FA EE37` (15 wins, 70 points) |
| under 70 | any | the league goes on | `CCC 9FA ED28` (16 wins, 69 points) |

The same check runs when a password is loaded, so a password can open the cup at once.

- The cup's draw is one of three, by points: under 90, 90 to 119, 120 and up (`$B50E`). Typed with 36 wins and 70,
  90 and 120 points: three different brackets.
- `CC4 8E9 ED35` is 36 wins with 69 points, which play cannot reach (a win is worth at least two points): the league
  screen comes up with every team at three stars. Not played on from there.
- A win is worth 2 points, plus the difficulty (0-2), plus a bonus for the team from the table at `$B46C` (`$B430`).

## Checks

- `node tools/league/test_password.mjs`: the key bytes against the ROM, 20,000 round trips, the fixed cases.
- 300 passwords (half random digits, half valid) put into the menu in Mesen and the loaded record read back:
  150 valid, 0 mismatches with `password.mjs` (`tools/league/fuzz.lua`, `fuzz.mjs`).
- 15 passwords typed with the pad, one with a single win for each team to fix the team order
  (`tools/league/test_codes.lua`; `img/league/league.png`, `img/league/cup.png`, `img/league/offer.png`).

## Tools

- `tools/league/password.mjs`: `encode({ wins, points }, key)`, `decode(code)`, `show(code)`.
- `tools/league/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `node tools/league/fuzz.mjs gen 300` makes the list for `fuzz.lua`; `fuzz.mjs check out.txt` compares.
