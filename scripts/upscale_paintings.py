"""Make 2x masters of the Tech Tower paintings with Real-ESRGAN, for scripts/export_images.py.

Run from the repository root:  python scripts/upscale_paintings.py      (about 5 minutes on a CPU)
Needs: Pillow, numpy and PyTorch (the CPU build is enough).

The paintings only exist at 1672 x 941, which a 2560 px screen stretches 1.5x. This upscales each one
4x with Real-ESRGAN x4plus, shrinks the result to 2x (3344 x 1882) and blends 30% of a plain Lanczos
enlargement back in: the model sharpens windows, the TECH sign and roof edges, but on its own it
smooths the painted leaves into flat patches, and the blend keeps the brush texture.

Writes  art/hero-2x.webp  and  art/hero-dark-2x.webp  (lossless; art/ is outside the deployed site).

The weights (BSD-3-Clause, https://github.com/xinntao/Real-ESRGAN) are downloaded once to
~/.cache/realesrgan/, checked against the SHA-256 below and loaded with weights_only=True, so the file
can only supply tensors, never code. The network definition is written out here instead of installing
the realesrgan/basicsr packages.
"""
import hashlib
import os
import sys
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

try:
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
except ImportError:
    sys.exit("PyTorch is needed: pip install torch  (the CPU build is fine)")

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "MACS website" / "assets"
OUT = ROOT / "art"
JOBS = [("hero.png", "hero-2x.webp"), ("techTowerDark.png", "hero-dark-2x.webp")]

WEIGHTS_URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth"
WEIGHTS_SHA256 = "4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1"
WEIGHTS = Path.home() / ".cache" / "realesrgan" / "RealESRGAN_x4plus.pth"
TEXTURE = 0.3   # share of the Lanczos enlargement blended back in


class DenseBlock(nn.Module):
    def __init__(self, nf=64, gc=32):
        super().__init__()
        self.conv1 = nn.Conv2d(nf, gc, 3, 1, 1)
        self.conv2 = nn.Conv2d(nf + gc, gc, 3, 1, 1)
        self.conv3 = nn.Conv2d(nf + 2 * gc, gc, 3, 1, 1)
        self.conv4 = nn.Conv2d(nf + 3 * gc, gc, 3, 1, 1)
        self.conv5 = nn.Conv2d(nf + 4 * gc, nf, 3, 1, 1)
        self.lrelu = nn.LeakyReLU(0.2, True)

    def forward(self, x):
        x1 = self.lrelu(self.conv1(x))
        x2 = self.lrelu(self.conv2(torch.cat((x, x1), 1)))
        x3 = self.lrelu(self.conv3(torch.cat((x, x1, x2), 1)))
        x4 = self.lrelu(self.conv4(torch.cat((x, x1, x2, x3), 1)))
        return self.conv5(torch.cat((x, x1, x2, x3, x4), 1)) * 0.2 + x


class RRDB(nn.Module):
    def __init__(self, nf):
        super().__init__()
        self.rdb1, self.rdb2, self.rdb3 = DenseBlock(nf), DenseBlock(nf), DenseBlock(nf)

    def forward(self, x):
        return self.rdb3(self.rdb2(self.rdb1(x))) * 0.2 + x


class RRDBNet(nn.Module):
    """The 4x generator from Real-ESRGAN (parameter names match the released weights)."""

    def __init__(self, blocks=23, nf=64):
        super().__init__()
        self.conv_first = nn.Conv2d(3, nf, 3, 1, 1)
        self.body = nn.Sequential(*[RRDB(nf) for _ in range(blocks)])
        self.conv_body = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_up1 = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_up2 = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_hr = nn.Conv2d(nf, nf, 3, 1, 1)
        self.conv_last = nn.Conv2d(nf, 3, 3, 1, 1)
        self.lrelu = nn.LeakyReLU(0.2, True)

    def forward(self, x):
        feat = self.conv_first(x)
        feat = feat + self.conv_body(self.body(feat))
        feat = self.lrelu(self.conv_up1(F.interpolate(feat, scale_factor=2, mode="nearest")))
        feat = self.lrelu(self.conv_up2(F.interpolate(feat, scale_factor=2, mode="nearest")))
        return self.conv_last(self.lrelu(self.conv_hr(feat)))


def weights():
    if not WEIGHTS.exists():
        WEIGHTS.parent.mkdir(parents=True, exist_ok=True)
        print(f"downloading {WEIGHTS_URL}")
        urllib.request.urlretrieve(WEIGHTS_URL, WEIGHTS.with_suffix(".part"))
        WEIGHTS.with_suffix(".part").replace(WEIGHTS)
    digest = hashlib.sha256(WEIGHTS.read_bytes()).hexdigest()
    if digest != WEIGHTS_SHA256:
        sys.exit(f"{WEIGHTS} has SHA-256 {digest}, expected {WEIGHTS_SHA256}; delete it and run again")
    state = torch.load(WEIGHTS, map_location="cpu", weights_only=True)
    model = RRDBNet()
    model.load_state_dict(state["params_ema"], strict=True)
    return model.eval()


@torch.inference_mode()
def upscale4(model, img, tile=256, pad=16):
    """Run the model in overlapping tiles so memory stays small; each tile keeps only its centre."""
    a = torch.from_numpy(np.asarray(img, dtype=np.float32) / 255).permute(2, 0, 1)[None]
    _, _, h, w = a.shape
    out = torch.zeros(1, 3, h * 4, w * 4)
    for y in range(0, h, tile):
        for x in range(0, w, tile):
            y0, x0 = max(y - pad, 0), max(x - pad, 0)
            y1, x1 = min(y + tile, h), min(x + tile, w)
            res = model(a[:, :, y0:min(y1 + pad, h), x0:min(x1 + pad, w)])
            oy, ox = (y - y0) * 4, (x - x0) * 4
            out[:, :, y * 4:y1 * 4, x * 4:x1 * 4] = res[:, :, oy:oy + (y1 - y) * 4, ox:ox + (x1 - x) * 4]
    arr = (out[0].clamp(0, 1).permute(1, 2, 0).numpy() * 255 + 0.5).astype(np.uint8)
    return Image.fromarray(arr)


def main():
    torch.set_num_threads(os.cpu_count() or 4)
    model = weights()
    OUT.mkdir(exist_ok=True)
    for source, target in JOBS:
        src = Image.open(ASSETS / source).convert("RGB")
        size = (src.width * 2, src.height * 2)
        sharp = upscale4(model, src).resize(size, Image.LANCZOS)
        soft = src.resize(size, Image.LANCZOS)
        Image.blend(sharp, soft, TEXTURE).save(OUT / target, "WEBP", lossless=True, method=6)
        print(f"{source} {src.size} -> art/{target} {size}")


if __name__ == "__main__":
    main()
