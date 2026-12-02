# Kunio-kun Codes: NES / Famicom, Game Boy, Super Famicom, PC Engine and Mega Drive

**[Open the codes page and password generator →](https://maxxthunder.github.io/kuniokun/)** &nbsp;[![v0.4.0](https://img.shields.io/badge/version-0.4.0-d62b2b)](CHANGELOG.md)

Passwords and secrets for twelve Kunio-kun games (River City Ransom, Nintendo World Cup and the Famicom, Game Boy,
Super Famicom, PC Engine, PC Engine CD and Mega Drive versions), read from each game's own code and tested in emulators, with a
password generator wherever a password holds stats, wins or a fighter.

Contents: [How to use it](#how-to-use-it) · [The games](#the-games) · [Highlights](#highlights) · [Tools](#tools) ·
[Credits and legal](#credits-and-legal)

## How to use it

1. **Pick your game** on the [codes page](https://maxxthunder.github.io/kuniokun/), or follow a link from the table
   below.
2. **Find the code.** Where a password only picks the match or stage, every one is listed with a picture of what it
   loads. Where it holds stats, wins or a fighter, choose them and the page makes the password.
3. **Type it** on the game's password screen. To check a password you already have, type it into the code box: the
   page says whether the game accepts it and what it holds.

★ New marks codes and finds no published list had. The page follows your device's light or dark setting, works
offline once opened, and can be installed as an app.

## The games

| | Game | Year | On the page | Notes |
|---|---|---|---|---|
| **NES / Famicom** | | | | |
| <img src="docs/img/logos/rcr_us.png" alt="" height="28"> | [River City Ransom / Street Gangs](https://maxxthunder.github.io/kuniokun/#rcr) | 1989 | password generator, debug password, Game Genie | [notes](docs/rcr.md) |
| <img src="docs/img/logos/dnm_jp.png" alt="" height="28"> | [Downtown Nekketsu Monogatari](https://maxxthunder.github.io/kuniokun/#dnm) | 1989 | password generator | [notes](docs/dnm.md) |
| <img src="docs/img/logos/nwc_us.png" alt="" height="28"> | [Nintendo World Cup / Soccer Hen](https://maxxthunder.github.io/kuniokun/#nwc) | 1990 | every password, all six carts, match length, Game Genie | [notes](docs/nwc.md) |
| <img src="docs/img/logos/hockey_jp.png" alt="" height="28"> | [Ike Ike! Nekketsu Hockey-bu](https://maxxthunder.github.io/kuniokun/#hockey) | 1992 | every password | [notes](docs/hockey.md) |
| <img src="docs/img/logos/kakutou_jp.png" alt="" height="28"> | [Nekketsu Kakutou Densetsu](https://maxxthunder.github.io/kuniokun/#kakutou) | 1992 | fighter password generator | [notes](docs/kakutou.md) |
| <img src="docs/img/logos/league_jp.png" alt="" height="28"> | [Kunio-kun no Nekketsu Soccer League](https://maxxthunder.github.io/kuniokun/#league) | 1993 | league password generator | [notes](docs/league.md) |
| <img src="docs/img/logos/basket_jp.png" alt="" height="28"> | [Nekketsu! Street Basket](https://maxxthunder.github.io/kuniokun/#basket) | 1993 | story password generator | [notes](docs/basket.md) |
| **Game Boy** | | | | |
| <img src="docs/img/logos/gbsoccer_us.png" alt="" height="28"> | [Nintendo World Cup / Soccer-bu](https://maxxthunder.github.io/kuniokun/#gbsoccer) | 1991 | every password, both carts | [notes](docs/gbsoccer.md) |
| **Super Famicom** | | | | |
| <img src="docs/img/logos/banka_jp.png" alt="" height="28"> | [Kunio-tachi no Banka](https://maxxthunder.github.io/kuniokun/#banka) | 1994 | every password, scene picker | [notes](docs/banka.md) |
| **PC Engine** | | | | |
| <img src="docs/img/logos/pcsoccer_jp.png" alt="" height="28"> | [Dodgeball-bu: PC Soccer Hen](https://maxxthunder.github.io/kuniokun/#pcsoccer) | 1992 | every password, a sound test | [notes](docs/pcsoccer.md) |
| <img src="docs/img/logos/pcecd_jp.png" alt="" height="28"> | [Dodgeball-bu CD: Soccer Hen](https://maxxthunder.github.io/kuniokun/#pcecd) | 1992 | every password, five more matches | [notes](docs/pcecd.md) |
| **Mega Drive** | | | | |
| <img src="docs/img/logos/mdsoccer_jp.png" alt="" height="28"> | [Dodgeball-bu: Soccer Hen MD](https://maxxthunder.github.io/kuniokun/#mdsoccer) | 1992 | every password, 2-player rule, sound test | [notes](docs/mdsoccer.md) |

Each game's codes are also in `docs/<game>_codes.json`. Looked at, with no password: the other Game Boy games
([notes](docs/gb.md)), Crash 'n the Boys ([notes](docs/crash.md)), and PC Bangai Hen. The battery-save Super Famicom
games were not booted.

The English versions in the 2020 Retro Brawler Bundle run the original carts and translate on screen, so the
passwords work there as they are ([notes](docs/bundle.md)).

## Highlights

**River City Ransom**
- The 33-character password holds the stats, Stamina, Max Power, techniques, money, belongings and boss flags; the
  generator agrees with the game's own decoder on 600 random passwords.
- ★ The decoder takes 64 keys, not the 32 the game shows, and the accent works on every letter.
- ★ Boss flags from a password are only added, never cleared, and only player 1's password restores them.
- ★ An unused next-area routine, 13 sound effects with no request, and a fifth set of boss lines the game never asks
  for (`TRUK`, `BEBBY`).
- ★ A sixth of the tile ROM is the layouts of all 70 screens, read back through the PPU (`tools/rcr/areas.py`).

**Downtown Nekketsu Monogatari**
- The 17-kana password holds only the stats, Stamina and money. The COPY/END trick works because the kana are loaded
  undecoded.
- ★ COPY drops the ゜ mark, and the five small vowels are on the keyboard but no password can use them.

**Nintendo World Cup**
- ★ A debug byte still tested in nine places (Game Genie `EENYVYAA`): Select + A wins a match, Select + B jumps to
  half time, the match screen becomes a match select.
- ★ A US password is the Japanese one without its first digit, plus a team.

**Hockey-bu**: ★ `1323` is the table's password for game 1, and a wrong password is never refused.

**Soccer League**: ★ the password holds the wins against each of the twelve teams and the points, four passwords for
every record; 36 wins and 70 points open the Technos Japan Cup at once.

**Kakutou Densetsu**: ★ 56 passwords for every fighter, levels up to 32, any style for anyone, and the two bosses
playable from a password the game never shows.

**Street Basket**: ★ the password keeps away and home wins and a prize list of 0-15 where the game uses 0-3; what all
32 prizes do.

**Soccer Hen CD**: its own seventeen passwords; the last five matches are against France, Brazil, Argentina,
Italy and Germany.

**Soccer Hen MD**: ★ any password plus 1 is the same match for two players; `7777` starts match 13 with no match
screen; `3193` plays a locker-room scene.

## Tools

Python 3 and Node 18. ROMs aren't included: put them in `roms/`.

- `python tools/build_page.py` builds `index.html` from `tools/page_template.html`, `docs/*_codes.json` and
  `tools/*/password.mjs`; `node tools/check_page.mjs` checks every password on it.
- `tools/<game>/password.mjs`: each game's password maker and reader.
- `tools/<game>/run.sh script.lua` runs a game's test scripts headless in Mesen 2 (set `MESEN` to `Mesen.exe` and
  `SCRATCH` to a scratch folder); the Mega Drive game uses MAME (`MAME`). Each game's notes list its scripts.
- `tools/logos.py` cuts the logos out of the title screens; `tools/emu/sprshot.lua` and `tools/emu/sprcut.py` cut
  figures out of a shot by their sprites.

## Credits and legal

The Kunio-kun games are © Technos Japan (now Arc System Works); the ports are by Naxat Soft (PC Engine) and Pal Soft
(Mega Drive), and *Nintendo World Cup* and *River City Ransom* were published abroad by Nintendo and American
Technōs. This project isn't affiliated with or endorsed by any of them. The game art on the page and in this repo
(logos and screenshots) belongs to them and is used here for reference. No ROMs or game data are included.

Published codes were checked against published cheat lists for each game, and every one was retested in an emulator
before it was listed.

Icons on the page are from [Font Awesome Free](https://fontawesome.com) 6.5.2 ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)),
the country flags from [flag-icons](https://github.com/lipis/flag-icons) 7.2.3 ([MIT](https://opensource.org/licenses/MIT)),
and the fonts from [Google Fonts](https://fonts.google.com) (SIL Open Font License).

The code in this repo (the page, codecs, tests and tools) is released under the [MIT License](LICENSE).
