# Double Dragon & Kunio-kun: Retro Brawler Bundle (Switch, 2020): what is inside

Looked at to see whether the bundle's official English versions change the passwords. From the owner's own dump of
the cartridge, unpacked with their own keys; nothing from it is in this repository.

## The English versions are not ROMs

- The game is a Unity program with its own NES emulator. The fifteen Kunio-kun and Technos NES games are stored
  inside the program file as plain ROM images without the 16-byte header.
- ★ **Fourteen of the fifteen are byte for byte the original carts**: the same bytes as the Japanese (or, for
  Renegade, River City Ransom, Super Dodge Ball and Crash 'n the Boys, the US) dumps in `roms/`. The fifteenth,
  Nekketsu Kakutou Densetsu, differs in six bytes of graphics and nothing else.
- Each game is stored once. There is no second, translated copy of any of them.
- The translation is done by the emulator while the game runs: the program has a class per game named
  `..._ENGLISH_LOCALIZE_STATE_01` (eleven of them), and each ROM is followed by tables of ROM address ranges, the
  pieces of text the emulator swaps. The bundle also offers Chinese and Korean, which could not be drawn from a
  Famicom cart's own letter tiles.

So there is no "official translation" ROM file to take out of the bundle, and none was made here.

## What that means for the passwords

The code that reads and checks a password is the original cart's, unchanged, so every password and code in this
repository for the Japanese carts is valid in the bundle's versions of those games by construction. What the
English mode puts on screen in place of the kana keyboards (Downtown Nekketsu Story, Nekketsu Fighting Legend) was
not seen: that needs the bundle itself running.

## Can the English be turned into patches? (looked at for Ike Ike! Nekketsu Hockey-bu)

**Not by taking it out of the bundle: the English text was not found in it.**

- ★ **The games are not emulated instruction by instruction: they are recompiled.** Ahead of each ROM the program
  has sparse tables, one entry for each address of the cart's code, pointing at small native functions (one sets
  the program counter to `$8006` and takes three cycles off a counter, and so on). The ROM image is kept beside
  them as data for the game to read.
- **The tables after the ROM are a map of the cart's text.** For Hockey-bu: 183 addresses of the dialogue strings
  (the first is ROM offset `$7083`), 25 more of names and short labels, and a matching list of 208 end addresses,
  then three shorter lists that were not worked out. The strings come to 3,987 bytes in all; the longest is 85
  bytes and half are 8 or less.
- The class named `CFc_Hockeybu_ENGLISH_LOCALIZE_STATE_01` is only the save-state record of a text engine shared
  by all the games (fourteen fields, 1 to 8 bytes each).
- **Where the English words are was not found.** Every file of the dump was searched for English as plain text,
  as 16-bit and 32-bit characters, as gzip or zlib data, and as bytes in the cart's own letter codes. The only
  English is the menus, the manuals and the achievements (a text list of about 1,300 entries); none of Hockey-bu's
  dialogue is among them. It may be drawn from pictures or built by code; that was not followed further.

So a patch cannot be made by lifting the bundle's translation. What the bundle does give is the list of every
string in the cart with its start and end, which is the tedious half of a fan translation. The cart itself has ten
runs of unused bytes of 64 or more, 8,966 bytes in all (the largest 3,834), against 3,987 bytes of Japanese text,
so a translation written fresh has room to go in. Not looked at: whether the cart has Latin letter
tiles, and how its text boxes wrap.

Not looked at: the three Double Dragon games.
