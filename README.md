# Kunio-kun Codes: NES / Famicom, Game Boy, Super Famicom, PC Engine and Mega Drive

Passwords and secrets for the Kunio-kun games (River City Ransom, Nintendo World Cup, Crash 'n the Boys and the
Famicom originals), read from each game's own code and tested in emulators.

**Codes page and password generator:** `index.html` (built by `python tools/build_page.py` from
`tools/page_template.html`, `docs/*_codes.json` and `tools/*/password.mjs`; `node tools/check_page.mjs` checks it).
Once opened it works offline (`sw.js`) and can be installed as an app (`manifest.webmanifest`).

## The games

| Game | Year | Done | Notes |
|---|---|---|---|
| River City Ransom / Street Gangs | 1989 | password generator and checker, debug password, unused code and sounds, Game Genie | [docs/rcr.md](docs/rcr.md), [codes](docs/rcr_codes.json) |
| Nintendo World Cup / Nekketsu Koukou Dodgeball-bu: Soccer Hen | 1990 | every password, all six carts | [docs/nwc.md](docs/nwc.md), [codes](docs/nwc_codes.json) |
| Downtown Nekketsu Monogatari (Japan) | 1989 | password generator and checker, the copy trick explained | [docs/dnm.md](docs/dnm.md), [codes](docs/dnm_codes.json) |
| Ike Ike! Nekketsu Hockey-bu: Subette Koronde Dairantou (Japan) | 1992 | every password | [docs/hockey.md](docs/hockey.md), [codes](docs/hockey_codes.json) |
| Kunio-kun no Nekketsu Soccer League (Japan) | 1993 | password generator and checker | [docs/league.md](docs/league.md), [codes](docs/league_codes.json) |
| Nekketsu Kakutou Densetsu (Japan) | 1992 | password generator and checker | [docs/kakutou.md](docs/kakutou.md), [codes](docs/kakutou_codes.json) |
| Nekketsu! Street Basket: Ganbare Dunk Heroes (Japan) | 1993 | password generator and checker | [docs/basket.md](docs/basket.md), [codes](docs/basket_codes.json) |
| Nintendo World Cup / Nekketsu Koukou Soccer-bu (Game Boy) | 1991 | every password, both carts | [docs/gbsoccer.md](docs/gbsoccer.md), [codes](docs/gbsoccer_codes.json) |
| Shin Nekketsu Kouha: Kunio-tachi no Banka (Super Famicom) | 1994 | every password, with a scene picker | [docs/banka.md](docs/banka.md), [codes](docs/banka_codes.json) |
| Dodgeball-bu: PC Soccer Hen (PC Engine) | 1992 | every password (its own, not the Famicom ones) | [docs/pcsoccer.md](docs/pcsoccer.md), [codes](docs/pcsoccer_codes.json) |
| Dodgeball-bu: Soccer Hen MD (Mega Drive) | 1992 | every password, the 2-player rule, a sound test | [docs/mdsoccer.md](docs/mdsoccer.md), [codes](docs/mdsoccer_codes.json) |
| The other Kunio-kun Game Boy games | 1990-94 | scanned for held button combinations | [docs/gb.md](docs/gb.md) |
| Crash 'n the Boys: Street Challenge | 1992 | the debug menu's labels located; no caller found for them | [docs/crash.md](docs/crash.md) |

Other carts looked at for a password: PC Bangai Hen (PC Engine) has none in its menus (its quest mode was not
played far); the Super Famicom Nekketsu Baseball Monogatari, Shodai Nekketsu Kouha Kunio-kun and both Dodge Ball
Da yo Zenin Shuugou carts save to battery RAM and were not booted. Soccer Hen CD (PC Engine CD) has passwords for
17 matches by the saved cheats page in `res/`, not looked at here. The other PC Engine CD, X68000, GBA, DS, arcade
and Master System versions were not checked.

The official English versions in the 2020 Retro Brawler Bundle run the original carts unchanged and translate on
screen, so the passwords here apply to them as they are: see [docs/bundle.md](docs/bundle.md).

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
- The known unused line `My name is Shin` fills 29 of the dialogue table's 171 slots. ★ Eleven more slots hold only
  a speaker's name, three of them misspelled (`TRUK`, `BEBBY`): a fifth set of boss lines the game never asks for.
- ★ A sixth of the tile ROM (21 pages) is not pictures: it holds the layouts of all 70 screens, which the game reads
  back through the PPU. `tools/rcr/areas.py` decodes and draws them. Unused art is not settled: the bosses' heads, the shop pictures and the ending were not reached in play.
- All 24 shops can be opened by number; clips of the unused sounds are rendered from their register writes.

## Downtown Nekketsu Monogatari highlights

- The 17-kana password holds only the eight stats, Stamina and money; `tools/dnm/password.mjs` agrees with the game's
  decoder on 300 random passwords run in Mesen.
- The known "make your own password" trick (COPY, END, COPY, END) works because the kana are loaded undecoded: each
  stat is its kana's tile number AND `$3F`.
- ★ COPY drops the ゜ mark, so a password with ぱ ぴ ぷ ぺ ぽ in it changes when traded to the other player.
- ★ The five small vowels are on the keyboard but no password can use them.

## Nintendo World Cup highlights

- ★ A debug byte the game still tests in nine places: with one bit set (Game Genie `EENYVYAA`) Select + A wins a
  match on the spot, Select + B jumps to half time, and the match screen becomes a match select.
- Twelve fixed match codes, the same in all five US and European revisions; the last two digits are the team.
- ★ The US check reads the Japanese table from one byte further on: a US password is the Japanese one without its
  first digit, plus a team.
- ★ A fourth digit of 2-9 counts as 1, a team of 13-19 becomes U.S.A., and the team digits only place the cursor.

## Ike Ike! Nekketsu Hockey-bu highlights

- Twelve fixed passwords in one table: the ten games, the sound test (`7031`) and the hard scenario (`4728`).
- ★ `1323` is the table's own password for game 1, and a wrong password is never refused: it starts game 1 too.

## Kunio-kun no Nekketsu Soccer League highlights

- ★ The ten-digit league password holds the wins against each of the twelve teams and the points;
  `tools/league/password.mjs` agrees with the game on 300 passwords run in Mesen.
- ★ Four passwords for every record, and the key bytes are read out of the program's own code, not a table.
- ★ Losses and draws are not kept, and a password with 36 wins and 70 points opens the Technos Japan Cup at once.

## Nekketsu Kakutou Densetsu highlights

- ★ The 12-kana password holds a fighter's name, blood type, birthday, level and style; `tools/kakutou/password.mjs`
  agrees with the game on 360 passwords run in Mesen.
- ★ 56 passwords for every fighter; levels up to 32; any style for any fighter; the birthday is never checked.
- ★ A fighter named after one of the cast is that character, the two bosses included: とらいち and とらじ are
  playable from a password the game itself never shows.
- ★ In a one-player game the partner password must be one of the sixteen regular fighters as they are, at any level.

## Nekketsu! Street Basket highlights

- ★ The six-digit story password holds the away and home wins against the seven opponents, the number of players
  and the prize list; `tools/basket/password.mjs` agrees with the game on 300 passwords run in Mesen.
- ★ The decoder enforces the away-then-home order and refuses a finished story.
- ★ The prize list is a random 0-3 kept for the whole game; the password has room for 0-15.
- ★ All 32 prizes and the four lists that hand them out are in `docs/basket.md`; lists 4-15 give junk items.
- ★ What the prizes do: seventeen change a stat (まぼろしのシャツ and まぼろしのくつ put all five at the top), thirteen
  are tested by the match code, two do nothing that was found.

## Tools

Python 3 and Node 18. Mesen 2 runs the test scripts headless: set `MESEN` to a portable `Mesen.exe` and `SCRATCH` to a
scratch folder. ROMs go in `roms/` (not in the repository). See the end of each game's notes for its scripts.
