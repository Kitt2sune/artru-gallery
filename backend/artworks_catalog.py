from __future__ import annotations

import json
import os
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen

import cv2
import numpy as np
from PIL import Image, ImageDraw

DATA_PATH = Path(__file__).resolve().parent / "data" / "artworks.json"
ROOT = Path(__file__).resolve().parent.parent

_CACHE: tuple[float, list[dict]] | None = None
_CACHE_TTL = 15


def _load_env() -> None:
    for name in (".env.local", ".env"):
        path = ROOT / name
        if not path.exists():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            os.environ.setdefault(key.strip(), value.strip().strip('"'))


_load_env()

GALLERY_API_URL = (
    os.environ.get("GALLERY_API_URL")
    or os.environ.get("NEXTAUTH_URL")
    or "http://127.0.0.1:3000"
)


def _load_static_catalog() -> list[dict]:
    if not DATA_PATH.exists():
        return []
    with DATA_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def _fetch_live_catalog() -> list[dict]:
    global _CACHE
    now = time.time()
    if _CACHE and now - _CACHE[0] < _CACHE_TTL:
        return _CACHE[1]

    base = GALLERY_API_URL.rstrip("/")
    with urlopen(f"{base}/api/artworks", timeout=8) as resp:
        data = json.loads(resp.read().decode())

    items = data.get("items") or []
    _CACHE = (now, items)
    return items


def load_catalog() -> list[dict]:
    try:
        live = _fetch_live_catalog()
        if live:
            return live
    except (URLError, OSError, TimeoutError, json.JSONDecodeError, KeyError):
        pass
    return _load_static_catalog()


def get_artwork(artwork_id: str, image_url: str | None = None) -> dict | None:
    for item in load_catalog():
        if item.get("id") == artwork_id:
            return item
    if image_url:
        return {"id": artwork_id, "imageUrl": image_url}
    return None


def _resolve_image_url(url: str) -> str:
    if url.startswith(("http://", "https://")):
        return url
    if url.startswith("/"):
        return f"{GALLERY_API_URL.rstrip('/')}{url}"
    return url


def _load_image_from_url(url: str, width: int, height: int) -> np.ndarray:
    resolved = _resolve_image_url(url)
    with urlopen(resolved, timeout=20) as resp:
        data = resp.read()
    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode artwork image")
    return cv2.resize(img, (width, height), interpolation=cv2.INTER_AREA)


def render_artwork(artwork: dict, width: int = 800, height: int | None = None) -> np.ndarray:
    """Загрузка реального изображения или синтетическое превью."""
    aspect = artwork.get("aspect", 4 / 3)
    if height is None:
        height = int(width / aspect)

    image_url = artwork.get("imageUrl")
    if image_url:
        try:
            return _load_image_from_url(image_url, width, height)
        except Exception:
            pass

    aspect = artwork.get("aspect", 4 / 3)
    if height is None:
        height = int(width / aspect)
    hue = int(artwork.get("hue", 30))

    img = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(img)

    for y in range(height):
        t = y / max(height - 1, 1)
        r = int(180 + (80 - 180) * t + (hue % 30))
        g = int(160 + (60 - 160) * t)
        b = int(140 + (50 - 140) * t)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    for i in range(6):
        cx = int(width * (0.15 + i * 0.12))
        cy = int(height * (0.25 + (i % 3) * 0.2))
        rx = width // 5
        ry = height // 6
        color = (
            int(120 + (hue + i * 15) % 80),
            int(100 + i * 10),
            int(90 + i * 8),
        )
        draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=color)

    frame = max(4, min(width, height) // 40)
    draw.rectangle([frame, frame, width - frame, height - frame], outline=(40, 36, 32), width=frame)

    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
