# Downtown Nekketsu Monogatari (Famicom, 1989): passwords and secrets

The Japanese original of River City Ransom. Same engine, same RAM for the stats and menus, a different and shorter
password. Everything here comes from the cart's code (`tools/m6502.py --mmc3`, listing in `disasm/rcr/jp.asm`) and
from Mesen 2 runs (`tools/dnm/run.sh`, which prepends `tools/emu/lib.lua`, `tools/rcr/lib.lua` and `tools/dnm/lib.lua`). Prior art: a
published article on the game, in `res/`. Marks: ★ **New**, **Known** (prior art has it; the mechanism is added
here). See [rcr.md](rcr.md) for the US and European carts.

| Dump | MD5 |
|---|---|
| Downtown - Nekketsu Monogatari (Japan) | `9919775c755a296c2e996caa90c3c8eb` |

## The password

Code: `$BD15` in bank 7 (encoder, both players), `$BE02` in bank 3 (decoder; its only exit is the `RTS` at `$BF42`),
`$B014` in bank 3 (applies both players' passwords). `tools/dnm/password.mjs` does both directions;
`node tools/dnm/test_password.mjs` round-trips 20,000 states, `node tools/dnm/fuzz.mjs` runs random passwords through
the game's own decoder in Mesen (300 run: 103 accepted, 197 refused, the game and `password.mjs` agree on every one,
on the decoder's error count and on every stat) and `node tools/dnm/test_codes.mjs` types seven with the pad.

The password screen is the second entry of the Start menu, as in the US game: one password per player, END on
player 1's moves on to player 2's, END there applies both.

- **17 kana in three rows, 5-7-5.** Each is one of 75 values: 0-49 are あ to ん in keyboard order (46 kana) then
  っ ゃ ゅ ょ; 50-64 が to ど; 65-69 ば to ぼ; 70-74 ぱ to ぽ (tiles `$C0-$F1`, `$75-$83`, `$89-$8D`, `$39-$3D`;
  `$BE11`).
- **It holds twelve bytes**: the eight stats, Stamina and the three money bytes. **No belongings, no techniques, no
  beaten bosses and no Max Power**: a password leaves those as they are (★ New: the three longer rows of the US
  password are exactly what was added).
- **Value 14 is the key** (0-63, from the counter `$052B`); every other value except 16 and 17 is XORed with it.
- **Value 13 is the check**: the twelve bytes added up, low 7 bits.
- A byte XORed with the key can reach 127, more than one kana holds, so the encoder subtracts 75 once when it has to
  (`$BE72`) and keeps a bit saying so. Those bits, and bit 7 of each money byte, fill values 15, 16 and 17.

| Value | Holds |
|---|---|
| 1-8 | Punch, Kick, Weapon, Throwing, Agility, Defense, Strength, Will Power (0-63) |
| 9 | Stamina (0-127) |
| 10, 11, 12 | the money bytes, low 7 bits: tens and ones, thousands and hundreds, ten-thousands (BCD; every digit is checked, unlike the US game) |
| 13 | check |
| 14 | key |
| 15 | bit 7 of the three money bytes (bits 5-3) and the minus-75 bits of values 1-3 (bits 2-0), itself XORed with the key |
| 16 | the minus-75 bits of values 4-9 |
| 17 | the minus-75 bits of values 10-15 (the key's own bit is ignored) |

Every key carries every state, so each state has 64 passwords and all of them can be typed.

### The small vowels (★ New)

ぁ ぃ ぅ ぇ ぉ are on the keyboard, but their tiles (`$B5-$B9`) are not in any range the decoder takes: a password
with one in it is always refused. Typed in Mesen.

### What a wrong password does

The decoder counts errors in `$2A` (a refused kana, the check, a stat over 63, Stamina over 127, a money digit over 9)
and the screen says the password is wrong whenever the count is not 0. Before it returns it also cuts the decoded
values down (stats and Stamina halved, money reduced, `$BF07`), unless the error count happens to equal the check
value. Nothing reads those cut-down values on the normal path.

## The copy trick (Known; the mechanism is ★ New)

Type any kana in the first twelve positions with the rest blank, then **COPY (うつす), END (おわる), COPY, END**.
The game goes back to the menu with stats no password could give.

Why: COPY trades the two players' passwords on the screen. Pressed before each END, it makes each END check the other
player's password, which is the valid one the game wrote itself. `$B02B` then loads player 1 from player 1's buffer,
which by then holds the twelve kana as typed, never decoded: **each stat is its kana's tile AND `$3F`, Stamina the
tile AND `$7F`, and the three money bytes the tiles themselves.**

- Twelve だ (tile `$7F`): every stat 63, Stamina 127, money bytes `$7F $7F $7F`. Typed in Mesen
  (`img/dnm/copy_da_typed.png`, `img/dnm/copy_da.png`).
- Plain kana あ to ょ give stats 0-49, が to だ 53-63, ぢ づ で ど 0-3, ば to ぼ 9-13. `copyKana()` in
  `password.mjs` picks the kana for a value.
- A second mixed password (`あぱだんかどばぽだぱばど`) was typed too and matched.

### COPY loses the ゜ mark (★ New)

When COPY redraws the two passwords it keeps ゛ but drops every ゜: ぱ ぴ ぷ ぺ ぽ arrive as は ひ ふ へ ほ (the mark
tile `$AE` above the kana comes back as a plain `$AC`; name table read in Mesen before and after). So a real
password that contains one of those five kana is a different, almost always wrong, password after it has been
traded to the other player.

## Tools

- `tools/dnm/password.mjs`: `encode`, `decode`, `validate`, `copyTrick`, `copyKana`.
- `tools/dnm/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `node tools/dnm/test_password.mjs`, `node tools/dnm/fuzz.mjs [n] [seed]`, `node tools/dnm/test_codes.mjs`.
