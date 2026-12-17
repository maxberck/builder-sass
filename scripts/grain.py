#!/usr/bin/env python3
"""Grain tiles of the home page's method section (#methode, the only grain left on the page), after the dither ×
ASCII ref: `python3 scripts/grain.py dense` writes public/grain-dense.png, the paper (isolated dark dots, each a
2 px square on the even grid, so the landing's 2 px pixels can land exactly on them; no streaks, no light specks),
and `python3 scripts/grain.py ink` writes public/grain-ink.png, the light dots (same 2 px squares) of its night-blue ink. Shares measured against the ref without any other grain on top.

Grey + alpha PNG, black or white pixels only, alpha carries the strength; the tile wraps on both axes.
Standard library only (same seed, same file).
"""
import random
import struct
import sys
import zlib
from pathlib import Path

SIZE = 256
if sys.argv[1:] not in (["dense"], ["ink"]):
    sys.exit("usage: python3 scripts/grain.py dense|ink")
MODE = sys.argv[1]
# Strongest alpha of a dark / light speck.
DARK, LIGHT = {"dense": (0.85, 0), "ink": (0, 0.75)}[MODE]
random.seed(25)


# Both tiles: 2 px cells drawn independently; a dot touching another one (side by side) is dropped 35 % of the time,
# so dots stay points: about zero autocorrelation between neighbouring cells, no streaks.
C = SIZE // 2
P = {"dense": 0.123, "ink": 0.19}[MODE]  # cell probability before the drops: ~11 % dark / ~17 % light specks after
BASE = {"dense": 0.45, "ink": 0.4}[MODE]  # weakest speck: strong from the start (ref: binary-looking dots)
cell = [[0.0] * C for _ in range(C)]
for cy in range(C):
    for cx in range(C):
        if random.random() >= P:
            continue
        if ((cx and cell[cy][cx - 1]) or (cy and cell[cy - 1][cx])) and random.random() < 0.35:
            continue
        cell[cy][cx] = BASE + (1 - BASE) * random.random() ** 1.4
rows = bytearray()
for y in range(SIZE):
    rows.append(0)  # PNG filter: none
    for x in range(SIZE):
        d = cell[y // 2][x // 2]  # quantised alpha (12 levels): small PNG
        rows += bytes((0, round(d * DARK * 11) * 255 // 11)) if MODE == "dense" else bytes((255, round(d * LIGHT * 11) * 255 // 11))


def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)


png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 4, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(bytes(rows), 9)) + chunk(b"IEND", b"")
out = Path(__file__).resolve().parent.parent / "public" / {"dense": "grain-dense.png", "ink": "grain-ink.png"}[MODE]
out.write_bytes(png)

# Self-check: a valid tile, mostly clear, with both kinds of speck.
alphas = [rows[y * (SIZE * 2 + 1) + 1 + x * 2 + 1] for y in range(SIZE) for x in range(SIZE)]
greys = [rows[y * (SIZE * 2 + 1) + 1 + x * 2] for y in range(SIZE) for x in range(SIZE)]
lit = sum(a > 0 for a in alphas) / len(alphas)
assert 0.02 < lit < 0.25, lit  # sparse specks of one kind only
assert all(g == (0 if MODE == "dense" else 255) for g, a in zip(greys, alphas) if a > 0)
# Every dot is a whole 2 px square on the even grid.
A = lambda x, y: alphas[(y % SIZE) * SIZE + (x % SIZE)]
assert all(A(x, y) == A(x - x % 2, y - y % 2) for y in range(SIZE) for x in range(SIZE))
print(f"{out.name}: {SIZE}x{SIZE}, {len(png) // 1024} KB, {lit:.0%} specks")
