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

Not looked at: the format of the text tables, and the three Double Dragon games.
