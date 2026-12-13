#!/usr/bin/env python3
"""A 120 x 80 x 20 mm test plate for the 2D operations help movies: one feature per 40 mm cell.

    (-40, 20) square pocket 28 x 28, 8 deep             Pocket, 2D Adaptive, 2D Offset
    (  0, 20) slot 10 wide, ends at X-10 / X10, 6 deep  Slot
    ( 40, 20) plain
    (-40,-20) diamond recess, 3 deep                    V-Carve
    (  0,-20) slot 16 wide, ends at X-10 / X10, 6 deep  Trochoidal slot
    ( 40,-20) M8 tap-drill hole D6.9 x 14               Circular (D6.8 typed), then Thread
    front wall (Y-40): a groove 2.46 deep, Z5.9-Z12.1   Slot Undercut (T-slot cutter from the side)

Every cell is sampled at the same N angles around its centre (as CamCraft's own
examples/catalog/2d/hole-work generator does), so neighbouring cells share their edge
vertices and the mesh is watertight. Round features are oversize on the radius (0.1 mm,
0.05 mm on the tap-drill hole): their sides are chords, and a cut typed at the nominal size
must not touch them. Only one feature is round, so Detect holes finds just the M8 hole.
Writes ops-plate.obj next to this file.
"""
from collections import Counter
from math import cos, sin, tan, tau
from pathlib import Path

N = 96          # a multiple of 8: square and diamond corners fall on sample angles
H = 20.0        # half a cell
TOP = 20.0
GROOVE = (5.9, 12.1)                  # Z range of the front-wall groove
GROOVE_Y = -40 + H - H * tan(tau / 8 - tau / N)   # the first side sample above the corner


def square(a):
    return lambda c, s: a / max(abs(c), abs(s))


def diamond(d):
    return lambda c, s: d / (abs(c) + abs(s))


def circle(r):
    return lambda c, s: r


def stadium(half, r):
    """Points within r of the segment from (-half, 0) to (half, 0)."""
    def inside(x, y):
        dx = max(abs(x) - half, 0.0)
        return dx * dx + y * y <= r * r

    def radius(c, s):
        lo, hi = 0.0, half + r + 1
        for _ in range(60):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if inside(mid * c, mid * s) else (lo, mid)
        return lo
    return radius


# Each feature: the steps from the top down, (shape, floor Z); [] is a plain cell.
CELLS = {(-40, 20): [(square(14), 12.0)],
         (0, 20): [(stadium(10, 5.1), 14.0)],
         (40, 20): [],
         (-40, -20): [(diamond(13), 17.0)],
         (0, -20): [(stadium(10, 8.1), 14.0)],
         (40, -20): [(circle(3.45), 6.0)]}


def strip(a, b, profile):
    """Faces between two vertical lines a and b: profile is a list of (dy_inward, z) bottom to top."""
    (ax, ay), (bx, by) = a, b
    pts = [((ax, ay + d, z), (bx, by + d, z)) for d, z in profile]
    return [(p0, q0, q1, p1) for (p0, q0), (p1, q1) in zip(pts, pts[1:])]


def build():
    g0, g1 = GROOVE
    dg = round(GROOVE_Y + 40, 10)
    groove = [(0, 0.0), (0, g0), (dg, g0), (dg, g1), (0, g1), (0, TOP)]
    faces = []
    for (cx, cy), steps in CELLS.items():
        def point(k, z, shape=None):
            c, s = cos(tau * (k % N) / N), sin(tau * (k % N) / N)
            scale = shape(c, s) if shape else H / max(abs(c), abs(s))
            return (round(cx + scale * c, 10), round(cy + scale * s, 10), z)

        for k in range(N):
            p, q = point(k, TOP), point(k + 1, TOP)
            b, c = point(k, 0), point(k + 1, 0)
            if not steps:
                faces.extend([((cx, cy, TOP), p, q), ((cx, cy, 0), c, b)])
            else:
                outer, z = (p, q), TOP
                for n, (shape, floor) in enumerate(steps):
                    i, j = point(k, z, shape), point(k + 1, z, shape)
                    u, v = point(k, floor, shape), point(k + 1, floor, shape)
                    faces.extend([(outer[0], outer[1], j, i), (v, u, i, j)])
                    outer, z = (u, v), floor
                faces.extend([((cx, cy, z), outer[0], outer[1]), ((cx, cy, 0), c, b)])

            # Outer walls, on the plate boundary only.
            if p[1] == q[1] == -40:                     # the front wall carries the groove
                xs = [(p[0], -40), (q[0], -40)]
                for f in strip(xs[0], xs[1], groove):
                    faces.append(f)
            elif p[0] == q[0] and abs(p[0]) == 60:      # side walls: notched where the groove leaves
                lo, hi = sorted((p[1], q[1]))
                y_end = round(GROOVE_Y, 10)
                if lo == -40 and hi == y_end:             # the notched segment
                    faces.extend([(b, c, (c[0], c[1], g0), (b[0], b[1], g0)),
                                  ((b[0], b[1], g1), (c[0], c[1], g1), q, p)])
                elif y_end in (lo,):                      # the next one up: split its edge at the groove
                    m0 = (p[0], y_end, g0)
                    m1 = (p[0], y_end, g1)
                    if b[1] == y_end:                     # edge b-p is at the groove end
                        faces.extend([(c, q, p), (c, p, m1), (c, m1, m0), (c, m0, b)])
                    else:                                 # edge c-q is
                        faces.extend([(p, b, c), (p, c, m0), (p, m0, m1), (p, m1, q)])
                else:
                    faces.append((b, c, q, p))
            elif (p[1] == q[1] and abs(p[1]) == 40):
                faces.append((b, c, q, p))
    return faces


def main():
    faces = build()
    edges = Counter((p, q) for face in faces for p, q in zip(face, face[1:] + face[:1]))
    bad = [(p, q) for (p, q), count in edges.items() if p == q or count != 1 or edges[(q, p)] != 1]
    if bad:
        raise SystemExit(f"mesh has {len(bad)} open, repeated or degenerate edges, e.g. {bad[:4]}")
    vertices = dict.fromkeys(p for face in faces for p in face)
    index = {p: n for n, p in enumerate(vertices, 1)}
    lines = ["# 120 x 80 x 20 mm test plate for the HelpCraft 2D operations movies; made by gen_ops_plate.py."]
    lines += ["v %.10g %.10g %.10g" % p for p in vertices]
    lines += ["f " + " ".join(str(index[p]) for p in face) for face in faces]
    Path(__file__).with_name("ops-plate.obj").write_text("\n".join(lines) + "\n")
    print(f"{len(vertices)} vertices, {len(faces)} faces; groove back wall at Y{GROOVE_Y:.3f}")


if __name__ == "__main__":
    main()
