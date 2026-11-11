# Kunio no Oden (Super Famicom, 1994)

A falling-block puzzle game. 512 KB LoROM, no save memory, and no password screen: the title menu has 1P ぷれい,
2P たいせん and おまけ モード, and the menus take Start. No prior art on it is in `res/`.

## The hidden staff roll (★ New)

**In おまけ モード, on the last track, hold L + R and press A, B, X, Y: the staff roll plays, with the song
Lover to Friend and its words on screen** (`img/oden/code.png`).

おまけ モード is a music player with nine tracks (`img/oden/player.png`): Left and Right change the track, Up and
Down switch stereo and mono. The track number is `$10BD`, 0 to 8, and Left from the first track wraps to the last,
Lover To Friend.

The check is at `$81B6BD`, run every frame of the player:

- the track must be 8, or the step counter `$1173` is cleared;
- L and R must both be held (`$2D` AND `$3000`), or it is cleared;
- each new press is compared with the next entry of the table at `$81B6FC`: A, B, X, Y. A right press moves on one
  entry; a wrong press goes back to the second entry, not the first. Pressing L and R is itself a wrong press, so
  in practice the A is never matched and it is B, X, Y that count;
- after the fourth, `$1171` is set to `$8000`. The player then leaves as if Start had been pressed (`$81B306`) and
  goes to the staff roll (`$012E` = 3) where it would have gone back to the title.

Entered with the pad in Mesen (`tools/oden/code.lua`): the counter read 1, 1, 2, 3 and then 4 (after L + R, A, B, X, Y), the flag was set, and the song's
title card and the staff names followed. A track takes a few seconds to load and the game reads no presses while it
does, so the code has to wait for the music to start. Not checked: whether the same staff roll is the one shown
after the one-player game is won, and what the flag does at its three other tests (`$81B352`, `$81B85A`, `$81CB1C`).

## What else was looked at

- The pad is read at `$80A949` into `$39` (pad 1) and `$3B` (pad 2); the game swaps the two bytes, so in its own
  variables A is `$8000`, X `$4000`, L `$2000`, R `$1000`, B `$0080`, Y `$0040`, Select `$0020`, Start `$0010`.
- A scan of the ROM for a pad word tested against two or more buttons found only the L + R test above. A code
  checked another way would not show in that scan.

## Tools

- `tools/oden/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `tools/oden/code.lua`: the code, entered with the pad.
