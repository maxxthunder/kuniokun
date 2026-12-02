# Nintendo World Cup / Nekketsu Koukou Soccer-bu: World Cup Hen (Game Boy, 1991): passwords

From the carts' code (`tools/sm83.py`) and Mesen 2 runs (`tools/gb/run.sh`). Prior art: a saved cheats page for the
Soccer Hen games in `res/` lists the match codes for matches 2-12 and the thirteen team codes (**Known**). How the
check works, the wrong password, the shared tables and the pi digits are ★ **New**.

| Dump | MD5 | Password check |
|---|---|---|
| Nintendo World Cup (USA, Europe) | `c9200b1be878f079cee6cbebbeaa27ea` | `$712D`, bank 3; tables `$02C7` and `$02E8` |
| Nekketsu Koukou Soccer-bu - World Cup Hen (Japan) | `3593f45c94d5b612c7864e5181c7aeff` | `$71AB`, bank 3; the same two tables |

This is the only one of the seven Kunio-kun Game Boy games with a password. Bangai Rantou Hen, Dodge Soldier no Maki,
Dokodemo Daiundoukai, Dokodemo Kin Medal and Beach Volley have no password screen, and Downtown Special saves to
battery (menus looked at in Mesen).

## The password (Known; the mechanism is ★ New)

Five digits, typed after choosing 1 PLAYER: Up and Down change a digit, Left and Right move, A enters it (digits at
`$C353-$C357`, Japan `$C35F-$C363`).

It is not the NES game's password. The first three digits are looked up in a table of eleven, one for each match
from the second to the final; the last two in a table of thirteen, one for each team.

| Match | Code | | Match | Code | | Team | Code | | Team | Code |
|---|---|---|---|---|---|---|---|---|---|---|
| 2 | `224` | | 8 | `561` | | U.S.A. | `31` | | England | `45` |
| 3 | `033` | | 9 | `513` | | Holland | `41` | | Spain | `38` |
| 4 | `530` | | 10 | `971` | | Japan | `59` | | Brazil | `51` |
| 5 | `363` | | 11 (semifinal) | `086` | | France | `26` | | Germany | `13` |
| 6 | `172` | | 12 (final) | `016` | | Cameroon | `54` | | Argentina | `62` |
| 7 | `429` | | | | | U.S.S.R. | `17` | | Italy | `33` |
| | | | | | | Mexico | `72` | | | |

- So `22431` is the second match as U.S.A. and `01633` the final as Italy: 143 passwords in all.
- **Both halves must be in their tables.** `$7197` wants both found; anything else (a good match code with a team
  code that is not in the list, or the other way round) clears everything and the tournament starts at the first
  match, with no message. There is no password for the first match.
- **The two carts share the tables**, byte for byte, so the same passwords work on both. The Japanese game has one
  team, and there the team digits only have to be one of the thirteen codes: `01633` and `22431` both loaded.
- The first four team codes, 31 41 59 26, are the first eight digits of pi. The rest do not follow it.

Typed with the pad in Mesen: on the US cart `22431` (THE 2nd MATCH, U.S.A. vs. Japan), `03341`, `53059`, `97162`,
`08651` and `01633` (THE FINAL MATCH, Italy vs. Germany), each with the match and team read back from RAM, and
`22400`, `00031` and `22499` as wrong ones; on the Japanese cart `22431`, `01633` and `12345`
(`img/gbsoccer/match2.png`, `img/gbsoccer/final.png`, `img/gbsoccer/final_jp.png`).

## Tools

- `tools/gbsoccer/password.mjs`: `encode(match, team)`, `decode(code)`, the two tables.
- `node tools/gbsoccer/test_password.mjs`: reads both tables out of both ROMs in `roms/gb/`.
- `tools/gb/run.sh script.lua <game>`: a Lua script headless in Mesen 2 on a Game Boy game; `tools/gb/soccer_code.lua`
  (with `CODE='22431'` in front) types one password.
