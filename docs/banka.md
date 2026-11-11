# Shin Nekketsu Kouha: Kunio-tachi no Banka (Super Famicom, 1994): passwords

From the cart's code (`tools/s65816.py`) and Mesen 2 runs (`tools/banka/run.sh`). No prior art on the game is in
`res/`, so everything here is marked ★ **New**.

| Dump | MD5 | Password check | Password maker |
|---|---|---|---|
| Shin Nekketsu Kouha - Kunio-tachi no Banka (Japan) | `73754658aae9024f23570b494ee86f01` | `$818ED9` | `$80C6C6` |

The cart has no save. The pause screen shows a four-digit password, and the title menu's third and fourth entries
(continue with one or two players) take one: Start opens the box, Up and Down change a digit, Left and Right move,
Start enters it.

## The password (★ New)

| Digit | Meaning |
|---|---|
| 1 | the scene, units |
| 2 | nothing: a random digit (but see scene 0) |
| 3 | the scene, tens |
| 4 | odd = EASY, even = NORMAL; the rest of it is random |

- **The scene** is a number from 0 to 62 (`$7E`). The maker takes its two digits from a table of four bytes a scene
  at `$81B24D`; the check puts them back together with a table of tens (`$818F38`).
- **Digits 2 and 4 are random.** The maker asks the random number routine for a digit below 10 for each
  (`$80C6EA`, `$80C6FD`), clears the low bit of the last one and adds the EASY bit (`$83`). That is why the same
  place gives a different password each time you pause: `3204` and `3608` were both shown in the first cell.
- So **every scene has 100 passwords**, 50 for each difficulty, and 5,940 of the 10,000 numbers are accepted.
- **Scenes 49, 50 and 51 are refused**: the check looks the scene up in a table at `$809677` and refuses the three
  entries marked `$0E`, and anything from 63 up. The maker's table has 66 rows, and row 49 holds scene 48's digits.
- **Scene 0** is the motorbike ride before the title, and a new game starts at scene 2, so the game never shows a
  password for it (for scenes 0 and 1 it would show `0?0?`). The check takes it all the same, and there the second
  digit is used: it must be 5, 6, 7 or 9, and 5 less than it goes to `$0144` (0, 1, 2 or 4; 8 is refused, lower digits
  too). The maker does the reverse, `$0144` + 5, when digits 1 and 3 are both 0. A new game has `$0144` at 0. What
  the value does was not worked out: the code reads it in about twenty places.
- EASY and NORMAL are otherwise chosen with Left or Right on the title menu's first two entries (`$818C5E`).
- A refused password buzzes (sound `$59`) and the four digits go back to blank.

All 60 accepted scenes, each ten seconds after its password was entered (`img/banka/scenes.png`, scenes 0-9 in the
top row, 49-51 left out):

![scenes](img/banka/scenes.png)

## Checks

- `node tools/banka/test_password.mjs`: the three tables against the ROM, and all 10,000 numbers through the codec.
- 700 passwords put to the game's own check in Mesen (every pair of scene digits with seven pairs of the other two):
  417 accepted, and scene, difficulty and `$0144` all as `password.mjs` gives them, 0 mismatches.
- Every accepted scene loaded once (the picture above).
- `0620`, `2640`, `1561` and `3004` typed with the pad (`tools/banka/test_codes.lua`): scenes 20, 42, 61 on EASY and
  3, and the pause screen then showed `0326`, `2546`, `1669` and `3604`, which decode to the same scenes
  (`img/banka/0326.png` and the other three).

## The other Super Famicom games

Read from the cart headers: Shodai Nekketsu Kouha Kunio-kun, Kunio-kun no Dodge Ball da yo Zenin Shuugou! (both
versions) and Downtown Nekketsu Baseball Monogatari have battery-backed save RAM. Kunio no Oden has none, like Banka;
it was not looked at.

## Tools

- `tools/banka/password.mjs`: `encode(scene, easy, d2, d4)`, `decode(code)`.
- `tools/banka/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set). Mesen needs a pad
  plugged in for Super Famicom games; the setting is in the script's header.
- `python tools/s65816.py <rom.sfc> <outdir>`: the 65816 disassembler.
