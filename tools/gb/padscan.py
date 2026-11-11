"""Hidden button-code scan for a Game Boy ROM, straight on the bytes (no trace needed).

python tools/gb/padscan.py [--dpad-low] <rom.gb> [pad address ...]

Finds the joypad routine (reads of $FF00), lists the addresses it stores to in the next 80 bytes (the pad bytes: held
and newly pressed), then prints every place in the ROM that loads one of them and, within 12 bytes, compares it with a
constant of two or more buttons (CP n) or masks it with one and compares (AND n ... CP n): the shape a held
combination takes. Pad addresses given on the command line (hex) replace the detected ones.
Button bits are named as A 01, B 02, Select 04, Start 08, Right 10, Left 20, Up 40, Down 80, or with --dpad-low as
Right 01, Left 02, Up 04, Down 08, A 10, B 20, Select 40, Start 80 (tools/gb/padbyte.lua prints which a game uses).
ponytail: byte patterns, so a hit can be data that looks like code, and a check done through HL or a table is missed.
"""
import sys
LOW = '--dpad-low' in sys.argv
if LOW: sys.argv.remove('--dpad-low')
d = open(sys.argv[1], 'rb').read()
B = ['A', 'B', 'Select', 'Start', 'Right', 'Left', 'Up', 'Down']
if LOW: B = B[4:] + B[:4]
name = lambda v: '+'.join(b for i, b in enumerate(B) if v >> i & 1)
bits = lambda v: bin(v).count('1')
addr = lambda o: '%02X:%04X' % (o // 0x4000, o if o < 0x4000 else 0x4000 + o % 0x4000)
pads = {int(a, 16) for a in sys.argv[2:]}
if not pads:
    for o in range(len(d) - 1):
        if d[o] == 0xF0 and d[o + 1] == 0x00:  # LDH A,($00)
            w = d[o:o + 80]
            for i in range(len(w) - 2):
                if w[i] == 0xE0 and w[i + 1] >= 0x80: pads.add(0xFF00 | w[i + 1])  # LDH (n),A
                if w[i] == 0xEA and 0xC0 <= w[i + 2] < 0xE0: pads.add(w[i + 1] | w[i + 2] << 8)  # LD (nn),A
    print('pad bytes (stores after a $FF00 read):', ' '.join('%04X' % p for p in sorted(pads)))
hits = 0
for o in range(len(d) - 16):
    if d[o] == 0xF0 and (0xFF00 | d[o + 1]) in pads: p, n = 0xFF00 | d[o + 1], 2
    elif d[o] == 0xFA and (d[o + 1] | d[o + 2] << 8) in pads: p, n = d[o + 1] | d[o + 2] << 8, 3
    else: continue
    w = d[o + n:o + n + 12]
    for i in range(len(w) - 1):
        if w[i] == 0xFE and bits(w[i + 1]) >= 2 and (i == 0 or (w[0] == 0xE6 and i <= 4)):
            m = ' after AND %02X' % w[1] if w[0] == 0xE6 else ''
            print('%s  %04X  CP %02X (%s)%s   %s' % (addr(o), p, w[i + 1], name(w[i + 1]), m, d[o:o + n + i + 2].hex(' ')))
            hits += 1
            break
print(hits, 'hits')
