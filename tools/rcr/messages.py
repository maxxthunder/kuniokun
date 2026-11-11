"""List River City Ransom's dialogue table: bank 2, 171 pointers at $8020, one message per slot.

Usage: python tools/rcr/messages.py <rom.nes> [<cdlhex> ...]  > messages.tsv

Columns: slot, address, flag, text. Flags: FILLER = the slot points at the leftover " My name is Shin" line ($9430),
NULL = pointer 0, DUP = the same message as an earlier slot, STUB = a speaker's name with nothing after it; with CDL
dumps (tools/rcr/lib.lua cdl_dump) READ = a byte of the message was read in those runs.
Text bytes: $C0-$FD letters and digits, $00 space, $06 new line (/), $05 end; <01> / <04> the players' names; the
rest are punctuation tiles, shown as <xx>.
"""
import os, sys
sys.argv.append("--mmc3")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import m6502 as M

rom = M.prg(sys.argv[1])
cdl = M.read_cdl(sys.argv[2:], len(rom)) if len(sys.argv) > 2 else None
B, TABLE, END, FILL = 2 * M.BANK, 0x8020, 0x8176, 0x9430
PL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
PUNCT = {0x3A: "'", 0xB1: '"', 0xB2: "!", 0xB3: "?", 0xB4: "-", 0xB6: ".", 0xB7: ":", 0xB9: "&", 0xBA: ","}
ch = lambda b: PL[b - 0xC0] if 0xC0 <= b <= 0xFD else " " if b == 0 else "/" if b == 6 else PUNCT.get(b, "<%02X>" % b)
seen, count = {}, {"FILLER": 0, "NULL": 0, "DUP": 0, "STUB": 0, "READ": 0}
for i in range((END - TABLE) // 2):
    p = rom[B + TABLE - 0x8000 + 2 * i] | rom[B + TABLE - 0x7FFF + 2 * i] << 8
    flags, text = [], ""
    if p == 0: flags.append("NULL")
    else:
        o = B + p - 0x8000
        e = rom.index(5, o)
        text = "".join(ch(c) for c in rom[o:e])
        if p == FILL: flags.append("FILLER")
        elif p in seen: flags.append("DUP of %d" % seen[p])
        elif text.rstrip(' "').endswith(":") or (text.isalpha() and text.isupper()) or text.endswith('"') and ":" not in text and len(text) < 8 and text[:-1].isupper(): flags.append("STUB")
        if cdl and p != FILL and any(x & 2 for x in cdl[o:e]): flags.append("READ")
        seen.setdefault(p, i)
    for f in flags: count[f.split()[0]] += 1
    print(f"{i}\t{p:04X}\t{' '.join(flags)}\t{text}")
print(", ".join(f"{k} {v}" for k, v in count.items()), file=sys.stderr)
