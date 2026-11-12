# Nekketsu Kakutou Densetsu (Famicom, 1992): the fighter password

Everything here comes from the cart's code (`tools/m6502.py --mmc3`) and from Mesen 2 runs (`tools/kakutou/run.sh`).
No prior art on this password was found in `res/`, so everything below is marked ★ **New**.

| Dump | MD5 | Password code |
|---|---|---|
| Nekketsu Kakutou Densetsu (Japan) | `c56d957bbe700b422f97cd8fe4515c54` | encoder `$8C01`, decoder `$8D22`, bank 8 |

## Where it is

- **Shown** on a fighter's status screen, under PASSWORD: 12 kana.
- **Typed** on the fighter screen that comes up after the mode and player choice: pick Password instead of Edit, type
  the 12 kana and press END. The same keyboard takes the name in Edit (`$9728`; typed tiles at `$06AD`, the ゛ ゜ marks
  at `$06C7`, the finished password at `$05DC-$05E7`).

## What it holds (★ New)

Kana are tile numbers in the usual kana order from ぁ = `$31`, so が is か + 1. A password uses ぁ (`$31`) to ろ (`$7D`).

| Kana | Holds |
|---|---|
| 11 | the key, ぁ to ぎ (`$31-$3E`) |
| 12 | the check: kana 1-11 added up, AND 63, + `$31` (`$8D35`) |
| 1-10 | each minus the key is a 6-bit value (`$8D72`); 64 or more is refused |

The 60 bits, in order (`$8D8D`, shift counts at `$8E84`):

| Bits | Field | Record at `$05AC` |
|---|---|---|
| 2 | blood type: 0 A, 1 B, 2 O, 3 AB | byte 0 |
| 40 | the name: five tiles, blank = 0, ー = `$0B` | bytes 1-5 |
| 5 | level - 1, so levels 1-32 | byte 6 |
| 4 | birth month | byte 7 |
| 5 | birth day | byte 8 |
| 2 | style: 0 all-round, 1 punches, 2 kicks, 3 throws | byte 9 |
| 2 | never read | |

The stats, the star sign and the special moves are not in the password: the game works them out again from the name,
the birthday, the style and the level (`$8E94`, `$9E68`).

- ★ **56 passwords for every fighter.** The game picks the key as a random number AND `$0D` (`$8C55`), so it shows 8
  different keys; the decoder takes all 14 from ぁ to ぎ. With the two unread bits that is 56 spellings.
- ★ **A name can only use kana the keyboard has**: `$8E13` refuses a name tile that is not blank, ー or ぁ-ん, and
  also refuses ゎ, ゐ and ゑ.
- ★ **The name りき sets blood type 4**, shown as ? (`$8DFF` compares the name with `$7A $3D` and three blanks). The
  password's two bits cannot hold a 4, so it is put back each time from the name.
- ★ **A fighter named after one of the cast is that character**, portrait and stats (the decoder's result is 2
  instead of 0). The cast is a table of 18 at `$8AE1`: the sixteen fighters of the partner screen, then the two
  bosses. Loaded for くにお, りき, しばた, おおくま, ひめやま, とらいち and とらじ.
- ★ **The bosses are playable.** A password with the name とらいち or とらじ gives the boss: HP 255 and stats of
  82-101 for Toraichi at level 1, HP 254 for Toraji. Their status screen leaves the PASSWORD line blank, so the game
  never shows one for them, but one made by `password.mjs` loads (`img/kakutou/toraichi.png`).
- ★ **The partner's password** (the game offers to take one after yours). In a one-player game `$B369` only accepts
  one of the sixteen regular fighters, with that fighter's own blood type, style row and star sign; anything else gets
  "in 1P mode this password cannot be used as a partner". The level is not checked, so a level 32 Riki or Ookuma
  loads as a CPU partner (`img/kakutou/partner.png`). Ookuma with the wrong birth month was refused.
- ★ **Any style for any fighter.** In Edit the style is worked out from the fighter's own stats: whichever of three
  stats leads the others by 9 or more, or all-round when none does (`$8F01`). The password just carries the two bits,
  so any fighter can have any style. Four passwords for the same fighter, one per style, gave throws 37 / 37 / 37 / 67,
  punches 34 / 54 / 24 / 24 and kicks 25 / 25 / 55 / 25.
- ★ **Levels up to 32.** A level 32 fighter has HP 255 and stats of 96-99.
- ★ **The birthday is not checked.** Month 0-15 and day 0-31 are taken as they come: month 0, day 0 is accepted, and
  month 15, day 31 shows a broken star sign and portrait.
- ★ **A wrong password gets no message**: the screen goes back to asking for a name.

## Where the stats come from (★ New)

Read from `$8E94` and `$91E9`. Checked in Mesen: thirteen passwords loaded and the fighter's stat bytes read back
(`$05EB` HP, `$05EF` punches, `$05F3` kicks, `$05F7` throws, `$05FB` defense, `$05FF`), every one as the tables give.
The blood type, the birthday and the level did not change these bytes; the status screen shows a few points more
on top, which was not traced.

- Each letter of the name picks a number from its own table of 81 (one entry per kana, plus blank and ー):

| Letter | Table | Sets |
|---|---|---|
| 1 | `$9196` (6-11) | `$05FF`, which the speed is built from |
| 2 | `$8FF7` (150-203) | HP (`$05EB`) |
| 3 | `$909D` and `$9143` | kicks (`$05F3`) and defense (`$05FB`) |
| 4 | `$904A` | punches (`$05EF`) |
| 5 | `$90F0` | throws (`$05F7`) |

- In Edit the style is then worked out from the last three: the one that leads both others, if it leads by 9 or more
  (`$8F01`).
- The style bonus (`$91E9`): style 1, 2 or 3 adds 30 to punches, kicks or throws. Style 0 is meant to add 10 to all
  three, but the loop that does it stops after punches unless the fighter's worked-out style is also 0. That is why
  the all-round password for きがぱ, whose own style is throws, showed 10 more on punches only.

## Checks

- `node tools/kakutou/test_password.mjs`: tables against the ROM, 20,000 round trips, the fixed cases.
- 360 passwords put into the keyboard's buffer in Mesen and the fighter record read back: 150 valid fighters with
  every key, 150 random kana, 60 with a right check kana and random contents. 0 mismatches with `password.mjs`
  (`tools/kakutou/fuzz.lua`, `fuzz.mjs`).
- 7 passwords typed with the pad through to the status screen (`tools/kakutou/test_codes.lua`; `img/kakutou/max.png`,
  `img/kakutou/kunio32.png`, `img/kakutou/riki.png`, `img/kakutou/m15d31.png`), and the password the game showed for a
  fighter made in Edit typed back in.

The partner check is only made in the one-player game: `$9920` goes to it when `$0645` is 0 and the password is the
second fighter's, and otherwise to the ordinary path (`$B3BA`), which takes any valid password. So in a two-player
game the second fighter is not restricted. Read from the code, not run.

### The best name (★ New)

`node tools/kakutou/names.mjs [name ...]` reads the tables and lists the highest and lowest kana for each letter:

| Letter | Sets | Range | Best | Worst |
|---|---|---|---|---|
| 1 | speed base | 6-11 | ご ま や よ れ | ぇ お か ぎ せ ぜ ぞ た ひ ぴ ほ |
| 2 | HP | 150-203 | つ | お |
| 3 | kicks | 20-40 | ど な | う か ざ す ず た ぢ づ ば ひ も ゆ |
| 3 | defense | 21-52 | だ | び |
| 4 | punches | 13-40 | げ ざ に | べ |
| 5 | throws | 20-44 | ゅ | い か き ず ぢ は む ょ ら ー |

So ごつどげゅ has the most of everything but defense (HP 203, kicks 40, punches 40, throws 44, defense 38), and
ごつだにゅ trades kicks for the best defense (kicks 26, defense 52). Both were loaded: the bytes read 203 / 70 /
40 / 44 / 38 and 203 / 70 / 26 / 44 / 52 with the punch style's 30 added. A name shorter than five letters takes
the blank's entry for the missing ones, which is never the best.

Not settled: whether play can reach level 32. No code that writes the level byte directly was found; it is
reached through a pointer, and that was not followed.

## The level-up message can run the script as code (★ New)

The message reader (bank 5, `$A595`) takes a tile from `$F0` up for a command and jumps through a table of ten
(`$A71C`) with no bounds check. After a match the game prints each fighter's level gain as the tile gain + 1
(`$B8A7` in bank 9). For a level 32 fighter that tile came out as `$FF`, the sixteenth "command", whose table entry
is whatever follows the table: the jump goes to `$A960`, in the middle of the opening letter's text. Traced in
Mesen: `$A960` is run once, the bytes there (a `BRK` among them) happen to come back, and the line carries on with
the number left blank. Only `$FF` was seen; `$FA`-`$FE` would jump to `$84A9`, `$8B8D`, `$A906`, `$8DFF` and
`$0691`.

## Tools

- `tools/kakutou/password.mjs`: `encode(fields, key, spare)`, `decode(code)`, `nameTiles`, `nameText`.
- `tools/kakutou/run.sh script.lua`: a Lua script headless in Mesen 2 (`MESEN`, `SCRATCH` set).
- `node tools/kakutou/fuzz.mjs gen 300` makes the list for `fuzz.lua`; `fuzz.mjs check out.txt` compares.
- `node tools/kakutou/build_codes.mjs lua` makes the list for `test_codes.lua`.
