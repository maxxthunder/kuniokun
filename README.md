# Kunio-kun Codes: NES / Famicom

Passwords and secrets for the Kunio-kun games (River City Ransom, Renegade, Super Dodge Ball, Nintendo World Cup,
Crash 'n the Boys and the Famicom originals), read from each game's own code and tested in emulators.

**Codes page and password generator:** `index.html` (built by `python tools/build_page.py` from
`tools/page_template.html`, `docs/*_codes.json` and `tools/*/password.mjs`; `node tools/check_page.mjs` checks it).

## The games

| Game | Year | Done | Notes |
|---|---|---|---|
| River City Ransom / Street Gangs | 1989 | password generator and checker, debug password, unused code and sounds, Game Genie | [docs/rcr.md](docs/rcr.md), [codes](docs/rcr_codes.json) |
| Downtown Nekketsu Monogatari (Japan) | 1989 | password generator and checker, the copy trick explained | [docs/dnm.md](docs/dnm.md), [codes](docs/dnm_codes.json) |
| Nintendo World Cup / Nekketsu Koukou Dodgeball-bu: Soccer Hen | 1990 | every password, all six carts | [docs/nwc.md](docs/nwc.md), [codes](docs/nwc_codes.json) |
| Nekketsu Kakutou Densetsu, Kunio-kun no Nekketsu Soccer League, Nekketsu! Street Basket, Ike Ike! Nekketsu Hockey-bu | | not yet: each has a password system | |
| Renegade, Super Dodge Ball, Crash 'n the Boys and the other Famicom games | | not yet | |

## River City Ransom highlights

- Every password is 33 characters holding eight stats, Stamina, Max Power, techniques, money, eight belongings and
  the boss flags. `tools/rcr/password.mjs` makes and reads them; it agrees with the game's own decoder on 600 random
  passwords run in Mesen.
- ★ The game shows 32 passwords for one state, but its decoder takes 64 keys, and the accent key works on every
  letter, not only A and B: a password with all 33 letters accented is accepted.
- ★ Boss flags from a password are only added, never cleared, and only player 1's password restores them.
- ★ An unused routine (hold A, press Select) that would skip to the next area is in all three carts.
- ★ 13 sound effects and a duplicate music entry have data but no request found; three spare controller readers
  are never called.

## Downtown Nekketsu Monogatari highlights

- The 17-kana password holds only the eight stats, Stamina and money; `tools/dnm/password.mjs` agrees with the game's
  decoder on 300 random passwords run in Mesen.
- The known "make your own password" trick (COPY, END, COPY, END) works because the kana are loaded undecoded: each
  stat is its kana's tile number AND `$3F`.
- ★ COPY drops the ゜ mark, so a password with ぱ ぴ ぷ ぺ ぽ in it changes when traded to the other player.
- ★ The five small vowels are on the keyboard but no password can use them.

## Nintendo World Cup highlights

- Twelve fixed match codes, the same in all five US and European revisions; the last two digits are the team.
- ★ The US check reads the Japanese table from one byte further on: a US password is the Japanese one without its
  first digit, plus a team.
- ★ A fourth digit of 2-9 counts as 1, a team of 13-19 becomes U.S.A., and the team digits only place the cursor.

## Tools

Python 3 and Node 18. Mesen 2 runs the test scripts headless: set `MESEN` to a portable `Mesen.exe` and `SCRATCH` to a
scratch folder. ROMs go in `roms/` (not in the repository). See the end of each game's notes for its scripts.
