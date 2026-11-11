"""Render logged NES APU register writes to WAV files (pulse 1, pulse 2, triangle, noise; no DMC).

Usage: python tools/emu/apu.py log.txt outdir [seconds]

log.txt lines: `APU <name> <frame>:<reg>:<value> ...` (hex; reg = low byte of $40xx; frame counted from the clip's
start), as tools/rcr/sndlog.lua prints them. A write is applied at the start of its frame, so timing inside a frame
is lost: fine for a sound driver that runs once a frame. A model of the APU, not a recording of Mesen's output.
Prints each clip's length and peak, and which registers it touched.
"""
import struct, sys, wave

RATE, CPU, FPS = 44100, 1789773.0, 60.0988
LEN = [10, 254, 20, 2, 40, 4, 80, 6, 160, 8, 60, 10, 14, 12, 26, 14, 12, 16, 24, 18, 48, 20, 96, 22, 192, 24, 72, 26, 16, 28, 32, 30]
DUTY = [(0, 1, 0, 0, 0, 0, 0, 0), (0, 1, 1, 0, 0, 0, 0, 0), (0, 1, 1, 1, 1, 0, 0, 0), (1, 0, 0, 1, 1, 1, 1, 1)]
TRI = list(range(15, -1, -1)) + list(range(16))
NOISE = [4, 8, 16, 32, 64, 96, 128, 160, 202, 254, 380, 508, 762, 1016, 2034, 4068]


class Env:
    def __init__(self): self.start, self.div, self.decay, self.loop, self.const, self.vol = False, 0, 0, False, False, 0
    def clock(self):
        if self.start: self.start, self.decay, self.div = False, 15, self.vol
        elif self.div == 0:
            self.div = self.vol
            if self.decay: self.decay -= 1
            elif self.loop: self.decay = 15
        else: self.div -= 1
    def out(self): return self.vol if self.const else self.decay


class Pulse:
    def __init__(self, ones):
        self.env, self.ones = Env(), ones
        self.duty = self.timer = self.length = self.phase = self.sw_div = 0
        self.pos = 0.0
        self.sw_en = self.sw_neg = self.sw_reload = self.on = False
        self.sw_period = self.sw_shift = 0
    def write(self, r, v):
        if r == 0: self.duty, self.env.loop, self.env.const, self.env.vol = v >> 6, bool(v & 32), bool(v & 16), v & 15
        elif r == 1: self.sw_en, self.sw_period, self.sw_neg, self.sw_shift, self.sw_reload = bool(v & 128), v >> 4 & 7, bool(v & 8), v & 7, True
        elif r == 2: self.timer = self.timer & 0x700 | v
        else:
            self.timer = self.timer & 0xFF | (v & 7) << 8
            if self.on: self.length = LEN[v >> 3]
            self.phase, self.env.start = 0, True
    def target(self):
        d = self.timer >> self.sw_shift
        return self.timer - d - (1 if self.ones else 0) if self.sw_neg else self.timer + d
    def half(self):
        if self.length and not self.env.loop: self.length -= 1
        if self.sw_div == 0 and self.sw_en and self.sw_shift and self.timer >= 8 and self.target() <= 0x7FF: self.timer = max(0, self.target())
        if self.sw_div == 0 or self.sw_reload: self.sw_div, self.sw_reload = self.sw_period, False
        else: self.sw_div -= 1
    def sample(self):
        if not self.length or self.timer < 8 or self.target() > 0x7FF: return 0
        self.pos += CPU / (16.0 * (self.timer + 1)) / RATE * 8
        return self.env.out() * DUTY[self.duty][int(self.pos) & 7]


class Triangle:
    def __init__(self): self.timer = self.length = self.linear = self.reload = 0; self.ctrl = self.flag = self.on = False; self.pos = 0.0
    def write(self, r, v):
        if r == 0: self.ctrl, self.reload = bool(v & 128), v & 127
        elif r == 2: self.timer = self.timer & 0x700 | v
        elif r == 3:
            self.timer = self.timer & 0xFF | (v & 7) << 8
            if self.on: self.length = LEN[v >> 3]
            self.flag = True
    def quarter(self):
        if self.flag: self.linear = self.reload
        elif self.linear: self.linear -= 1
        if not self.ctrl: self.flag = False
    def half(self):
        if self.length and not self.ctrl: self.length -= 1
    def sample(self):
        if self.length and self.linear and self.timer >= 2: self.pos += CPU / (32.0 * (self.timer + 1)) / RATE * 32
        return TRI[int(self.pos) & 31]


class Noise:
    def __init__(self): self.env = Env(); self.length = 0; self.mode = self.on = False; self.period, self.sr, self.acc = 4, 1, 0.0
    def write(self, r, v):
        if r == 0: self.env.loop, self.env.const, self.env.vol = bool(v & 32), bool(v & 16), v & 15
        elif r == 2: self.mode, self.period = bool(v & 128), NOISE[v & 15]
        elif r == 3:
            if self.on: self.length = LEN[v >> 3]
            self.env.start = True
    def half(self):
        if self.length and not self.env.loop: self.length -= 1
    def sample(self):
        self.acc += CPU / RATE
        while self.acc >= self.period:
            self.acc -= self.period
            fb = (self.sr ^ self.sr >> (6 if self.mode else 1)) & 1
            self.sr = self.sr >> 1 | fb << 14
        return 0 if (self.sr & 1 or not self.length) else self.env.out()


def render(events, seconds):
    p1, p2, tri, noi = Pulse(True), Pulse(False), Triangle(), Noise()
    by = {}
    for f, r, v in events: by.setdefault(f, []).append((r, v))
    out, spf, q = [], RATE / FPS, 0
    for i in range(int(seconds * RATE)):
        f = int(i / spf)
        if f in by:
            for r, v in by.pop(f):
                if r < 4: p1.write(r, v)
                elif r < 8: p2.write(r - 4, v)
                elif r < 12: tri.write(r - 8, v)
                elif r < 16: noi.write(r - 12, v)
                elif r == 0x15:
                    for ch, bit in ((p1, 1), (p2, 2), (tri, 4), (noi, 8)):
                        ch.on = bool(v & bit)
                        if not ch.on: ch.length = 0
        if i * 240 // RATE >= q:      # quarter frames at 240 Hz, half frames on every second one
            q += 1
            p1.env.clock(); p2.env.clock(); noi.env.clock(); tri.quarter()
            if q % 2 == 0: p1.half(); p2.half(); tri.half(); noi.half()
        a, b, t, n = p1.sample(), p2.sample(), tri.sample(), noi.sample()
        pulse = 95.88 / (8128.0 / (a + b) + 100) if a + b else 0.0
        tnd = 159.79 / (1.0 / (t / 8227.0 + n / 12241.0) + 100) if t or n else 0.0
        out.append(pulse + tnd)
    return out


if __name__ == "__main__":
    log, outdir, secs = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0
    for line in open(log, encoding="utf-8"):
        if not line.startswith("APU "): continue
        _, name, *ev = line.split()
        events = [tuple(int(x, 16) for x in e.split(":")) for e in ev]
        last = max((f for f, _, _ in events), default=0)
        s = render(events, secs or last / FPS + 1.0)
        # drop the DC level, trim trailing silence, scale
        mean = sum(s) / len(s) if s else 0
        s = [x - mean for x in s]
        end = len(s)
        while end > RATE // 4 and abs(s[end - 1] - s[end - 2]) < 1e-6: end -= 1
        s = s[:min(len(s), end + RATE // 10)]
        peak = max((abs(x) for x in s), default=0)
        with wave.open(f"{outdir}/{name}.wav", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
            w.writeframes(b"".join(struct.pack("<h", int(x / (peak or 1) * 24000)) for x in s))
        regs = sorted({r for _, r, _ in events})
        print(f"{name}: {len(s) / RATE:.2f} s, {len(events)} writes, peak {peak:.3f}, registers {' '.join('%02X' % r for r in regs)}")
