"""Validates screenshots and strips their metadata before anything else sees them."""
from __future__ import annotations

import io
import warnings

from PIL import Image, ImageOps, UnidentifiedImageError

MAX_BYTES = 8 * 1024 * 1024
MAX_PIXELS = 40_000_000
MAX_SIDE = 2000


class ImageError(Exception):
    """An unusable image. The message is shown to the user."""


def prepare(data: bytes) -> bytes:
    """Return a clean JPEG with no EXIF data, such as location."""
    if len(data) > MAX_BYTES:
        raise ImageError("This image is larger than 8 MB. Crop it or take a new screenshot.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", Image.DecompressionBombWarning)
            image = Image.open(io.BytesIO(data), formats=["PNG", "JPEG", "WEBP"])
            if image.width * image.height > MAX_PIXELS:
                raise ImageError("This image has too many pixels. Crop it and try again.")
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
        raise ImageError("This file is not a readable image. Use a PNG, JPG or WebP screenshot.") from exc
