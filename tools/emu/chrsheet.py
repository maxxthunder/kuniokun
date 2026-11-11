"""Draw an NES cart's CHR ROM as one picture, with the tiles no run fetched tinted red.

Usage: python tools/emu/chrsheet.py <rom.nes> out.png [<chrhex> ...]

<chrhex>: lib.lua chr_dump() files (hex of Mesen's CHR code/data log, one byte per CHR byte; any bit = fetched by
the PPU); all are ORed. A name starting with + is a run with poses or looks forced: tiles fetched only in
those are tinted blue. The picture is 4 KB pages of 16 x 16 tiles, eight pages to a row, in four greys (the
palette is not known here). Also prints each run of 8 or more tiles in a row that were never fetched and are not
blank, as `page:tile-tile`, and writes them enlarged to out_unused.png.
"""
import sys
from PIL import Image

d = open(sys.argv[1], "rb").read()
prg, chr_ = d[4] * 0x4000, d[5] * 0x2000
rom = d[16 + prg:16 + prg + chr_]
used = bytearray(len(rom))
forced = bytearray(len(rom))
for f in sys.argv[3:]:
    h = bytes.fromhex(open(f.lstrip("+")).read().strip())
    for i in range(min(len(h), len(rom))): (forced if f[0] == "+" else used)[i] |= h[i]
n = len(rom) // 16
GREY = [(0, 0, 0), (96, 96, 96), (176, 176, 176), (255, 255, 255)]
BLUE = [(0, 0, 40), (40, 60, 150), (90, 120, 220), (170, 200, 255)]
RED = [(40, 0, 0), (140, 40, 40), (210, 90, 90), (255, 170, 170)]


def tile(t):
    b = rom[t * 16:t * 16 + 16]
    return [[(b[y] >> (7 - x) & 1) | (b[y + 8] >> (7 - x) & 1) << 1 for x in range(8)] for y in range(8)]


only = [any(forced[t * 16:t * 16 + 16]) and not any(used[t * 16:t * 16 + 16]) for t in range(n)]
fetched = [any(used[t * 16:t * 16 + 16]) or only[t] for t in range(n)]
blank = [len(set(rom[t * 16:t * 16 + 16])) == 1 for t in range(n)]
pages = n // 256
img = Image.new("RGB", (8 * 128, (pages + 7) // 8 * 128))
px = img.load()
for t in range(n):
    pal = BLUE if only[t] else GREY if fetched[t] or len(sys.argv) < 4 else RED
    ox, oy = (t // 256 % 8) * 128 + (t % 16) * 8, (t // 256 // 8) * 128 + (t % 256 // 16) * 8
    for y, row in enumerate(tile(t)):
        for x, v in enumerate(row): px[ox + x, oy + y] = pal[v]
img.save(sys.argv[2])
runs, t = [], 0
while t < n:
    if not fetched[t] and not blank[t]:
        s = t
        while t < n and not fetched[t] and t // 256 == s // 256: t += 1
        if sum(not blank[k] for k in range(s, t)) >= 8: runs.append((s, t - 1))
    else: t += 1
print(f"{n} tiles, {sum(fetched)} fetched ({sum(only)} only when forced), {sum(blank)} blank, {sum(1 for k in range(n) if not fetched[k] and not blank[k])} never fetched and not blank")
for s, e in runs: print(f"  page {s // 256:02X}: tiles {s % 256:02X}-{e % 256:02X} ({e - s + 1})")
if runs:
    tiles = [k for s, e in runs for k in range(s, e + 1)]
    w = 32
    out = Image.new("RGB", (w * 16, (len(tiles) + w - 1) // w * 16))
    for i, k in enumerate(tiles):
        im = Image.new("RGB", (8, 8)); p = im.load()
        for y, row in enumerate(tile(k)):
            for x, v in enumerate(row): p[x, y] = GREY[v]
        out.paste(im.resize((16, 16), Image.NEAREST), (i % w * 16, i // w * 16))
    out.save(sys.argv[2].replace(".png", "_unused.png"))
