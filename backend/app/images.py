"""Opens any common kind of picture and strips their metadata before anything else sees them."""
from __future__ import annotations

import io
import warnings

from PIL import Image, ImageOps, UnidentifiedImageError

from .config import PUBLIC

try:
    from pillow_heif import register_heif_opener

    register_heif_opener()  # iPhone photos
except ImportError:  # the app still works without it
    pass

MAX_BYTES = 25 * 1024 * 1024
MAX_PIXELS = 40_000_000 if PUBLIC else 120_000_000  # the free server has little memory
# Everything a phone or computer saves pictures as. Formats that need other programs to open are left out.
WANTED = ("PNG", "JPEG", "MPO", "WEBP", "HEIF", "AVIF", "GIF", "BMP", "DIB", "TIFF", "ICO", "JPEG2000", "TGA", "PPM", "PCX", "SGI", "QOI")
MAX_SIDE = 2000


class ImageError(Exception):
    """An unusable image. The message is shown to the user."""


def prepare(data: bytes) -> bytes:
    """Return a clean JPEG with no EXIF data, such as location."""
    if len(data) > MAX_BYTES:
        raise ImageError("This picture is larger than 25 MB. Take a screenshot of it and use that.")
    Image.init()
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", Image.DecompressionBombWarning)
            image = Image.open(io.BytesIO(data), formats=[name for name in WANTED if name in Image.OPEN])
            if image.width * image.height > MAX_PIXELS:
                raise ImageError("This picture is too large. Take a screenshot of it and use that.")
            image.draft("RGB", (MAX_SIDE, MAX_SIDE))  # opens very large photos faster
            image = ImageOps.exif_transpose(image)
            if image.mode in ("RGBA", "LA", "P"):
                image = image.convert("RGBA")
                background = Image.new("RGB", image.size, "white")
                background.paste(image, mask=image.getchannel("A"))
                image = background
            image = image.convert("RGB")
            image.thumbnail((MAX_SIDE, MAX_SIDE))
            output = io.BytesIO()
            image.save(output, "JPEG", quality=88)
            return output.getvalue()
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError, Image.DecompressionBombError) as exc:
        raise ImageError("This picture could not be opened. Take a screenshot of it and use that.") from exc
