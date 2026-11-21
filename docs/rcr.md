# River City Ransom / Street Gangs (NES, 1989/1991): passwords and secrets

Everything here comes from disassembling the cart (`tools/m6502.py --mmc3`, a small recursive-descent 6502
disassembler with coverage grown from Mesen 2 code/data logs; listing in `disasm/rcr/`) and checking the results in
Mesen 2 (`tools/rcr/run.sh` runs a Lua script headless with `tools/emu/lib.lua` and `tools/rcr/lib.lua` prepended, output in `$SCRATCH`).
US addresses unless a version is named. Prior art: the GameFAQs cheats page, the GameFAQs password algorithm guide
(jmcmahan357, 2004), a published article on the game and the official Game Genie code list, all in `res/`.
Marks: ★ **New** (in none of them), **Fixed** (prior art is wrong or incomplete), **Known** (prior art has it; the
mechanism is added here).

| Dump | MD5 | vs US |
|---|---|---|
| River City Ransom (USA) | `6ab1dde329ce81cb2ee24ff1f549bd7a` | |
| Street Gangs (Europe) | `8ff9d7844ecfb4ab1d159abdef50af5e` | 23,941 PRG bytes differ, none of them in the password decoder (`$BD82-$BFF0`, bank 3), the encoder (`$BE02-$BFEF`, bank 7), their key tables or the new-game values (`$F6D5`). Every password below works on both |
| Downtown Nekketsu Monogatari (Japan) | `9919775c755a296c2e996caa90c3c8eb` | A different, shorter password (5-7-5 kana) with no debug password: see [dnm.md](dnm.md) |

The cart is MMC3 (mapper 4): 128 KB PRG in sixteen 8 KB banks, 128 KB CHR. Banks 14 and 15 stay at `$C000-$FFFF`;
the others are switched in pairs by `$FED1` (A = pair number: banks 2A at `$8000` and 2A+1 at `$A000`), so an even
bank is always seen at `$8000` and an odd one at `$A000`.

## RAM that matters

Player 1 / player 2 unless one address is given.

| Address | Meaning | Evidence |
|---|---|---|
| `$EE` / `$EF` | buttons pressed this frame, pad 1 / pad 2: `$80` A, `$40` B, `$20` Select, `$10` Start, `$08` Up, `$04` Down, `$02` Left, `$01` Right | `$B92B` (bank 11) |
| `$F0` / `$F1` | buttons held, pad 1 / pad 2 | `$B92B` |
| `$42` | current area | `$F47A` |
| `$46` | area to load next | `$F480`, `$9FB8` (bank 2) |
| `$44`, `$45` | bosses beaten and events seen (see [flags](#the-flags)) | `$BF40` (bank 7) |
| `$049F` / `$04A0` | Punch | `$F6D9`, `$BE14` (bank 7) |
| `$04A3`, `$04A7`, `$04AB`, `$04AF`, `$04B3`, `$04B7`, `$04BB` (+1 for player 2) | Kick, Weapon, Throwing, Agility, Defense, Strength, Will Power | `$BE1A-$BE3E` |
| `$04BF` / `$04C0` | Stamina | `$BE44` |
| `$04C3` / `$04C4` | Max Power | `$BE56` |
| `$04DF` / `$04E0` | techniques learned, one bit each (see [skills](#skills)) | `$BE68` |
| `$04C7-$04C9` / `$04CA-$04CC` | money in BCD: cents, dollars, hundreds | `$BE74`, `$F702` |
| `$064D-$0654` / `$0655-$065C` | the 8 belongings | `$BEB0` (bank 7) |
| `$0672-$0676` | player 1's name | `$BDBF` (bank 3) |
| `$05C6-$05E6` / `$05EA-$060A` | the 33 password characters while a password is checked | `$BB12`, `$BD80` |
| `$05E7` / `$060B` | check result: 0 good, `$FF` bad | `$BE46` |
| `$052B` | counter the password key is taken from | `$BF84` (bank 7) |

## The password

Code: `$BD82` in bank 3 (decoder, reached through `$FA76` and the jump table entry `$800C` of bank 2), `$AF95` in
bank 3 (applies both players' passwords), `$BE02` in bank 7 (encoder, both players). Tables: the 32 key constants at
`$BE4D` (bank 3) and again at `$BFD0` (bank 7), the debug password at `$BE6E` and what it loads at `$BE8F`.
`tools/rcr/password.mjs` does both directions; `node tools/rcr/test_password.mjs` round-trips 44,384 passwords and
`node tools/rcr/fuzz.mjs` runs random ones through the game's own decoder in Mesen.

The PASSWORD screen is the second entry of the Start menu. It shows a password for each player (player 2's too in a
1-player game), lets you overwrite them, and END on player 1's moves on to player 2's; END there applies both.

- **33 characters, three rows of 11.** A-Z are the values 0-25, a-z 26-51, 0-9 52-61. The last key of the top row is
  an accent: press it, then a letter, and the letter is entered with a mark above it. An accented letter is worth
  62 + its place in A-Z a-z, so A´ = 62, B´ = 63, C´ = 64 ... z´ = 113 (`$BA22` stores the tile − `$50`; the decoder
  takes tiles `$C0-$FD` as 0-61 and `$70-$A3` as 62-113, `$BDDD`).
- **The last character is the key.** Every other value is XORed with (key + K[i]), K being the table
  `13 5 24 7 11 17 29 16 21 19 23 9 15 25 31 12 20 5 3 22 6 12 18 7 10 11 27 18 14 13 12 24` (`$BE10`).
- **Value 32 is the check**: the sum of values 1-31, low 6 bits (`$BE22`).
- After the XOR every value has to be below 64 (`$BEB0`), and stamina, max power and money have limits (below). Any
  failure, or a tile the decoder does not know, gives "Wrong password".

| Value | Holds | Limit |
|---|---|---|
| 1-8 | Punch, Kick, Weapon, Throwing, Agility, Defense, Strength, Will Power | 0-63 each |
| 9, 10 | Stamina and Max Power, low 6 bits | |
| 11 | bit 2: Stamina bit 6. bit 0: Max Power bit 6. Bits 3 and 1 would be bit 7 of each and are refused; bits 4-5 are not read | Stamina and Max Power 0-127 |
| 12 | techniques, one bit each | 0-63 |
| 13, 14, 15 | cents, dollars, hundreds (BCD), low 6 bits | |
| 16 | bits 5-4: cents bits 7-6. bits 3-2: dollars bits 7-6. bits 1-0: hundreds bits 7-6 | cents and dollars below `$9A`, hundreds below `$0A` |
| 17, 18 / 20, 21 / 23, 24 / 26, 27 | belongings 1-8, low 6 bits | |
| 19, 22, 25, 28 | bits 3-2 and 1-0: bits 7-6 of the two belongings before it. Bits 4-5 are not read | any item number 0-255 |
| 29, 30 | flag bytes `$44` and `$45`, low 6 bits | |
| 31 | bits 3-2: `$44` bits 7-6. bits 1-0: `$45` bits 7-6 | |
| 32 | check | |
| 33 | key | 0-63 |

What a password does not hold: the names, the area (you carry on where you are standing), the skill level and the
message speed.

### Keys: 64, not 32 (★ New)

The game picks the key as `(17 × player + $052B) AND 31` (`$BF79`, bank 7), so the passwords it shows end in A-Z or
a-f and there are 32 of them for one state. The decoder never limits the key (`$BE0B` just loads it), so **every key
0-63 decodes**: any state has 64 passwords, the 32 extra ones ending in g-z, 0-9, A´ or B´.

- Key 32 (last character `g`) keeps every value below 64, so it needs nothing beyond A´ and B´ and carries any state.
- Keys 33-63 push some values past 63, which is where the other accented letters come in: **C´ to z´ are real
  password characters**, worth 64-113. The game never shows one, and the guide lists only A´ and B´. A value above
  113 has no key on the keyboard, so these keys carry most states but not all (each position keeps at least 50 of
  its 64 values).
- Typed with the pad in Mesen on both carts: key 32, key 40, and a key 63 password in which all 33 letters carry the
  accent (`img/rcr/key63_typed.png`, `img/rcr/key63.png`).

### What a password can hold that play cannot

| Value | Effect | Checked |
|---|---|---|
| any stat 0-63 | play stops at 63 (`PUNCH isMax`); 0 is accepted | STATUS screen and RAM in Mesen |
| Stamina / Max Power 0-127, Stamina above Max Power | accepted; no test ties one to the other | RAM read back |
| any item number 0-255 in any slot | 80 Smile, 124 Sauna, 125 No Thanks, 127 Main Menu are shop lines, not things you can carry; 128-255 are the same 128 names with `#` (a book already read): `#Donut`, `#Main Menu` (`img/rcr/items_items.png`) | BELONGINGS screen in Mesen |
| techniques without their books | value 12 alone sets them | RAM read back |
| money digits A-F | only `< $9A` (cents, dollars) and `< $0A` (hundreds) are tested, so a low digit of A-F passes, e.g. cents `$7A`, dollars `$8F` | RAM read back |
| all stats, Stamina, Max Power, techniques and money 0, first belonging Nothing | the password is **accepted and then ignored**: `$AFC7` skips a player when the first 17 bytes it decoded (through the first belonging; values 11 and 16 count too) are all 0, so nothing changes | typed in Mesen: no "Wrong password", stats unchanged. With belonging 1 = 64, or a spare bit of value 11 set, the same password is applied and every stat becomes 0 |

### The flags

Values 29-31 are `$44` and `$45`. The names are the 2004 guide's: `$44` bit 0 Clyde, 1 Benny, 2 Thor, 3 Otis,
4 Ivan, 6 Randy, 7 Andy; `$45` bit 0 Roxy, 2 Cyndi, 3 Moose, 4 Mojo, 5 Turk, 6 Rocko, 7 Blade.

They hold up against the game's own tables (read from the code, not fought):

- `$A50C` (bank 13) sets a flag when one of the thirteen boss types `$09-$15` goes down, from the pairs at `$A55F`:
  `$45` bits 3, 4, 5, 6, then `$44` bits 1, 0, `$45` bit 7, then `$44` bits 2 to 7.
- `$B71B` (bank 9) only lets a boss appear when the flags in `$B777`/`$B787` are set, and those agree with what the
  bosses say: the boss with `$45` bit 7 (Blade) needs bit 6 (Rocko: "Blade is in Sherman Park"); `$44` bit 2 (Thor)
  needs `$45` bits 4, 5 and 7 (Mojo: "To see Thor you gotta toast all 3 Zombies"); `$44` bit 4 (Ivan) needs bit 2;
  the Twins need bit 3 (Otis: "The Twins are upstairs"); the last boss needs bits 6 and 7.
- `$A084` (bank 3) keeps the gate in area `$1C` shut until `$44` bit 4 ("Ivan guards the gate") and the door in
  area `$20` until bits 6 and 7.
- **Which boss type is which** comes from the dialogue: `$9DBF` (bank 12) picks a boss's lines by type, and the
  lines carry the names. Types `$09-$15` are Moose, Mojo, Turk, Rocko, Benny, Clyde, Blade, Thor, Otis, Ivan, Tex,
  Randy and Andy. Put through the flag table that gives the guide's name for every boss, Mojo and Turk included
  (Roxy and Cyndi are not boss types and were not checked).
- ★ **`$44` bit 5 is Tex**, which the guide leaves out: boss type `$13`, whose lines are Tex's, sets it. Not fought
  here.

Two more things the guide does not have (★ New, both run in Mesen):

- **Flags are only ever added.** `$B080` ORs the password's two bytes into `$44`/`$45`. A password entered in the
  middle of a game cannot bring a boss back: after a password with `$44/$45 = $FF/$DF`, one with `$00/$00` left them
  at `$FF/$DF`.
- **Only player 1's password restores them.** The encoder writes the same `$44`/`$45` into both players' passwords
  (`$BF40`), but the routine that applies player 2's uses the inventory offset 8 as its index and ORs them into
  `$4C`/`$4D` instead (seen in Mesen; what else uses those two bytes was not traced, they held other values after the
  next area load). So a game continued from player 2's password alone has every boss back.

### Skills

Value 12, bit 0 Stone Hands, 1 Dragon Feet, 2 Grand Slam, 3 Acro Circus, 4 Javelin Man, 5 Fatal Steps: the order of
the six books, items 48-53. Checked in the code: reading book 48 + n ORs entry n of `$BF68` (`01 02 04 08 10 20`)
into `$04DF` (`$BF4B`, bank 5), and `$BF6E` clears the same bit again when a book that has been read leaves the
belongings. No screen lists the techniques.

★ What each one does, from the code and seen in play (random pad with all six set, Stamina kept full; the frames are
`img/rcr/techniques.png`, in the order of the bits):

- **Stone Hands** and **Dragon Feet**: when a player starts a punch (action `$1A`) or a kick (`$1C`), `$D17C` (fixed
  bank) turns it into `$27` or `$28` with the bit set: the punch flurry (poses 33-35) and the spinning kick (36-38).
- **Grand Slam**: the same table turns a weapon swing (`$22`, `$23`) into `$29` or `$2A`, the swing all the way round
  (poses 41-42 with a bat, 44-45 with a can).
- **Acro Circus**: a player in the air gets pose 56 + 0-3 from the frame counter (`$A928`, bank 13): the flip.
  `$8A0D` (bank 8) also gives actions 4-6 their hit only with this bit, and jumping punches and kicks hit harder.
- **Javelin Man**: a body a player throws (object state 9) is drawn straight, pose 20 or 62 (`$A94D`, table `$A981`),
  and hits harder (`$8A49`, bank 8).
- **Fatal Steps**: `$D2D2` lets a player stomp an enemy lying down (action `$11` or `$12`): pose 55.

### The debug password (Known)

```
MShin
Technos
Japan
```

with the other 16 positions blank (ERASE, confirm, then AHEAD over each blank). `$BD9D` compares the 33 tiles with
the table at `$BE6E` before any decoding and, on a match, copies the 33 bytes at `$BE8F` over them and writes
`Shin` to player 1's name (`$0672`): all eight stats 63, Stamina and Max Power 127, all six techniques, $999.99 and
the six books already read (`$B0-$B5`), no flags. That is everything it sets; there is no further hidden stat in the
table. It works in either player's slot, and the name always goes to player 1 (put in player 2's slot in Mesen:
player 2 got the stats and player 1 was renamed). It is the same state as the
generated password `y6n40uivqsS 2WAWkk0Jk1G myALbSONMyA` except for the name. Typed in Mesen on both carts
(`img/rcr/shin_typed.png`, `img/rcr/shin.png`).

### The keyboard

Top row `A a B b C c D d E e Z z ´` (13 keys), then four rows of ten letters and a row of digits, each ending in a
command: AHEAD and BACK move along the password, ERASE wipes all 33 characters after a confirm, SWAP trades the two
players' passwords, END checks it. The accent key marks the letter under the cursor, so an accented letter is typed
as the letter, BACK, accent, AHEAD (on the 33rd letter the cursor does not move on, so there it is just the letter
and the accent). The screen is the buffer: END reads the tiles back from the name table (`$BD2B`).

## Hidden screen (Known)

On the STATUS screen, `$B92B` (bank 11) looks for pad 1 holding exactly Select + Right (`$F0 = $21`) while pad 2
holds exactly Left (`$F1 = $02`), then shows the two portraits, still in their Japanese uniforms and named in kana,
with the twins' fight music. It works in a 1-player game too. Run in Mesen (`img/rcr/portraits.png`).

## Unused next-area routine (★ New)

`$F985` (bank 15) is complete code that nothing calls, in the US, European and Japanese carts (`$F98C` there):

```
LDA $F0 / AND #$80 / BEQ done      ; pad 1 holding A
LDA $EE / AND #$20 / BEQ done      ; and Select pressed this frame
LDA $3E / AND #$FB / ORA #$03 / STA $3E
LDA #$80 / STA $36 / STA $37
LDX $42 / INX / STX $46            ; next area = this area + 1
```

It makes the same area-change request as `$F47A` (which takes its target from a 35-entry table at `$F49A`), with
the target set to the area after the current one: hold A and press Select to skip to the next area. With its four writes poked into RAM in Mesen the game loaded area 1 and then area 2 from Cross Town High
(`img/rcr/warp_area1.png`). No call to it was found by searching every bank for its address, and no Game Genie code
was found that could reach it.

## The shops

The shop a door leads to is one number, `$0686`, and `$8BB0` (bank 4) enters it when the door bits of `$36`/`$37`
are set. `tools/rcr/shops.lua` writes both and opens every shop in turn: 24 shops, numbers 0-23 (`img/rcr/shop_pictures.png`).

| | | | |
|---|---|---|---|
| 0 Grotto Book Store | 6 The Roman Cow | 12 Happy Feet Shoes | 18 Hack's Chicken Shack |
| 1 Waterfront Books | 7 The Tea Bag | 13 Toys Galore | 19 Amy's Sweet Tooth |
| 2 Flatirons Books | 8 Metro Bakery | 14 Jones' Pharmacy | 20 Chez Walle's |
| 3 Oak Hill Book Store | 9 Kate's Cookies | 15 Cedar Street Drugs | 21 Butcher Shop |
| 4 Read All About It | 10 Sushi Bar | 16 CD Cellar | 22 Pop's Health Club |
| 5 Rise & Shine Cafe | 11 Mao's Place | 17 Merv's Burger Joint | 23 Merlin's Mystery Shop |

Number 24 draws a screen of garbage; 25 and up are held at 25.

## Coverage runs

`tools/rcr/cov.sh` runs nine headless Mesen sessions and keeps each one's code/data log: all 35 areas (`$42` = 0-34,
each asked for the way the unused routine `$F985` would, then 900 frames of random pad with Stamina held at 63), the
title left alone, every Start-menu entry, a wrong and a good password, SWAP, and a 2-player game with both pads
random. Every area loaded. 36,066 of the 131,072 PRG bytes ran as code. The runs do not buy anything, talk to anyone
or beat a boss, so "never ran" below means in these runs, not never.

The same runs on Downtown Nekketsu Monogatari (the area runs and the 2-player game; the menu run types a US
password, so it was left out): every area loaded, 33,096 bytes ran as code, and `disasm/rcr/dead_jp.txt` has 282
stretches (3,786 bytes) branched to from code that ran and 27 (1,670 bytes) reached only from code that never ran.
Three of the US cart's unreferenced routines were looked for and found: the reader at `$FD34` at the same address,
the two bank-switch stubs 64 bytes lower, at `$FAB8` and `$FB3F` (the scan found one
possible call to the second in the Japanese cart, at PRG offset `$6BB3`, not followed up).

`tools/rcr/deadcode.py` lists what the trace reaches but no run executed (`disasm/rcr/dead_us.txt`): 250 stretches
(3,317 bytes) branched to from code that did run, 27 (1,775 bytes) reached only from other code that never ran, and
118 stretches that decode as code but that the trace never reaches.

### Code nothing refers to (★ New)

No call, jump or pointer to any of these was found in any bank of the US cart; `$F985`, `$FD34` and `$FD66` are at the
same addresses, also without a reference, in Street Gangs:

| Address | What it is |
|---|---|
| `$F985` (bank 15) | the hold-A-press-Select next-area routine above |
| `$FD34`, `$FD4A` (bank 15) | two more controller readers that read the pads again until two reads agree; the game uses the plain one at `$FD1D` |
| `$FD66` (bank 15) | a reader that keeps the two expansion-port pads (`$4016`/`$4017` bit 1) as pads 3 and 4 in `$F0`/`$F1`, with their new presses worked out over four pads |
| `$FD18` (bank 15) | a short entry in front of the reader that is used |
| `$FAF8`, `$FB7F` (bank 15) | two bank-switch stubs (to `$800C` and `$800F` of the bank pair 4/5) |

The reader the game does use (`$FD82`, `$FDA4`) ORs the expansion-port pads into pads 1 and 2, so a Famicom-style
third and fourth pad would steer players 1 and 2 (from the code).

## Music and sounds

Every sound goes through `$FA40` (A = number) to the engine in bank 10, which looks it up in a 64-entry pointer
table at `$8800`. Numbers `$01-$13` are music, `$14-$3E` effects, `$3F` and `$40` two more music-type entries; `$FC-$FF`
are commands. All 72 calls of `$FA40` in the US cart were listed: 64 load the number right before the call, and the
other eight take it from the area table `$F057` (35 areas: tracks 2, 4, 5, 6), the boss table `$B9B8` in bank 9
(tracks 7-11, through the jump at `$FFE0`, which has that one caller), three effect tables (`$90B0` bank 8, `$AACE`
and `$B428` bank 13), the pause (`$39`) and a zero. The engine can also start a sound from inside another one's data
(command `$19`, handler `$83DB`): with each of the 64 numbers played in Mesen, music for 40 seconds and effects for
7, that command never ran.

| Numbers | Requested? | |
|---|---|---|
| music `$0D-$11` | no request found | the five unused tracks (**Known**) |
| music `$0C` | no request found | its pointer is the same as track `$02`'s: a second entry for the same tune (★ New; US cart, the European table differs here) |
| effects `$15`, `$17`, `$18`, `$19`, `$1A`, `$1B`, `$1E`, `$21`, `$24`, `$25`, `$35`, `$36`, `$37` | no request found | 13 effects with data that nothing asks for (★ New; one unused effect was documented before) |
| `$3F`, `$40` | no request found | |
| everything else | yes | |

Street Gangs has the same 72 calls and the same request tables.

### What the unused ones are

`tools/rcr/sndlog.lua` asks for a sound in a running game (music stopped first with command `$FC`) and logs every
APU register write; `tools/emu/apu.py` renders the log to a WAV with its own model of the APU. The clips are in
`docs/audio/rcr/`. They come from that model, not from Mesen's audio output, and were not listened to here.

| Number | Channels | What the register writes show | Clip |
|---|---|---|---|
| `$15`, `$17`, `$18`, `$19` | pulse 2 | the same two-note blip as effect `$14`, which the game does use: last write on frame 12, with other pitches; on the second note `$15`, `$17` and `$19` write `$8C` to the sweep register where `$14` and `$18` write `$84` | `effect_15.wav` ... |
| `$1A` | pulse 2 + noise | noise with a stepping pitch and a tone; last write on frame 15 | `effect_1A.wav` |
| `$1B` | pulse 2 | a run of pitch changes; frame 22 | `effect_1B.wav` |
| `$1E` | triangle + noise | frame 47 | `effect_1E.wav` |
| `$21`, `$25`, `$35`, `$37` | noise | noise with a stepping pitch; frames 14, 65, 22 and 6 | `effect_21.wav` ... |
| `$24` | pulse 2 + noise | frame 54 | `effect_24.wav` |
| `$36` | triangle + noise | frame 49 | `effect_36.wav` |
| music `$3F` | pulse 1 volume only, pulse 2, triangle, noise | still playing after 30 s: a full tune (the first 20 s are in the clip) | `music_3F.wav` |
| music `$0C` | all four | its register log is the same as track `$02`'s, write for write | |
| `$40` | | not a sound: the last entry of the table points at `$88AA`, which is in the middle of other data. Asked for in a running game it wrote two registers and Mesen stopped producing frames altogether, twice | |

## Text

`tools/rcr/textdump.py` writes every string with a flag from the coverage runs (`disasm/rcr/text_us.tsv`: 910
strings, 298 read in the runs). The flag is weak evidence: the runs show little dialogue.

### The dialogue table

The bosses' lines, the gang turf lines and the ending are one table in bank 2: 171 pointers at `$8020`, one message
per slot. `tools/rcr/messages.py` lists it (`disasm/rcr/messages_us.tsv`).

- **29 of the 171 slots point at the `My name is Shin` line** (`$9430`). **Known**: prior art has the line and that
  the table points at it in several places. Added here: the count, and the slots (3, 11, 52, 53, 109, 117-122, 139,
  140, 147-149, 153, 154, 159-168 and 170).
- ★ **Four slots (104-107) are null pointers**, between Roxy's last line and Cyndi's first.
- ★ **Eleven slots hold only a speaker's name and an opening quote**, one after each boss's lines, and three of them
  are misspelled: `TRUK:` twice (slots 23 and 24, after Turk's three lines) and `BEBBY:` (slot 34, after Benny's).
  The others are `ROCKO`, `BLADE:`, `MOJO:`, `THOR:`, `BENNY & CLYDE:`, `IVAN:`, `OTIS:` and `TEX:`.
- ★ **Those stubs are a fifth set of lines the game never asks for.** Each boss has five lists of slots (table at
  `$9DF7`, bank 12): meeting him, meeting him again, beating him, beating him again, and a fifth. `$9DBF` has two
  callers, `$9C45` and `$9D89`, and they pass 0 or 1 and 2 or 3. The fifth list of Mojo, Turk, Rocko, Thor, Otis,
  Ivan, Tex and Benny & Clyde is that boss's stub and nothing else; Moose's and Benny's are a Shin filler slot;
  Blade's holds slot 20, Turk's first line, one past his own stub at 19. Slots 19, 24 and 34 are in no list at all.
  So a fifth occasion for a boss to speak was planned, given placeholder lines, and never wired up. No other code
  that sets the slot number (`$06BA`) was found to use these slots; the enemies' shouts and the turf lines come
  from their own tables.
- ★ Slot 110 is the same message as slot 100 (Roxy: "They're both clowns, but are very strong.").

36 of the messages were read in the coverage runs (with the boss-flag pass), none of them a stub.

## Graphics: a sixth of the tile ROM is not tiles (★ New); unused art not settled

`tools/emu/chrsheet.py` draws the CHR ROM (`img/rcr/chr_coverage.png`): grey for tiles the PPU fetched in play, blue
for tiles fetched only when poses and looks were forced (below), red for tiles never fetched. Of the 8,192 tiles,
337 are blank, 5,497 were drawn in play, 556 more only when forced, and 1,997 never. The play runs were the nine
coverage runs, the 35 areas with every boss flag set, the boss tour and the shop purchases below.

**Twenty-one pages are screen maps, not pictures.** These 1 KB pages look like noise on the sheet: `$14`-`$17`,
`$4B`-`$52`, `$5C`-`$5F`, `$65`-`$68` and `$6D` (1,344 tiles; 1,182 of the never-fetched ones are here). They hold the
layout of every screen in the game: see [the next section](#the-70-screens-kept-in-the-tile-rom--new). 44 tiles of
`$4C` and `$4D` were also fetched for drawing in play, which was not explained.

**Every head page belongs to a character the game's own lists bring in.** A character's look (`$04F9`) is its
number from the area's list (`$04F5`, copied at `$B42B`, bank 9), and the look picks the head pages from the tables
at `$B7D1` (looks 0-17) and `$B7E3` (18-30). The area lists at `$B548` hold every number from `$09` to `$18`: the
thirteen bosses, Roxy (`$17`), Cyndi (`$18`) and the last boss (`$16`), most of them as the fifth to come in, after
four of the gang. So none of the head pages is unused as a whole.

**Most of them were brought on screen** with `tools/rcr/bosses.lua`, and all of it counts as play on the sheet. The
script sets every flag but the boss's own, goes into his area, and plays a pad that walks to the nearest enemy and
hits him, with the gang's Stamina held at 1 once they are next to the player. That beats the gang, and the boss
then takes a slot.

**How the area is entered matters.** Asked for directly with the unused area routine, Thor (who is there from the
start) and the twins (who come in after the gang) sat in their slots with the game standing still: no speech, not
drawn, the player unable to move, and no tile from their pages in any run. Walked into from the neighbouring area,
with nothing else changed, they came on and fought: 64 tiles from Thor's page and 25 and 52 from the twins'. The
script now walks into all fourteen areas. Eleven are come into from the edge of a neighbour (every area was tried
in four directions to find them). The other three are behind doors, found by pressing Up at spots along the
neighbour: area 4 from area 3 at X `$0190`, and from the hall of area 32 area 33 at X `$0220` (and again at
`$02C0`) and the roof, area 34, at X `$03C0`. The pad walks to a door along the front of the area (depth `$50`),
because the back of area 32 is walled, and then holds Up.

**How a boss comes in** (★ New; bank 9, `$B3C8`, run for each of the two enemy slots every frame):

- **Only when the other slot holds none of the gang** (`$B437`). A boss given a slot while one of the gang is still
  in the other just keeps the slot and waits.
- **Only through his own slot** (`$B454`): for bosses `$09`-`$11` the table at `$B97A` gives slot 2 or 3 (2 for
  `$09`, `$0B`, `$0D`, `$0F`, `$11`; 3 for the others) and it is compared with the slot being run. Given the other
  slot, he never comes in.
- **At his own spot in the area** (`$BB35`): the table at `$BC43` has a place for each boss (X in two bytes, then
  depth), not the screen's edge. Look `$11` stands at X `$02E8` of area 29, look `$09` at `$0146` of area 5.
- **Some speak first** (`$BB08`, table `$BB1E`: bosses `$0C`, `$11`, `$12`, `$14` and `$15`). For those the game
  waits until the spot is on screen (`$B4A5`), asks for the message (`$0512`) and brings him in when it is done.

**What looked like the game standing still** was these waits and two faults of the pad, not a hang. The pad steered
by the low byte of X only, so in an area wider than a screen it stood where the boss's low byte said he was while
his spot was two screens away and never came on screen. And one of the gang, kept at 1 Stamina, can take hold of
the player from behind and never let go or go down, so his slot was never freed for the boss. The player could be
moved by hand all through it.

**The pad now** reads X as two bytes; walks to a boss who is waiting until his spot is on screen; frees the slot of
one of the gang who has had hold of the player for four seconds; stops holding its direction once inside an area,
does not press Up again beside a door it came through, and turns back at the edge it entered by; and when it cannot
reach somebody (a floor above, a wall between) he is put beside it. Two areas needed more. In the W.S.L. warehouse
(area 11) and at Sticksville (area 5) the count of enemies (`$04E1`) is held at 4 on the way in, so that the boss,
fifth on the list, is the first to come: in the warehouse two of the gang wait on the floor above, and at
Sticksville the gang would not cross the pit. There the pad goes up to the beam across the pit (depth `$66`-`$6C`)
before it leaves the ledge, and no higher, because the top edge is a way out.

**One pass now sees every boss** (the tour as it is, 3,600 frames an area). Two more faults of the pad came out of
running it whole. In area 29, come to after area 28, both of the gang stood off screen and did not come, and the
pad only went for enemies in view: after 50 steps with nobody in view it now walks to the nearer one. And area 22
is come into right beside its way out (X `$01C0`; the edge is at `$01D3`), which the pad's first steps to the right
went back through: it now takes no steps after that door and goes no further right than `$01C4` there.

**Every boss has now been drawn in play.** Counting every run, each boss page has given 27 to 64 of its 64 tiles:
32 for look `$09` (page `$54`) and 27 for look `$11` (page `$64`), which had two each, and 46 and 49 for looks `$0A`
and `$0C`, which had none. Turk's tiles come from an earlier version of the script that wrote the count of enemies
every frame.

**The ending was reached** (`ONLY = 34 KILL = true FR = 4200 CREDITS = 19000`), with the roof walked onto from
area 32. The last boss was there all along: his spot is X `$0060`, a screen to the left of where the roof is come
onto, and the pad took no notice of anybody off screen. It now walks to a boss who is in the area but not in view.
Come onto on foot, the roof also brings in one of the gang, who took hold of the player and kept the pad from the
boss; with `KILL` the pad now goes for the boss first and frees a holder's slot on the way.
He spoke, was beaten with his Stamina held at 1, spoke again, the two lines about River City came up, the credits
ran and THE END stayed on screen (`img/rcr/ending.png`).

**556 tiles were drawn only when forced**, so they are not shown to be used, and not shown to be unused either.
156 of them are in the screen-map pages, so they are not art: 400 are.
`tools/rcr/cov.lua` has two options for this: `POSES` gives every object each pose of its set in turn, and `LOOK`
gives every object one character look as the game picks its head pages (`$B797`; looks 0-30, each run over the
first four areas). Most of the blue is the head pages of the bosses and the poses that the runs' fights do not show.

- ★ **The pose tables are shorter than the pose byte.** The pose (`$D3`,X) has seven bits and the character set is
  `$CB`,X. Two routines read them. The one that writes the sprites is `$ED0E` (fixed bank), from 39 tables in bank 6
  (pointers at `$8000`): 63 poses for the two players (sets 0-2), 64 to 67 for the other characters (sets 3-7), 2 to
  11 for the things (sets 8-15), and the shops' sets below. The other, `$82E8` (bank 8, 18 tables at `$86D1`: 71
  poses for the characters, 8 to 15 for the things), runs on the same objects every other frame; what it is for was
  not worked out. The first forced runs here stepped through 127 poses, so half of them read their "pose" out of
  whatever follows a table. The option now stops at the count both tables have for the set, and the numbers here
  are from runs made again that way.
- **Which poses play showed** (`tools/rcr/poselog.lua` in front of the boss tour, the 35 areas with every flag, the
  two-player run and the menu run): counting every character set, 40 of the first 63 poses. The menu run, with the
  debug password's techniques, added none. ★ The 23 that nobody showed were drawn on player 1 (`tools/rcr/drawposes.lua`, `img/rcr/poses.png`: all 63, the unseen
  ones marked): 3, 8, 9, 13, 18 and 19 are views from behind and turns; 21, 22 and 62 lie on the ground; 23 is a
  crouch; 24-27 and 56-59 are a somersault; 28-31 are four frames of sparkles; 55 is a stand. They read as ordinary
  moves that the runs' random pad did not do (nobody there buys, is talked to, climbs or has a technique in use),
  not as unused art.

**Buying in the shops** (`BUY` in `tools/rcr/shops.lua`: the first six entries of each of the 24 shops, bought with
the pad) drew about a hundred more tiles of the shop pages `$70`-`$79`, and left 169 there. Shops with
sub-menus (the Sushi Bar, Merv's, Happy Feet) open a list of kinds first; `SUB` opens each kind and buys each of
its five entries (45 purchases), which drew ten more tiles. `tools/rcr/shopitems.lua` buys single entries with the
right waits and answers No to "Will that order be to go?" at Merv's and Hack's: every entry of those two eaten in,
and every entry of the Sushi Bar and Happy Feet, drew 39 more.

**How a shop's picture is made** (★ New). The frame and the room are background, from pages `$7C`-`$7F`. The
people and the thing on the counter are objects, drawn by `$ED0E` (fixed bank) from pose tables in banks 6 and 7
(39 pointers at `$8000`): the customer is set 26 (43 poses; set 27, with as many, was not seen), the thing bought is
set 28 (51 poses) and the shopkeeper one of sets 29-36 (6 or 8 poses). The sprite pages are `$70`, `$71` and two
more picked by the shop (`$B718`, bank 5: an index from `$B738`,X into pairs at `$B750`):

| Pages | Shops |
|---|---|
| `$72`, `$79` | 0-4 (the book stores), 13, 14, 15 |
| `$72`, `$73` | 5-9, 17, 18, 23 |
| `$78`, `$77` | 10, 12, 21 |
| `$72`, `$77` | 11, 20 |
| `$78`, `$79` | 16, 19 |
| page 0, `$77` | 22 (Pop's Health Club) |

So every one of the shop pages is used by some shop. `POSELOG` in `shops.lua` and `shopitems.lua` list the poses
shown while every entry of every shop was bought: 26 of the customer's 43, 48 of the things' 51, and 1 to 4 of each
shopkeeper's 6 or 8 (the health club's man only ever stands).

- **The thing's picture comes from a table**: `$B698` (bank 5), one pose for each of the 128 items (`$068F`).
  ★ Three of the 51 poses are in it for no item: **19, 29 and 37**. Pose 19 draws nothing. Pose 29 is a tall glass
  with pages `$72` and an ice-cream cone with `$78`; pose 37 is a dish with `$72` and a comb with `$78`
  (`img/rcr/shop_unused.png`, drawn by putting the pose in by hand). No item's entry leads to those four
  pictures, and the thing's pose (`$DA`) is stored in two places only in banks 4 and 5: this table and the 9 below.
- **Merv's and Hack's show one picture for everything while the order is to go**: before the table is read, `$B65D`
  tests bit 6 of `$0687` and bit 6 of the shop's byte at `$94C8`, which only shops 17 and 18 have, and with both
  set the pose is 9 whatever was bought. Eaten in (No to "Will that order be to go?"), each thing shows its own
  picture: all 24 entries of the two shops were bought that way and gave the poses the table has for them (2 for
  the burgers and the Chickwich, 3 for the drinks, 5 Milk, 6 Merv Fries, 7 Biscuits and Corn Cobber, 8 Merv Rings
  and Apple Pie, 42 the chicken). The Prawn (21) and the Army, Texas and Mod Boots (34, 33, 32) showed theirs too.
  So the three poses above are the only ones of the 51 that no purchase shows.
- `tools/rcr/shopposes.lua` draws every object in every pose of its set in each of the 24 shops. Of the 141 tiles
  of the shop pages that no purchase drew (102, once the meals were eaten in), 83 came up that way and 19 did not:
  no pose a shop's objects have can show those 19 with that shop's pages. The 83 are an upper bound, not a count of
  used tiles: a pose made for one pair of pages was also drawn with the others.

**Long fights** (`LONG = true FR = 9000`, one run for each boss area: the boss's Stamina is kept up for about two
and a half minutes of fighting) moved 20 tiles from forced-only to drawn in play and drew 6 that had never been
drawn.

**The tiles no run drew, sorted** (★ New; `tools/rcr/chrleft.py`, `img/rcr/chr_left.png`: forced blue, placed by a
screen map green, the rest red). Outside the screen-map pages 815 tiles of art were never drawn:

- **295 are copies**: the same 16 bytes as a tile that was drawn in play, somewhere else in the ROM.
- **1 is placed by a screen map** (page `$12`): a part of a screen not walked to.
- **519 are neither**: no run drew them, they are no copy of a drawn tile, and none of the 70 screen maps uses
  them. That does not make them unused (sprites and the text are put up by code, not by the maps):

| Where | Tiles | What they are |
|---|---|---|
| the font kept with each area's background (pages `$02`-`$3F`) | 139 | in every copy the same ten: `q`, `1`, `4`, `5`, `6`, `8`, `9` and three marks (`$B8`, `$BC`, `$BD`). None of the 171 lines of dialogue has one of them. Not art. |
| the area backgrounds (pages `$00`-`$3F`) | 175 | two to thirteen tiles a page, pieces of signs and scenery that no screen is built from |
| page `$41`, with the sprites | 12 | a row of digits, `0`-`9` with a dot and `!` before them. Known. |
| pages `$60`-`$63` (title, mugshots, ending) | 85 | the two heroes in their Japanese uniforms and other figures (known), and 20 letters of a capital alphabet of which only `E N P R S T` were drawn (PRESENTS) |
| the shop pages `$70`-`$79` | 102 | pieces the 24 shops' pictures did not show in any purchase (a cone, boots, a fish and others), and the figures in pages `$73` and `$79` (the woman is known) |
| the menu font (pages `$7C`, `$7E`) | 6 | `J`, `Q`, `X` and marks: letters no menu text has. Not art. |

- The 561 there were before the forced runs were made again were looked for in the Japanese ROM: 85 are not in it at all (47 of them letters and marks of
  the fonts, 26 in the shop pages, 12 in the area backgrounds), 88 were drawn there, the rest are there and were not drawn (the Japanese game was played far less:
  the coverage runs and its ending, which the tour also reaches, to the credits and 完).

What is left: 400 tiles of art seen only with poses or looks forced, and the 519 above, of which 374 are art.
The shops, the bosses, the walk into every area and both endings have been played. The digits, the uniformed
heroes and the woman are known unused art, and the four pictures of things above are shown unused by the item
table; for the rest "not drawn here" is all that is shown.

**The tile log is kept between runs** (★ a fault found in these tools, now fixed). Mesen saves its code/data log
beside itself when it closes and loads it again for the same ROM, so a run's log held every earlier run's as well.
Checked on the dumps kept, in the order they were made: each holds the one before it, except one made on 11
November after the first forced runs, where the log starts again from nothing. So every play dump since is a sum
of play runs, which is what the sheet adds up anyway, and none of them holds one of those forced dumps. The play
runs made after the shop poses were forced were spoiled: they were thrown away and made again. The runners
in `tools/emu/` now delete the saved log before each run.

## The 70 screens kept in the tile ROM (★ New)

`tools/rcr/areas.py` decodes them and draws them (`img/rcr/screens.png`, in greys: the palettes are not read).

The table at `$C959` (bank 14) has 70 entries of six bytes: the map's address, the first of four 1 KB CHR pages to
put at `$1000`-`$1FFF` while the map is read, a byte kept in `$0518`, and the two 2 KB background pages. `$C705` loads
entry A. An address below `$8000` is read through the PPU data port (`$C8DB`): the game points the PPU at the tile
ROM and reads the map out of it. The map is a list of commands (`$C7F2`):

| Bytes | Meaning |
|---|---|
| `00 00` | end |
| `00 2x yy` | the write address becomes `$2xyy`, a name table |
| `00 hh ll` | run the list at `$hhll`, then carry on |
| `01`-`3F`, v | v, that many times |
| `40`+n, n bytes | the n bytes as they are |
| `80`+w, h, v | v, w × h times |
| `C0`+w, h, w bytes | the w bytes, h times |

Every one of the 70 decodes to exactly 1,024 bytes, one name table with its colour table, and stops on an end
command. Entries 0-37 are area screens, most of them in pairs that fill the two name tables side by side; 38-69 are
the shop frames (one for each kind of shop), the title, TECHNOS JAPAN PRESENTS, the mode select, the status, level,
password and help screens, Slick's letter, THE END and the two portraits below. The 70 maps read 19,159 of the
21,504 bytes in the 21 pages; what they leave is the end of six pages (`$17`, `$4E`, `$52`, `$5F`, `$66`, `$68`),
mostly zeros.

Checked against the game two ways: the pictures match the areas and screens as they appear, and
`tools/rcr/rd2007.lua` counted 7,976 bytes read through the PPU while the opening screens and five areas loaded, all
from these pages.

**Entry 69 is the hidden portrait screen** of [the STATUS screen code](#hidden-screen-known): two portraits with くにお and
りき under them. It is asked for in one place, `$B963` (bank 11), right after the check for that code.

## Game Genie (Known)

The six official codes all patch the new-game values at `$F6D5` (bank 15); address and compare byte of each match
the cart. Not run here.

| Code | Patch | Effect |
|---|---|---|
| `TOSNAVYE` | `$F6D8`: `$0F` → `$1E` | both players start with 30 in all eight stats |
| `LVNYIVYL` | `$F6F5`: `$3F` → `$63` | Stamina and Max Power start at 99 |
| `AGENAYAZ` / `AGOYYYAZ` | `$F708` / `$F717`: `$20` → `$40` | player 1 / player 2 starts with $40.00 |
| `PAENIYAA` / `PAONGYAA` | `$F70D` / `$F71C`: `$00` → `$01` | player 1 / player 2 starts with $100 more |

## Tools

- `tools/m6502.py --mmc3 <rom> <out.asm> [entries.txt]`: listing; `cdl` merges Mesen code logs into the entries.
- `tools/rcr/run.sh script.lua [us|eu]`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `tools/rcr/cov.lua`: the coverage runs (`MODE`, and `FLAGS`, `POSES`, `LOOK` for the area runs);
  `tools/rcr/rd2007.lua`: the CHR pages read as data.
- `python tools/rcr/areas.py <rom.nes> out.png`: the 70 screen maps decoded and drawn.
- `tools/rcr/bosses.lua`: the boss tour (`ONLY = <area>` for one, `KILL = true` to hold the bosses' Stamina at 1 too,
  `CREDITS = <frames>` to let the ending run after the last fight, `LONG = true` to keep the bosses up for a long
  fight). `tools/rcr/shops.lua` with `SUB = true` buys from the three shops' sub-menus.
- `tools/rcr/chrleft.py <rom> out.png <chrhex> ... +<chrhex> ...`: sorts the tiles no run drew and draws them.
- `tools/rcr/shopposes.lua`: every pose in every shop. `tools/rcr/shopitems.lua`: single purchases, eaten in.
- `tools/rcr/poselog.lua`: the poses a play run shows. `tools/rcr/drawposes.lua`: player 1 drawn in given poses.
- `tools/rcr/password.mjs`: `encode`, `decode`, `validate`; `node tools/rcr/pw.mjs CODE` explains a password,
  `node tools/rcr/pw.mjs '{"punch":63,"money":500}' [key]` makes one.
- `node tools/rcr/test_password.mjs`: round trips. `node tools/rcr/fuzz.mjs [n] [seed]`: random passwords through
  the game's decoder in Mesen (600 run: 202 accepted, 398 refused, the game and `password.mjs` agree on all of them
  and on every stat). `node tools/rcr/test_codes.mjs [us|eu]`: ten passwords typed with the pad (10 of 10 on each
  cart).
- `tools/rcr/cov.sh [us]`: the coverage runs. `tools/rcr/deadcode.py --mmc3 <rom> <cdlhex> ...`: code that never
  ran. `tools/rcr/textdump.py <rom> [<cdlhex> ...]`: the strings, with a read flag.
- `tools/rcr/messages.py <rom> [<cdlhex> ...]`: the dialogue table. `tools/rcr/shops.lua`: every shop by number.
- `tools/rcr/sndlog.lua` (with `IDS = {...}` and `STOP = 0xFC` put in front) logs a sound's APU writes;
  `python tools/emu/apu.py log.txt outdir` renders them to WAV.
- `python tools/emu/chrsheet.py <rom> out.png [<chrhex> ...]`: the CHR ROM as a picture, never-fetched tiles in red
  (`cov.lua` and `shops.lua` write the `.chrhex` logs).
- `tools/gg.py`: Game Genie codes to address, value and compare byte, and back.
