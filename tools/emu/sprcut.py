"""Cut figures out of shots made with tools/emu/sprshot.lua: for each "MASK <label> x,y,<hex> ..." line of the run's
output, <dir>/<label>.png keeps only the pixels its sprites draw and is cropped to them.

  python tools/emu/sprcut.py <run dir> <output.txt> <out dir>
"""
import os, sys
from PIL import Image


def cut(shot, sprites):
    im = Image.open(shot).convert('RGBA')
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for s in sprites:
        x, y, hx = s.split(',')
        x, y = int(x), int(y)
        for r in range(len(hx) // 2):
            b = int(hx[r * 2:r * 2 + 2], 16)
            for c in range(8):
                if b & (0x80 >> c) and 0 <= x + c < im.width and 0 <= y + r < im.height:
                    out.putpixel((x + c, y + r), im.getpixel((x + c, y + r)))
    box = out.getbbox()
    return out.crop(box) if box else None


if __name__ == '__main__':
    run, log, dst = sys.argv[1:4]
    os.makedirs(dst, exist_ok=True)
    for line in open(log, encoding='utf-8', errors='replace'):
        p = line.split()
        if p[:1] == ['MASK'] and len(p) > 2:
            im = cut(os.path.join(run, p[1] + ".png"), [x for x in p[2:] if x.count(",") == 2])
            if im:
                im.save(os.path.join(dst, p[1] + '.png'))
