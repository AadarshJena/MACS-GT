"""Export the site's responsive pictures from their lossless sources in "MACS website/assets/".

Run from the repository root: python scripts/export_images.py   (needs Pillow 11.3+ for AVIF)

Sources (not deployed; .github/workflows/pages.yml strips them from the site):
  hero.png           1672 x 941 painting of Tech Tower, morning  -> hero-{960,1672,2400,3200}.{avif,webp,jpg}
  techTowerDark.png  1672 x 941 painting of Tech Tower, night    -> hero-dark-{960,1672,2400,3200}.{avif,webp,jpg}
  trackmania.jpeg    4267 x 2250 series picture                  -> trackmania-{800,1400,2400}.{avif,webp,jpg}

The paintings only exist at 1672 px. scripts/upscale_paintings.py turns them into 3344 px masters with
Real-ESRGAN (art/hero-2x.webp, art/hero-dark-2x.webp); when those exist every size is a reduction of
the master, so the 2400 and 3200 px files for wide and 2x screens carry real edge detail. Without them
the script falls back to a Lanczos enlargement of the 1672 px painting with light sharpening.
JPEGs keep full colour resolution (4:4:4) because 4:2:0 at low quality blocked the painted sky and
smudged the gold "TECH" sign. JPEG is what the claude.ai preview serves, so it gets the most care.
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "MACS website" / "assets"
JOBS = [  # (source, upscaled master if made, output stem, widths)
    ("hero.png", ROOT / "art" / "hero-2x.webp", "hero", (960, 1672, 2400, 3200)),
    ("techTowerDark.png", ROOT / "art" / "hero-dark-2x.webp", "hero-dark", (960, 1672, 2400, 3200)),
    ("trackmania.jpeg", None, "trackmania", (800, 1400, 2400)),
]


def sized(src, width):
    if width == src.width:
        return src
    out = src.resize((width, round(src.height * width / src.width)), Image.LANCZOS)
    if width > src.width:   # enlarging: restore some edge contrast lost to resampling
        out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    return out


for source, master, stem, widths in JOBS:
    if master and master.exists():
        src = Image.open(master).convert("RGB")
        print(f"{stem}: from {master.relative_to(ROOT)} ({src.width}x{src.height})")
    else:
        src = Image.open(ASSETS / source).convert("RGB")
        if master:
            print(f"{stem}: no {master.relative_to(ROOT)}, enlarging {source}; run scripts/upscale_paintings.py first")
    for width in widths:
        im = sized(src, width)
        base = ASSETS / f"{stem}-{width}"
        im.save(base.with_suffix(".jpg"), "JPEG", quality=86, subsampling=0, optimize=True, progressive=True)
        im.save(base.with_suffix(".webp"), "WEBP", quality=86, method=6)
        im.save(base.with_suffix(".avif"), "AVIF", quality=72, subsampling="4:4:4", speed=4)
        sizes = ", ".join(f"{ext} {base.with_suffix('.' + ext).stat().st_size // 1024}KB" for ext in ("avif", "webp", "jpg"))
        print(f"{stem}-{width} ({im.width}x{im.height}): {sizes}")
