from __future__ import annotations

import io
from pathlib import Path

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.artworks_catalog import get_artwork, load_catalog, render_artwork
from backend.fitting_engine import detect_wall_quad, fit_artwork_on_scene
from backend import storage

ROOT = Path(__file__).resolve().parent.parent

app = FastAPI(
    title="ARTRU Virtual Fitting Room",
    description="Примерочная: загрузка макета дизайнера и проекция картины",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class WallQuadUpdate(BaseModel):
    wall_quad: list[dict] = Field(
        ...,
        min_length=4,
        max_length=4,
        description="Четыре угла стены: TL, TR, BR, BL (x,y в долях 0–1)",
    )


class PreviewRequest(BaseModel):
    artwork_id: str
    image_url: str | None = None
    wall_quad: list[dict] | None = None
    scale: float = Field(0.85, ge=0.3, le=1.2)
    shadow: float = Field(0.35, ge=0, le=0.8)


class FitRequest(BaseModel):
    artwork_id: str
    image_url: str | None = None
    wall_quad: list[dict] | None = None
    scale: float = Field(0.85, ge=0.3, le=1.2)
    shadow: float = Field(0.35, ge=0, le=0.8)


def _is_image_upload(file: UploadFile) -> bool:
    if file.content_type and file.content_type.startswith("image/"):
        return True
    name = (file.filename or "").lower()
    return name.endswith((".jpg", ".jpeg", ".png", ".webp", ".bmp"))


def _read_upload_bgr(file: UploadFile) -> np.ndarray:
    data = file.file.read()
    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "Не удалось прочитать изображение. Используйте JPG или PNG.")
    return img


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "artru-fitting"}


@app.get("/api/artworks")
def list_artworks():
    return {"items": load_catalog()}


@app.post("/api/scenes")
async def upload_scene(file: UploadFile = File(...)):
    if not _is_image_upload(file):
        raise HTTPException(400, "Ожидается файл изображения (JPG, PNG, WebP)")

    scene = _read_upload_bgr(file)
    scene_id = storage.save_scene(scene, file.filename or "mockup.jpg")
    detected = detect_wall_quad(scene)
    storage.update_wall_quad(scene_id, detected)

    h, w = scene.shape[:2]
    return {
        "scene_id": scene_id,
        "width": w,
        "height": h,
        "wall_quad": detected,
        "preview_url": f"/api/scenes/{scene_id}/image",
    }


@app.get("/api/scenes/{scene_id}/image")
def get_scene_image(scene_id: str):
    path = storage.UPLOADS / f"{scene_id}.jpg"
    if not path.exists():
        raise HTTPException(404, "Макет не найден")
    return FileResponse(path, media_type="image/jpeg")


@app.get("/api/scenes/{scene_id}")
def get_scene_meta(scene_id: str):
    meta = storage.get_meta(scene_id)
    if not meta:
        raise HTTPException(404, "Макет не найден")
    return meta


@app.put("/api/scenes/{scene_id}/wall")
def set_wall_quad(scene_id: str, body: WallQuadUpdate):
    if storage.load_scene(scene_id) is None:
        raise HTTPException(404, "Макет не найден")
    storage.update_wall_quad(scene_id, body.wall_quad)
    return {"scene_id": scene_id, "wall_quad": body.wall_quad}


@app.post("/api/scenes/{scene_id}/detect-wall")
def redetect_wall(scene_id: str):
    scene = storage.load_scene(scene_id)
    if scene is None:
        raise HTTPException(404, "Макет не найден")
    quad = detect_wall_quad(scene)
    storage.update_wall_quad(scene_id, quad)
    return {"scene_id": scene_id, "wall_quad": quad}


@app.post("/api/scenes/{scene_id}/fit")
def fit_on_scene(scene_id: str, body: FitRequest):
    scene = storage.load_scene(scene_id)
    if scene is None:
        raise HTTPException(404, "Макет не найден")

    artwork = get_artwork(body.artwork_id, body.image_url)
    if not artwork:
        raise HTTPException(404, "Работа не найдена в каталоге")

    meta = storage.get_meta(scene_id) or {}
    wall_quad = body.wall_quad or meta.get("wall_quad")
    if not wall_quad:
        wall_quad = detect_wall_quad(scene)

    art_bgr = render_artwork(artwork)
    result, fit_meta = fit_artwork_on_scene(
        scene, art_bgr, wall_quad, scale=body.scale, shadow_strength=body.shadow
    )

    out_name = storage.save_output(scene_id, body.artwork_id, result)
    _, buf = cv2.imencode(".jpg", result, [cv2.IMWRITE_JPEG_QUALITY, 90])

    return {
        "scene_id": scene_id,
        "artwork_id": body.artwork_id,
        "output_file": out_name,
        "preview_url": f"/api/outputs/{out_name}",
        "wall_quad": fit_meta["wall_quad"],
    }


@app.get("/api/outputs/{filename}")
def get_output(filename: str):
    path = storage.OUTPUTS / filename
    if not path.exists() or ".." in filename:
        raise HTTPException(404, "Результат не найден")
    return FileResponse(path, media_type="image/jpeg")


def _render_preview(
    scene_id: str,
    artwork_id: str,
    image_url: str | None,
    wall_quad: list[dict] | None,
    scale: float,
    shadow: float,
) -> Response:
    scene = storage.load_scene(scene_id)
    if scene is None:
        raise HTTPException(404, "Макет не найден")
    artwork = get_artwork(artwork_id, image_url)
    if not artwork:
        raise HTTPException(404, "Работа не найдена")

    meta = storage.get_meta(scene_id) or {}
    quad = wall_quad or meta.get("wall_quad") or detect_wall_quad(scene)
    art_bgr = render_artwork(artwork)
    result, _ = fit_artwork_on_scene(
        scene, art_bgr, quad, scale=scale, shadow_strength=shadow
    )
    _, buf = cv2.imencode(".jpg", result, [cv2.IMWRITE_JPEG_QUALITY, 85])
    return Response(content=buf.tobytes(), media_type="image/jpeg")


@app.get("/api/scenes/{scene_id}/fit/preview", response_class=Response)
def fit_preview_get(
    scene_id: str,
    artwork_id: str,
    scale: float = 0.85,
    shadow: float = 0.35,
):
    return _render_preview(scene_id, artwork_id, None, None, scale, shadow)


@app.post("/api/scenes/{scene_id}/fit/preview", response_class=Response)
def fit_preview_post(scene_id: str, body: PreviewRequest):
    return _render_preview(
        scene_id,
        body.artwork_id,
        body.image_url,
        body.wall_quad,
        body.scale,
        body.shadow,
    )


static_dir = StaticFiles(directory=str(ROOT), html=True)
app.mount("/", static_dir, name="static")
