# Changelog

Changes to the Kunio-kun codes page and password generators.

## Unreleased
- Soccer Hen CD (PC Engine CD): all seventeen passwords typed in the emulator, with the match screens (the last five
  are national teams). The code is under the MIT License (`LICENSE`).
- PC Soccer Hen's sound test (hold Run and II in a match, press Select) and Nintendo World Cup's match length (hold
  Select at power-on, A for each minute), from a saved cheats page and checked in the emulator.
- Game Boy soccer: the match and team codes are marked Known; a saved cheats page lists them.

## 0.4.0 (2026-12-01)
- The page is online at https://maxxthunder.github.io/kuniokun/.
- Soccer League: each team's emblem from the VS screen beside its wins on the password form.
- Two more games with passwords: PC Soccer Hen (PC Engine) and Soccer Hen MD (Mega Drive), each with its own table,
  not the Famicom one, read from the code and typed in Mesen or MAME, with the match screens. New on the Mega Drive:
  every password plus 1 is the same match for two players, `7777` starts match 13 with no match screen, and `3193`
  plays a scene in the locker room.
- River City Ransom: belongings are tiles too, with the picture the shop shows for each of the 123 things sold
  (`docs/img/rcr/items.png`). The offline copy fetches the forms' picture sheets when it installs.
- River City Ransom: what each technique does, from the code and seen in play, and the technique pictures redone
  from those frames (only Stone Hands' was right before). Game Boy soccer: each team's country picture from the match
  screen. Match numbers, keys and Street Basket's prize list are tiles too.
- Pictures from the games on the password forms: the bosses and six poses for the techniques in River City Ransom,
  the eighteen fighters in Kakutou Densetsu, the seven stage pictures in Street Basket, a player in each team's kit
  in Nintendo World Cup, and the chosen scene in Banka. `tools/emu/sprshot.lua` and `tools/emu/sprcut.py` cut a
  figure out of a shot by its sprites. Hockey's form is gone: its twelve passwords are all on the cards.
- The password forms are redrawn: country flags for the teams of the three soccer games, tiles to tap instead of
  drop-down lists, and sliders with a box for the exact number for stats, levels and points.
- The page now lists only the nine games with a password system. The six without (Renegade, Koushinkyoku,
  Downtown Special, Super Dodge Ball, Kin Medal, Kunio no Oden) are gone from it, and their notes and code lists
  from `docs/` (Kin Medal's notes stay in the Game Boy notes).
- River City Ransom: meals eaten in at Merv's and Hack's show their own pictures (to go, one picture stands for
  all), so only three of the 51 item pictures have no purchase. The routine that writes the sprites and its pose
  tables (63 poses for the players); the 23 poses play did not show, drawn.
- River City Ransom: how a shop's picture is made (objects with poses, sprite pages by shop), and the table that
  gives each item its picture: four pictures (a tall glass, an ice-cream cone, a dish, a comb) are in it for no
  item. The fighters' pose table has 71 poses, not 127, so the forced runs were made again.
- The emulator runners start each run with an empty code/data log (Mesen was carrying it over between runs).
- Downtown Nekketsu Koushinkyoku: a hidden watch mode (Select + Up held on the title screen for its first nine
  seconds: the computer plays your team's events in a one-player game, until reset). The debug skip is now reproduced: it does nothing while the
  game is paused.
- New look: Dela Gothic One, Zen Kaku Gothic New and M PLUS 1 Code for headings, text and codes; black, off-white,
  red and gold in place of navy and pink. Passwords sit on an off-white plate on every page, and the panels no
  longer have coloured edges. Kunio's head sits in the bottom right corner of the header.
- The game logos are cut out of the title screens (`tools/logos.py`): transparent, cropped to the logo, with a dark
  edge on the light theme. Downtown Special has no logo, so its card shows the name as the opening writes it.
- River City Ransom: the boss tour walks into each area; Thor, the twins and the last boss now drawn in play.
- River City Ransom: how a boss comes in (his own slot, his own spot, a speech first for five of them); what looked
  like a stall was the tour's pad. Every boss is now drawn in play, and the ending is reached through the credits
  to THE END. Ways on foot into areas 4, 33 and 34 (doors in areas 3 and 32), the shops' sub-menus bought from,
  and a long fight with each boss (5,443 tiles seen in play). Renegade's Japanese logo on the page.
- River City Ransom: the boss tour sees every boss in one pass (two more faults of its pad, in areas 22 and 29),
  and reaches the Japanese game's ending too. The tiles no run drew are sorted by `tools/rcr/chrleft.py`: 341
  copies of drawn tiles, 561 that no screen map uses (5,458 tiles seen in play).
- Kin Medal: the high dive never shows a computer-only pairing to one player. Street Basket: what the code does
  for the thirteen special items. The Switch bundle: games are recompiled; its English text was not found.
- Kin Medal: the code also run in the judo, reached through a Short game. River City Ransom: the boss tour now
  walks to the enemies; bosses who come in later still do not show.
- Crash 'n the Boys: no caller found for the debug menu's label routine in either cart (an earlier note said otherwise).
- River City Ransom: the 70 screen maps kept in the tile ROM decoded and drawn (`tools/rcr/areas.py`).
- Kunio no Oden (Super Famicom): a hidden code found and run: on the last track of the extras mode, L + R with
  A, B, X, Y plays the staff roll. On the page.
- Street Basket: what each prize does to the five stats, checked in the emulator (`tools/basket/items.lua`).
- Kin Medal (Game Boy): a hidden code found and run: pause a late race between two computer teams and hold
  Down + A + Select to end the race at once. On the page.
- River City Ransom: the boss tour and shop purchases added to the graphics coverage.
- River City Ransom graphics: 21 pages of the tile ROM are area data read through the PPU; every character look
  and pose forced, and those tiles marked apart on the sheet. Unused art not settled.
- Super Famicom: Kunio-tachi no Banka passwords (two digits are the scene, one is random, the last is EASY or
  NORMAL), with a scene picker.
- The page's system tabs now list Game Boy and Super Famicom; the Game Boy soccer game was missing from the picker.
- Kakutou Densetsu: the best and worst kana for each letter of a name (`tools/kakutou/names.mjs`). Hockey-bu: the
  sound test's ranges.
- Game Boy: Nintendo World Cup / Nekketsu Koukou Soccer-bu passwords (three digits for the match, two for the team,
  the same on both carts), with a picker. The other six Kunio-kun Game Boy games have no password.
- Nintendo World Cup (NES): the debug match select is A on controller 2, pressed on a second pad. Downtown Special's
  two codes entered with the pad: B + Down marks both characters as computer-run. Crash 'n the Boys scanned further.
- Game Boy: the other games scanned for held button combinations (`docs/gb.md`).
- Downtown Special: how the two hidden modes are tested (exact button values). Super Dodge Ball and Crash 'n the
  Boys scanned.
- Game Genie codes carry the Game Genie icon.

## 0.3.0 (2026-11-11)
- The Retro Brawler Bundle's English versions: they are the original carts with the text swapped by its emulator,
  so the passwords carry over (`docs/bundle.md`).
- Nintendo World Cup / Soccer Hen: the debug byte at `$FFF6`, with Game Genie codes: instant win, half-time skip, match
  select, a grey picture.
- Renegade: the level select checked on the US cart and explained (one try per title screen, three codes only).
- Downtown Nekketsu Koushinkyoku: the debug byte's two bits.
- Nekketsu! Street Basket: the 32 prizes and the four prize lists; what lists 4-15 hand out.
- River City Ransom: the name-only dialogue slots (`TRUK`, `BEBBY`) are a fifth set of boss lines the game never
  asks for; every boss flag named from the dialogue tables, Mojo, Turk and Tex included; sound `$40` is not a sound
  and freezes the game.

## 0.2.0 (2026-11-11)
- Ike Ike! Nekketsu Hockey-bu: all twelve passwords (ten games, the sound test, the hard scenario) with a picker,
  each typed by pad in the emulator. `1323` is the table's password for game 1; a wrong password starts game 1 too.
- Kunio-kun no Nekketsu Soccer League: league password generator and checker (ten hex digits: wins against each of
  the twelve teams, points, one of four keys), checked against the game on 300 passwords. Passwords that open the
  Technos Japan Cup at once.
- Nekketsu Kakutou Densetsu: fighter password generator and checker (12 kana: name, blood type, birthday, level,
  style, one of 14 keys), checked against the game on 360 passwords. Level 32 fighters, any style for any fighter,
  the two bosses as playable fighters, partner passwords for the cast.
- Nekketsu! Street Basket: story password generator and checker (six hex digits: away and home wins against the
  seven opponents, players, prize list), checked against the game on 300 passwords.
- River City Ransom: pictures for all 20 kinds of shop in the generator; clips of the 13 unused sound effects and
  of music `$3F`; the dialogue table (29 filler slots, misspelled stubs); the boss flags checked against the game's
  tables, with Tex added; a coverage run of the Japanese cart.
- The page works offline once opened and can be installed; footer link to the repository and this changelog.

## 0.1.0 (2026-11-11)
- River City Ransom / Street Gangs: password generator and checker (33 characters: stats, Stamina, Max Power,
  techniques, money, belongings, boss flags), checked against the game's own decoder on 600 random passwords and
  typed by pad on both carts. 64 keys instead of the 32 the game shows, accents on every letter, the debug password,
  the hidden portraits screen, the official Game Genie codes.
- River City Ransom: unused content from a coverage scan of all 35 areas: a next-area routine nothing calls, three
  spare controller readers, 13 sound effects and a duplicate music entry with no request found.
- River City Ransom: the generator shows the shop that sells each belonging (15 shop pictures).
- Downtown Nekketsu Monogatari: password generator and checker (17 kana: stats, Stamina, money), checked against the
  game's decoder on 300 random passwords. The copy trick explained, COPY losing the ゜ mark, and the small vowels
  that no password can use.
- Nintendo World Cup / Soccer Hen: every password for the five US and European revisions and the Japanese cart, with
  the match and team picker. A fourth digit of 2-9 counts as 1, a team of 13-19 becomes U.S.A.
- The codes page (`index.html`), with Kunio from the Nekketsu! Street Basket intro in the header.
