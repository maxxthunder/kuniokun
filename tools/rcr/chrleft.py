"""River City Ransom: sort the tiles no run drew, and draw them (docs/img/rcr/chr_left.png).

Usage: python tools/rcr/chrleft.py <rom.nes> out.png <chrhex> ... +<chrhex> ...
(the same dump files as tools/emu/chrsheet.py; + marks a run with poses or looks forced)

Each tile of the 128 1 KB pages is one of:
  play     fetched by the PPU in a play run          forced   fetched only in a forced run
  blank    all one byte                              data     in one of the 21 screen-map pages
  copy     never fetched, the same 16 bytes as a tile that was fetched in play
  mapped   never fetched, but one of the 70 screen maps puts it on a screen (a part of a screen not visited)
  left     never fetched, no copy of a drawn tile, and no screen map uses it
Prints the totals and a line for each page that has forced, mapped or left tiles. The picture has every such page:
drawn tiles dim, forced blue, mapped green, left bright red.
"""
import sys
from PIL import Image

import areas

rom = areas.chr_
n = len(rom) // 16
used, forced = bytearray(len(rom)), bytearray(len(rom))
for f in sys.argv[3:]:
    h = bytes.fromhex(open(f.lstrip("+")).read().strip())
    for i in range(min(len(h), len(rom))): (forced if f[0] == "+" else used)[i] |= h[i]
T = lambda t: rom[t * 16:t * 16 + 16]
play = [any(used[t * 16:t * 16 + 16]) for t in range(n)]
drawn = {T(t) for t in range(n) if play[t]}
placed, bgpages = set(), {}
for a in range(areas.COUNT):
    e, nt, _ = areas.area(a)
    for addr, t in nt.items():
        if addr & 0x3FF >= 0x3C0: continue
        page = ((e[4] if t < 0x80 else e[5]) + (t & 0x7F) // 0x40) & 0x7F
        placed.add(page * 64 + (t & 0x3F))
    for p in (e[4], e[4] + 1, e[5], e[5] + 1): bgpages.setdefault(p & 0x7F, []).append(a)


def kind(t):
    if play[t]: return "play"
    if len(set(T(t))) == 1: return "blank"
    if t // 64 in areas.DATA: return "data"
    if any(forced[t * 16:t * 16 + 16]): return "forced"
    if T(t) in drawn: return "copy"
    return "mapped" if t in placed else "left"


K = [kind(t) for t in range(n)]
print({k: K.count(k) for k in ("play", "forced", "blank", "data", "copy", "mapped", "left")})
show = [p for p in range(n // 64) if any(K[t] in ("forced", "mapped", "left") for t in range(p * 64, p * 64 + 64))]
for p in show:
    c = {k: K[p * 64:p * 64 + 64].count(k) for k in ("play", "forced", "copy", "mapped", "left")}
    left = " ".join(f"{t % 64:02X}" for t in range(p * 64, p * 64 + 64) if K[t] == "left")
    print(f"page {p:02X} {'bg of screens ' + ','.join(map(str, bgpages[p][:6])) + ('..' if len(bgpages[p]) > 6 else '') if p in bgpages else 'sprites/other':28} "
          + " ".join(f"{k} {v:2}" for k, v in c.items()) + (f"  left: {left}" if left else ""))

PAL = {"play": [(0, 0, 0), (40, 40, 40), (70, 70, 70), (100, 100, 100)], "copy": [(0, 0, 0), (40, 40, 40), (70, 70, 70), (100, 100, 100)],
       "blank": [(0, 0, 0)] * 4, "data": [(0, 0, 0)] * 4,
       "forced": [(0, 0, 40), (40, 60, 150), (90, 120, 220), (170, 200, 255)],
       "mapped": [(0, 30, 0), (30, 120, 50), (80, 190, 100), (170, 255, 180)],
       "left": [(50, 0, 0), (170, 40, 40), (235, 100, 100), (255, 200, 200)]}
W, S = 8, 2                                                   # pages a row, scale; a page is 16 x 4 tiles
img = Image.new("RGB", (W * (128 * S + 8), (len(show) + W - 1) // W * (32 * S + 8)), (24, 24, 24))
px = img.load()
for i, p in enumerate(show):
    for k in range(64):
        t, b = p * 64 + k, T(p * 64 + k)
        ox, oy = i % W * (128 * S + 8) + k % 16 * 8 * S, i // W * (32 * S + 8) + k // 16 * 8 * S
        for y in range(8):
            for x in range(8):
                c = PAL[K[t]][(b[y] >> (7 - x) & 1) | (b[y + 8] >> (7 - x) & 1) << 1]
                for dy in range(S):
                    for dx in range(S): px[ox + x * S + dx, oy + y * S + dy] = c
img.save(sys.argv[2])
print("pages drawn, in order:", " ".join(f"{p:02X}" for p in show))
if len(sys.argv) > 3: open(sys.argv[2].replace(".png", ".txt"), "w").write(" ".join(str(t) for t in range(n) if K[t] == "left"))
