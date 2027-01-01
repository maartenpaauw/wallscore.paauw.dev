import sys
from pathlib import Path

from PIL import Image

for name in sys.argv[1:]:
    for file in Path(name).rglob("*.png"):
        with Image.open(file) as picture:
            reduced = picture.convert("RGB").quantize(32, dither=Image.Dither.NONE)
        reduced.save(file, optimize=True)
