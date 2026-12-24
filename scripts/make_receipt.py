"""Prepare the transfer receipt (dekont) for the auto top-up tutorial:
render crop + a privacy version where everything is blurred except the bank header,
the sender line (Gönderen) and the amount line (İşlem Tutarı). Writes boxes.json with
the kept regions in crop pixels (used for highlights/zooms in the video)."""
import json
from PIL import Image, ImageFilter, ImageDraw
SRC = "public/transfer/raw/dekont-1.png"; OUT = "public/transfer/"
CROP = (101, 10, 2277, 1379)                       # content bbox + margin
KEEP = {                                           # full-render pixel boxes (x0, y0, x1, y1)
    "header": (110, 30, 1400, 178),
    "sender": (200, 750, 862, 788),
    "amount": (200, 871, 652, 914),
}
im = Image.open(SRC).convert("RGB").crop(CROP)
ox, oy = CROP[:2]
boxes = {k: (x0 - ox, y0 - oy, x1 - ox, y1 - oy) for k, (x0, y0, x1, y1) in KEEP.items()}
# strong blur + light pixelation so nothing is recoverable
bl = im.filter(ImageFilter.GaussianBlur(18))
small = bl.resize((bl.width // 10, bl.height // 10), Image.BILINEAR)
bl = small.resize(im.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
for b in boxes.values():
    bl.paste(im.crop(b), b[:2])
im.save(OUT + "receipt-sharp.png"); bl.save(OUT + "receipt.png")
json.dump({"size": im.size, "boxes": boxes}, open(OUT + "boxes.json", "w"), indent=1)
print(im.size, boxes)
