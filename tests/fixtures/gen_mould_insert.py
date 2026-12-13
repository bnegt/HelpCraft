#!/usr/bin/env python3
"""A 100 x 70 x 25 mm mould insert for the 3D operations manus: a free-form cavity to rough and finish.

    block       X -50..50, Y -35..35, Z 0..25, flat top
    cavity      an oval bowl 80 x 50 at the rim, one smooth surface that steepens towards the
                rim (about 60-70 deg there); lowest Z 14.3, a ring around the dome
    dome        rises from the bowl to Z 22 in the middle, 3 below the top
    edges       the cavity rim and the block's outer top edges are sharp creases (Deburr)

The rim has to be a steep crease, and the bowl one smooth surface: CamCraft groups triangles into
faces by angle. A shallow rim merges the bowl with the flat top (one click picks the whole top);
a separate wall becomes its own face, which a one-click pick leaves out (3D Finish then has no
surface there and refuses those samples). The concave radius is 6.6 mm at the least, more than
the Ø6 ball's 3 mm.

The mesh is sampled in polar form around the centre: rings of the cavity out to the rim, then a
flat strip from the rim out to the block's edge, at the same angles (the block's corners fall on
sample angles). Walls go down to Z 0 and a fan closes the bottom, so the mesh is watertight.
Writes mould-insert.obj next to this file.
"""
from collections import Counter
from math import atan2, cos, exp, pi, sin, sqrt
from pathlib import Path

HX, HY, TOP = 50.0, 35.0, 25.0          # half sizes and top of the block
AX, AY = 40.0, 25.0                     # cavity rim half axes
DEPTH, P = 12.0, 6                      # bowl depth and power: z = TOP - DEPTH * (1 - rho^P)
DOME_H, DOME_W = 9.0, 0.38              # dome height above the bowl, width in rho
RINGS = 24                              # rings across the cavity
N = 96                                 # angle samples, before the corners are added


def angles():
    corner = atan2(HY, HX)
    a = {round(2 * pi * k / N, 9) for k in range(N)}
    a |= {round(t % (2 * pi), 9) for t in (corner, pi - corner, pi + corner, 2 * pi - corner)}
    return sorted(a)


def cavity_z(rho):
    """Z of the bowl at elliptical radius rho (0 = centre, 1 = rim)."""
    flat = 1 - rho ** P
    return TOP - DEPTH * flat + DOME_H * exp(-(rho / DOME_W) ** 2) * flat


def block_r(c, s):
    return min(HX / abs(c) if abs(c) > 1e-12 else 1e9, HY / abs(s) if abs(s) > 1e-12 else 1e9)


def build():
    th = angles()
    m = len(th)
    verts, faces = [], []

    def v(x, y, z):
        verts.append((x, y, z))
        return len(verts)

    centre = v(0.0, 0.0, cavity_z(0.0))
    rings = []
    for i in range(1, RINGS + 1):
        rho = 1 - (1 - i / RINGS) ** 1.6  # denser near the rim, where the bowl is steep
        z = TOP if i == RINGS else cavity_z(rho)
        rings.append([v(AX * rho * cos(t), AY * rho * sin(t), z) for t in th])
    edge_top = [v(block_r(cos(t), sin(t)) * cos(t), block_r(cos(t), sin(t)) * sin(t), TOP) for t in th]
    edge_bot = [v(block_r(cos(t), sin(t)) * cos(t), block_r(cos(t), sin(t)) * sin(t), 0.0) for t in th]
    bottom = v(0.0, 0.0, 0.0)

    def quad(a, b, c, d):                 # a b on the inner ring, d c on the outer, counter-clockwise from above
        faces.append((a, b, c))
        faces.append((a, c, d))

    for k in range(m):
        faces.append((centre, rings[0][k], rings[0][(k + 1) % m]))
    for inner, outer in zip(rings, rings[1:] + [edge_top]):
        for k in range(m):
            k1 = (k + 1) % m
            quad(inner[k], outer[k], outer[k1], inner[k1])
    for k in range(m):                    # outer wall, normals out
        k1 = (k + 1) % m
        quad(edge_bot[k], edge_bot[k1], edge_top[k1], edge_top[k])
    for k in range(m):                    # bottom, normals down
        faces.append((bottom, edge_bot[(k + 1) % m], edge_bot[k]))
    return verts, faces


def check(faces):
    edges = Counter()
    for f in faces:
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])):
            edges[(a, b)] += 1
    bad = [e for e, n in edges.items() if n != 1 or edges.get((e[1], e[0])) != 1]
    assert not bad, f"not watertight / not oriented: {len(bad)} edges, e.g. {bad[:3]}"


def main():
    verts, faces = build()
    check(faces)
    out = Path(__file__).with_name("mould-insert.obj")
    with out.open("w") as f:
        f.write("# mould insert 100 x 70 x 25 mm, oval cavity with a dome (gen_mould_insert.py)\n")
        for x, y, z in verts:
            f.write(f"v {x:.4f} {y:.4f} {z:.4f}\n")
        for a, b, c in faces:
            f.write(f"f {a} {b} {c}\n")
    zs = [cavity_z(r / 100) for r in range(101)]
    print(f"{out.name}: {len(verts)} vertices, {len(faces)} faces; cavity Z {min(zs):.2f}..{max(zs):.2f}, "
          f"dome top Z {cavity_z(0):.2f}")


if __name__ == "__main__":
    main()
