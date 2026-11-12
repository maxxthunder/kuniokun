"""Cut each game's logo out of its title screenshot: docs/img/<game>/title*.png -> docs/img/logos/<name>.png, with
the title screen's background made transparent and the picture cropped to the logo.

Usage: python tools/logos.py [name ...]        (no names: all of them)

Each entry: the screenshot, the box the logo is in, and how its background goes:
  "all"    every pixel of a background colour goes (a flat background the logo does not use)
  "edge"   only background-coloured pixels that reach the edge of the box go (the logo uses the colour too)
  "keep"   only the listed colours stay
The background is the commonest colour on the edge of the box, or the colours listed, or every colour on the edge
(colours="edge"), or (`dark`, for a night sky) every colour that is dark or plainly blue. `ground` names the commonest one when the edge does not. `erase` boxes are
blanked first (things beside the logo that are not part of it).
"""
import sys
from pathlib import Path

from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "docs" / "img"
LOGOS = {
    "banka_jp": dict(src="banka/title.png", box=(0, 0, 256, 70), mode="edge", dark=64,
                     erase=[(0, 58, 14, 70), (240, 58, 256, 70)]),                             # two heads below the logo
    "basket_jp": dict(src="basket/title.png", box=(16, 64, 232, 148), mode="edge", colours="edge"),
    "dnm_jp": dict(src="dnm/title.png", box=(20, 34, 236, 150), mode="all"),
    "dodge_us": dict(src="dodge/title.png", box=(16, 30, 240, 170), mode="edge"),
    "gbsoccer_jp": dict(src="gbsoccer/title_jp.png", box=(0, 0, 160, 124), mode="edge"),
    "gbsoccer_us": dict(src="gbsoccer/title_us.png", box=(0, 0, 160, 116), mode="edge"),
    "hockey_jp": dict(src="hockey/title.png", box=(36, 60, 224, 146), mode="edge"),
    "kakutou_jp": dict(src="kakutou/title.png", box=(40, 20, 224, 132), mode="edge"),
    "kinmedal_jp": dict(src="kinmedal/title.png", box=(0, 8, 160, 100), mode="edge"),
    "league_jp": dict(src="league/title.png", box=(24, 28, 232, 96), mode="all"),
    "march_jp": dict(src="march/title.png", box=(30, 62, 240, 168), mode="edge", ground=(100, 176, 255),
                     erase=[(0, 0, 34, 38), (144, 0, 210, 38), (190, 38, 210, 60)]),          # the flags and a note
    "nwc_jp": dict(src="nwc/title_jp.png", box=(8, 24, 248, 160), mode="all"),
    "nwc_us": dict(src="nwc/title_us.png", box=(0, 48, 256, 120), mode="all"),
    "oden_jp": dict(src="oden/title.png", box=(47, 68, 202, 140), mode="edge", colours="edge", light=200),
    "rcr_eu": dict(src="rcr/title_eu.png", box=(40, 24, 216, 130), mode="all"),
    "rcr_us": dict(src="rcr/title_us.png", box=(16, 34, 240, 132), mode="all"),
    "renegade_us": dict(src="renegade/title.png", box=(24, 30, 236, 112), mode="keep", colours=[(183, 30, 123)]),   # the paint
    "renegade_jp": dict(src="renegade/title_jp.png", box=(16, 24, 248, 160), mode="all"),
    # no logo in this one: the name as the opening writes it
    "special_jp": dict(src="special/intro.png", box=(0, 196, 200, 240), mode="all"),
}


def cut(name, src, box, mode, colours=None, erase=(), dark=0, ground=None, light=256):
    im = Image.open(IMG / src).convert("RGB").crop(box)
    w, h = im.size
    px = im.load()
    edge = [px[x, y] for x in range(w) for y in (0, h - 1)] + [px[x, y] for y in range(h) for x in (0, w - 1)]
    ground = ground or max(set(edge), key=edge.count)
    for x0, y0, x1, y1 in erase:
        for y in range(y0, y1):
            for x in range(x0, x1): px[x, y] = ground
    if dark:                                                     # a night sky: dark, or plainly blue
        blue = lambda c: max(c[:2]) < dark or (c[2] > c[0] + 40 and c[2] > c[1] + 24)
        bg = {px[x, y] for y in range(h) for x in range(w) if blue(px[x, y])}
    else: bg = set(edge) if colours == "edge" else {tuple(c) for c in colours} if colours else {ground}
    bg = {c for c in bg if min(c) < light}                       # `light`: near-white stays (a white rim on a sign)
    gone = [[False] * w for _ in range(h)]
    if mode == "all":
        for y in range(h):
            for x in range(w): gone[y][x] = px[x, y] in bg
    elif mode == "keep":
        for y in range(h):
            for x in range(w): gone[y][x] = px[x, y] not in bg
    else:
        todo = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
        while todo:
            x, y = todo.pop()
            if not (0 <= x < w and 0 <= y < h) or gone[y][x] or px[x, y] not in bg: continue
            gone[y][x] = True
            todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    out = Image.new("RGBA", (w, h))
    out.putdata([(0, 0, 0, 0) if gone[y][x] else px[x, y] + (255,) for y in range(h) for x in range(w)])
    out = out.crop(out.getbbox())
    out.save(IMG / "logos" / f"{name}.png", optimize=True)
    return out.size


if __name__ == "__main__":
    for name in sys.argv[1:] or LOGOS:
        print(name, cut(name, **LOGOS[name]))
