from __future__ import annotations

import json
import uuid
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
UPLOADS = ROOT / "uploads" / "scenes"
OUTPUTS = ROOT / "outputs"
META_SUFFIX = ".meta.json"

UPLOADS.mkdir(parents=True, exist_ok=True)
OUTPUTS.mkdir(parents=True, exist_ok=True)


def save_scene(image_bgr: np.ndarray, original_name: str) -> str:
    scene_id = uuid.uuid4().hex[:12]
    path = UPLOADS / f"{scene_id}.jpg"
    cv2.imwrite(str(path), image_bgr, [cv2.IMWRITE_JPEG_QUALITY, 92])
    meta = {
        "id": scene_id,
        "original_name": original_name,
        "wall_quad": None,
    }
    _write_meta(scene_id, meta)
    return scene_id


def load_scene(scene_id: str) -> np.ndarray | None:
    path = UPLOADS / f"{scene_id}.jpg"
    if not path.exists():
        return None
    return cv2.imread(str(path))


def get_meta(scene_id: str) -> dict | None:
    path = UPLOADS / f"{scene_id}{META_SUFFIX}"
    if not path.exists():
        return None
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def update_wall_quad(scene_id: str, wall_quad: list[dict]) -> bool:
    meta = get_meta(scene_id)
    if not meta:
        return False
    meta["wall_quad"] = wall_quad
    _write_meta(scene_id, meta)
    return True


def save_output(scene_id: str, artwork_id: str, image_bgr: np.ndarray) -> str:
    name = f"{scene_id}_{artwork_id}.jpg"
    path = OUTPUTS / name
    cv2.imwrite(str(path), image_bgr, [cv2.IMWRITE_JPEG_QUALITY, 90])
    return name


def _write_meta(scene_id: str, meta: dict) -> None:
    path = UPLOADS / f"{scene_id}{META_SUFFIX}"
    with path.open("w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
