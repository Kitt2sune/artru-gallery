from __future__ import annotations

from typing import Sequence

import cv2
import numpy as np


Point = tuple[float, float]


def _normalize_quad(quad: Sequence[dict], width: int, height: int) -> np.ndarray:
    """Квадрат стены: [{x,y}] в долях 0–1 или в пикселях."""
    pts = []
    for p in quad:
        x, y = float(p["x"]), float(p["y"])
        if x <= 1.0 and y <= 1.0 and x >= 0 and y >= 0:
            pts.append([x * width, y * height])
        else:
            pts.append([x, y])
    return np.array(pts, dtype=np.float32)


def detect_wall_quad(image_bgr: np.ndarray) -> list[dict]:
    """
    Автоопределение плоскости стены: контуры + аппроксимация четырёхугольника.
  Возвращает нормализованные координаты TL, TR, BR, BL.
    """
    h, w = image_bgr.shape[:2]
    scale = 800 / max(w, h)
    if scale < 1:
        small = cv2.resize(image_bgr, None, fx=scale, fy=scale)
    else:
        small = image_bgr.copy()
        scale = 1.0

    sh, sw = small.shape[:2]
    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(gray, 50, 150)
    edges = cv2.dilate(edges, np.ones((3, 3), np.uint8), iterations=1)

    contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    best = None
    best_score = 0.0
    img_area = sw * sh

    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area < img_area * 0.02 or area > img_area * 0.65:
            continue
        peri = cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
        if len(approx) != 4:
            continue
        if not cv2.isContourConvex(approx):
            continue

        pts = approx.reshape(4, 2).astype(np.float32)
        pts = _order_quad_points(pts)
        cx = pts[:, 0].mean()
        cy = pts[:, 1].mean()
        if cy < sh * 0.12 or cy > sh * 0.75:
            continue
        if cx < sw * 0.15 or cx > sw * 0.85:
            continue
        score = area * (1 - abs(cx / sw - 0.5))
        if score > best_score:
            best_score = score
            best = pts

    if best is None:
        return _default_quad()

    best /= scale
    return [
        {"x": float(best[0][0] / w), "y": float(best[0][1] / h)},
        {"x": float(best[1][0] / w), "y": float(best[1][1] / h)},
        {"x": float(best[2][0] / w), "y": float(best[2][1] / h)},
        {"x": float(best[3][0] / w), "y": float(best[3][1] / h)},
    ]


def _default_quad() -> list[dict]:
    return [
        {"x": 0.28, "y": 0.18},
        {"x": 0.72, "y": 0.16},
        {"x": 0.76, "y": 0.55},
        {"x": 0.24, "y": 0.58},
    ]


def _order_quad_points(pts: np.ndarray) -> np.ndarray:
    """TL, TR, BR, BL."""
    s = pts.sum(axis=1)
    diff = np.diff(pts, axis=1).reshape(-1)
    tl = pts[np.argmin(s)]
    br = pts[np.argmax(s)]
    tr = pts[np.argmin(diff)]
    bl = pts[np.argmax(diff)]
    return np.array([tl, tr, br, bl], dtype=np.float32)


def fit_artwork_on_scene(
    scene_bgr: np.ndarray,
    artwork_bgr: np.ndarray,
    wall_quad: Sequence[dict],
    scale: float = 1.0,
    shadow_strength: float = 0.35,
) -> tuple[np.ndarray, dict]:
    """
    Проецирует картину на стену. scale — доля ширины четырёхугольника под холст.
    """
    h, w = scene_bgr.shape[:2]
    dst = _normalize_quad(wall_quad, w, h)
    dst = _order_quad_points(dst)

    # scale: уменьшаем quad относительно центра стены
    if scale != 1.0:
        cx, cy = dst[:, 0].mean(), dst[:, 1].mean()
        center = np.array([cx, cy], dtype=np.float32)
        dst = (dst - center) * scale + center

    wall_w = np.linalg.norm(dst[1] - dst[0])
    wall_h = np.linalg.norm(dst[3] - dst[0])
    target_w = max(int(wall_w), 32)
    aspect = artwork_bgr.shape[0] / artwork_bgr.shape[1]
    target_h = max(int(target_w * aspect), 32)
    art = cv2.resize(artwork_bgr, (target_w, target_h), interpolation=cv2.INTER_AREA)

    src = np.float32([[0, 0], [target_w, 0], [target_w, target_h], [0, target_h]])
    matrix = cv2.getPerspectiveTransform(src, dst)

    result = scene_bgr.copy().astype(np.float32)

    warped = cv2.warpPerspective(art, matrix, (w, h), flags=cv2.INTER_LINEAR)
    mask = cv2.warpPerspective(
        np.ones((target_h, target_w), dtype=np.uint8) * 255,
        matrix,
        (w, h),
        flags=cv2.INTER_LINEAR,
    )
    mask_f = (mask.astype(np.float32) / 255.0)[:, :, np.newaxis]

    if shadow_strength > 0:
        shadow = np.zeros((h, w), dtype=np.float32)
        offset = dst.copy()
        offset[:, 0] += 8
        offset[:, 1] += 12
        cv2.fillConvexPoly(shadow, offset.astype(np.int32), 1.0)
        shadow = cv2.GaussianBlur(shadow, (21, 21), 0) * shadow_strength
        result *= 1 - shadow[:, :, np.newaxis]

    result = result * (1 - mask_f) + warped.astype(np.float32) * mask_f

    frame_mask = cv2.erode(mask, np.ones((3, 3), np.uint8), iterations=1)
    contours, _ = cv2.findContours(frame_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    out = np.clip(result, 0, 255).astype(np.uint8)
    if contours:
        cv2.drawContours(out, contours, -1, (40, 36, 32), 2)

    meta = {
        "wall_quad": [
            {"x": float(p[0] / w), "y": float(p[1] / h)} for p in dst
        ],
        "confidence": 0.85 if len(wall_quad) == 4 else 0.5,
    }
    return out, meta
