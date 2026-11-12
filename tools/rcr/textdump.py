"""Dump River City Ransom's text strings and mark the ones no run ever read.

Usage: python tools/rcr/textdump.py <rom.nes> [<cdlhex> ...]  > text.tsv

Text is stored as tile numbers: $C0-$D9 A-Z, $DA-$F3 a-z, $F4-$FD 0-9, $00 a space, with control bytes between
(shown as <xx>; $05 ends a string, $06 is a new line). A string is a run of 4+ letter tiles, each optionally followed
by one byte below $C0, with at least 4 letters. With CDL dumps (tools/emu/lib.lua cdl_dump): 'code' = bytes that ran
as code (not text), 'used' = a byte of it was read as data, 'UNREAD' = neither.
Columns: PRG offset, bank:address, flag, text.
"""
import os, re, sys
sys.argv.append("--mmc3")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import m6502 as M

rom = M.prg(sys.argv[1])
cdl = M.read_cdl(sys.argv[2:], len(rom)) if len(sys.argv) > 2 else None
nb = len(rom) // M.BANK
PL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
ch = lambda b: PL[b - 0xC0] if 0xC0 <= b <= 0xFD else " " if b == 0 else "<%02X>" % b
n = unread = 0
for m in re.finditer(rb"(?:[\xC0-\xFD][\x00-\xBF]?){4,}", rom):
    s, o = m.group(), m.start()
    if sum(0xC0 <= c <= 0xF3 for c in s) < 4:
        continue
    flag = ""
    if cdl:
        c = cdl[o:m.end()]
        flag = "code" if any(x & 1 for x in c) else "used" if any(x & 2 for x in c) else "UNREAD"
        if flag == "code":
            continue
        unread += flag == "UNREAD"
    n += 1
    b = o // M.BANK
    print(f"{o:05X}\t{b:02X}:{M.base_of(b, nb) | o % M.BANK:04X}\t{flag}\t{''.join(ch(c) for c in s)}")
print(n, "strings,", unread, "never read", file=sys.stderr)
