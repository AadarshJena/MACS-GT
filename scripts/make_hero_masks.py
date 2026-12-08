"""Cut the tower, skyline and trees out of the hero paintings, so the Lorenz attractor can hang behind them.

Run from the repository root:  python scripts/make_hero_masks.py      (needs Pillow, numpy, opencv-python)

Writes  MACS website/assets/hero-fg.png  and  hero-dark-fg.png : 1672 x 941 alpha masks (opaque = foreground).
index.html shows the painting twice: once under the attractor, and once over it through this mask.

The skyline is a height field: in every column, sky above and foreground below. So each column is walked
down from open sky with a running sky colour (it adapts to the painted gradient), and the first colour jump
that lasts two rows is the top of a roof, spire or tree. A column that dives far below its neighbours
(a faint edge it missed) takes their median instead. A guided filter then softens the edge from the
painting itself, so hazy outlines stay soft and the edge follows the brushwork. It reads the Real-ESRGAN
masters in art/ when they exist (scripts/upscale_paintings.py), otherwise the original paintings.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "MACS website" / "assets"
JOBS = [  # (master, original, output, colour jump in Lab units: the hazy morning skyline needs less)
    (ROOT / "art" / "hero-2x.webp", ASSETS / "hero.png", ASSETS / "hero-fg.png", 6),
    (ROOT / "art" / "hero-dark-2x.webp", ASSETS / "techTowerDark.png", ASSETS / "hero-dark-fg.png", 8),
]
SIZE = (1672, 941)
OPEN_SKY = 0.40   # every column is sky down to here (the spire tip is at 0.50)


def skyline(lab, jump):
    """Row where the foreground starts, for every column."""
    h, w, _ = lab.shape
    y0 = int(OPEN_SKY * h)
    ref = lab[y0 - 8:y0].mean(0)
    top = np.full(w, h - 1)
    run = np.zeros(w, int)
    done = np.zeros(w, bool)
    for y in range(y0, h):
        d = np.linalg.norm(lab[y] - ref, axis=1)
        run = np.where((d > jump) & ~done, run + 1, 0)
        new = (run >= 2) & ~done
        top[new] = y - 1
        done |= new
        calm = ~done & (d <= jump)
        ref[calm] = 0.8 * ref[calm] + 0.2 * lab[y][calm]
    k = 7
    near = np.median(np.lib.stride_tricks.sliding_window_view(np.pad(top, k, mode="edge"), 2 * k + 1), 1)
    return np.where(top - near > 25, near, top).astype(int)


def box(x, r):
    return cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))


def soft_edge(gray, hard, r=2, eps=1e-3):
    """Guided filter (He et al.): the hard mask, re-edged along the painting's own outlines."""
    mi, mp = box(gray, r), box(hard, r)
    a = (box(gray * hard, r) - mi * mp) / (box(gray * gray, r) - mi * mi + eps)
    b = mp - a * mi
    return np.clip(box(a, r) * gray + box(b, r), 0, 1)


for master, original, out, jump in JOBS:
    src = master if master.exists() else original
    rgb = np.asarray(Image.open(src).convert("RGB").resize(SIZE, Image.LANCZOS))
    lab = cv2.cvtColor(cv2.GaussianBlur(rgb, (0, 0), 0.8), cv2.COLOR_RGB2LAB).astype(np.float32)
    top = skyline(lab, jump)
    rows = np.arange(rgb.shape[0])[:, None]
    hard = (rows >= top[None, :]).astype(np.float32)
    alpha = soft_edge(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255, hard)
    alpha[rows >= top[None, :] + 3] = 1   # solid just inside the edge
    a8 = (alpha * 255 + 0.5).astype(np.uint8)
    Image.fromarray(np.dstack([np.zeros_like(a8), a8]), "LA").save(out, optimize=True)
    print(f"{src.relative_to(ROOT)} -> {out.relative_to(ROOT)}: skyline rows {top.min()}-{top.max()}, "
          f"{out.stat().st_size // 1024}KB")
