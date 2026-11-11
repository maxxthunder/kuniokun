"""River City Ransom: decode the area maps the game keeps in the tile ROM and draw them.

Usage: python tools/rcr/areas.py <rom.nes> out.png

The table at $C959 (bank 14) has 70 entries, 38 area screens and then 32 others, six bytes each: the map's address, the first of four 1 KB CHR pages put at
$1000-$1FFF while it is read (when the address is below $8000 the bytes come through the PPU data port, else from
the program ROM), a byte kept in $0518, and the two 2 KB background pages. The map is a list of commands ($C7F2):
  00 00        end                      00 2x yy     write address = $2xyy (a name table)
  00 hh ll     run the list at hhll, then carry on
  01-3F v      v, that many times       40+n ...     n bytes as they are
  80+w h v     v, w * h times           C0+w h ...   the next w bytes, h times
Tiles are drawn in four greys (the palettes are not read here). Prints one line a screen, then how much of each
data page the 70 maps read and the stretches of 8 bytes or more that none of them reads.
"""
import sys
from PIL import Image

d = open(sys.argv[1], "rb").read()
prg, chr_ = d[16:16 + d[4] * 0x4000], d[16 + d[4] * 0x4000:]
NB = len(prg) // 0x2000
TABLE = (NB - 2) * 0x2000 + 0x959          # $C959 in the fixed bank 14
COUNT = 70                                 # 0-37 area screens, 38-69 the others (shops, menus, title, ending)
DATA = list(range(0x14, 0x18)) + list(range(0x4B, 0x53)) + list(range(0x5C, 0x60)) + list(range(0x65, 0x69)) + [0x6D]
USED = set()


def area(n):
    e = prg[TABLE + 6 * n:TABLE + 6 * n + 6]
    page, nt, reads = e[2], {}, [0, 0]

    def get(a):
        if a < 0x8000:                      # through the PPU: $1000-$1FFF is pages page..page+3
            reads[0] += 1
            o = ((page + (a - 0x1000) // 0x400) & 0x7F) * 0x400 + a % 0x400
            USED.add(o)
            return chr_[o]
        reads[1] += 1                       # program ROM: the fixed banks only
        return prg[(NB - 2) * 0x2000 + a - 0xC000] if a >= 0xC000 else 0

    dest = [0x2000]

    def run(p, depth=0):
        while depth < 8:
            b = get(p); p += 1
            if b == 0:
                b = get(p); p += 1
                if b == 0: return
                lo = get(p); p += 1
                if b & 0xF0 == 0x20: dest[0] = b << 8 | lo
                else: run(b << 8 | lo, depth + 1)
                continue
            k, n = b >> 6, b & 0x3F
            if k == 0: vals = [get(p)] * b; p += 1
            elif k == 1: vals = [get(p + i) for i in range(n)]; p += n
            elif k == 2: h = get(p); vals = [get(p + 1)] * (n * h); p += 2
            else: h = get(p); vals = [get(p + 1 + i) for i in range(n)] * h; p += 1 + n
            for v in vals: nt[dest[0]] = v; dest[0] += 1

    run(e[0] | e[1] << 8)
    return e, nt, reads


GREY = [(0, 0, 0), (96, 96, 96), (176, 176, 176), (255, 255, 255)]


def draw(e, nt):
    tabs = sorted({a & 0x2C00 for a in nt if a & 0x3FF < 0x3C0})
    img = Image.new("RGB", (256 * max(1, len(tabs)), 240)); px = img.load()
    for a, t in nt.items():
        if a & 0x3FF >= 0x3C0: continue
        page = (e[4] if t < 0x80 else e[5]) + (t & 0x7F) // 0x40
        o = (page & 0x7F) * 0x400 + (t & 0x3F) * 16
        ox, oy = tabs.index(a & 0x2C00) * 256 + (a & 31) * 8, ((a & 0x3FF) // 32) * 8
        for y in range(8):
            for x in range(8): px[ox + x, oy + y] = GREY[(chr_[o + y] >> (7 - x) & 1) | (chr_[o + y + 8] >> (7 - x) & 1) << 1]
    return img


if __name__ == "__main__":
    ims = []
    for n in range(COUNT):
        e, nt, reads = area(n)
        tabs = sorted({a & 0x2C00 for a in nt})
        print(f"{n:2}: map ${e[1]:02X}{e[0]:02X}, data page ${e[2]:02X}, $0518 = ${e[3]:02X}, background pages ${e[4]:02X} ${e[5]:02X}; {len(nt)} tiles written to {', '.join('$%04X' % t for t in tabs)}; {reads[0]} bytes from the tile ROM, {reads[1]} from the program")
        ims.append(draw(e, nt))
    w = max(i.width for i in ims)
    out = Image.new("RGB", (w * 7, 240 * 10))
    for i, im in enumerate(ims): out.paste(im, (i % 7 * w, i // 7 * 240))
    out.save(sys.argv[2])
    for pg in DATA:
        offs = [o for o in range(pg * 0x400, pg * 0x400 + 0x400) if o not in USED]
        runs, i = [], 0
        while i < len(offs):
            j = i
            while j + 1 < len(offs) and offs[j + 1] == offs[j] + 1: j += 1
            if j - i >= 7: runs.append(f"${offs[i] % 0x400:03X}-${offs[j] % 0x400:03X}")
            i = j + 1
        print(f"page ${pg:02X}: {0x400 - len(offs):4} of 1024 bytes read; not read: {', '.join(runs) or 'none'}")
    print(f"{len(USED)} of {len(DATA) * 0x400} bytes read")
