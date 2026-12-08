"""Generate the S1 math art used by the site.

    python scripts/make_math_art.py

Writes into MACS website/assets/:
  lorenz.svg         one <path id="lorenz" pathLength="1"> (no paint; pages style it through <use>)
  penrose-dark.svg   P3 Penrose tiling, dark theme colours, transparent background
  penrose-light.svg  the same tiling in light theme colours

Pure standard library; output is deterministic, so re-running changes nothing.
"""
import cmath
import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "MACS website" / "assets"


# ---------------------------------------------------------------- Lorenz attractor
def lorenz_path(width=640, height=560, pad=20, steps=8600, dt=0.005):
    """RK4 integration of the Lorenz system (sigma 10, rho 28, beta 8/3), projected to 2D."""
    s, r, b = 10.0, 28.0, 8.0 / 3.0

    def f(x, y, z):
        return s * (y - x), x * (r - z) - y, x * y - b * z

    x, y, z, pts = 0.1, 0.0, 0.0, []
    for i in range(steps):
        k1 = f(x, y, z)
        k2 = f(x + dt / 2 * k1[0], y + dt / 2 * k1[1], z + dt / 2 * k1[2])
        k3 = f(x + dt / 2 * k2[0], y + dt / 2 * k2[1], z + dt / 2 * k2[2])
        k4 = f(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2])
        x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
        z += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
        if i > 400 and i % 2 == 0:          # skip the run-in from the start point
            pts.append((0.9 * x + 0.43 * y, z))
    xs, zs = [p[0] for p in pts], [p[1] for p in pts]
    sc = min((width - 2 * pad) / (max(xs) - min(xs)), (height - 2 * pad) / (max(zs) - min(zs)))
    ox = (width - (max(xs) - min(xs)) * sc) / 2
    oy = (height - (max(zs) - min(zs)) * sc) / 2
    ints = [(round(ox + (px - min(xs)) * sc), round(height - (oy + (pz - min(zs)) * sc))) for px, pz in pts]
    # Absolute start, then integer deltas (rounded first, so no drift accumulates)
    deltas, prev = [], ints[0]
    for p in ints[1:]:
        dx, dy = p[0] - prev[0], p[1] - prev[1]
        if dx or dy:
            deltas.append(f"{dx} {dy}")
        prev = p
    return f"M{ints[0][0]} {ints[0][1]}l" + " ".join(deltas)


# ---------------------------------------------------------------- Penrose P3 tiling
def penrose_triangles(steps=6):
    """Robinson-triangle subdivision of a sun of ten half-rhombs (thin = 0, thick = 1)."""
    phi = (1 + 5 ** 0.5) / 2
    tris = []
    for i in range(10):
        b = cmath.rect(1, (2 * i - 1) * math.pi / 10)
        c = cmath.rect(1, (2 * i + 1) * math.pi / 10)
        if i % 2 == 0:
            b, c = c, b
        tris.append((0, 0j, b, c))
    for _ in range(steps):
        out = []
        for kind, a, b, c in tris:
            if kind == 0:
                p = a + (b - a) / phi
                out += [(0, c, p, b), (1, p, c, a)]
            else:
                q = b + (a - b) / phi
                rr = b + (c - b) / phi
                out += [(1, rr, c, a), (1, q, rr, b), (0, rr, q, a)]
        tris = out
    return tris


def tiling_svg(lines, blue, gold, gold_opacity, vw=1600, vh=1000, cx=820, cy=480, scale=1100):
    gold_d, blue_d, outline = [], [], []
    for kind, a, b, c in penrose_triangles():
        pts = [(cx + z.real * scale, cy + z.imag * scale) for z in (a, b, c)]
        if not any(-40 <= x <= vw + 40 and -40 <= y <= vh + 40 for x, y in pts):
            continue
        (ax, ay), (bx, by), (qx, qy) = pts
        # Both halves of a rhomb share B + C, so they get the same roll and the same colour
        mid = b + c
        roll = random.Random(f"{mid.real:.5f},{mid.imag:.5f}").random()
        tri = f"M{ax:.0f} {ay:.0f}L{bx:.0f} {by:.0f}L{qx:.0f} {qy:.0f}Z"
        if kind == 1 and roll < 0.08:
            gold_d.append(tri)
        elif kind == 0 and roll < 0.13:
            blue_d.append(tri)
        outline.append(f"M{qx:.0f} {qy:.0f}L{ax:.0f} {ay:.0f}L{bx:.0f} {by:.0f}")   # C-A-B skips the shared edge
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw} {vh}" preserveAspectRatio="xMidYMid slice">'
        f'<path d="{"".join(blue_d)}" fill="{blue}"/>'
        f'<path d="{"".join(gold_d)}" fill="{gold}" fill-opacity="{gold_opacity}"/>'
        f'<path d="{"".join(outline)}" fill="none" stroke="{lines}" stroke-width="1.2" stroke-linejoin="round"/>'
        "</svg>\n"
    )


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    files = {
        "lorenz.svg": (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 560">'
            f'<path id="lorenz" pathLength="1" d="{lorenz_path()}"/></svg>\n'
        ),
        "penrose-dark.svg": tiling_svg(lines="#1E3B63", blue="#12305A", gold="#F2B91B", gold_opacity=0.55),
        "penrose-light.svg": tiling_svg(lines="#D5DFEC", blue="#E2EAF5", gold="#F2B91B", gold_opacity=0.32),
    }
    for name, text in files.items():
        (OUT / name).write_text(text, encoding="utf-8", newline="\n")
        print(f"{name}: {len(text.encode()) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
