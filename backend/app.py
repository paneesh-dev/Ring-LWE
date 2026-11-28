"""
FastAPI server exposing Ring-LWE KEM, HKDF-SHA256, AES-256-GCM image encryption,
decryption, one-bit mismatch simulation, visual comparison, and logs.
"""
from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.crypto_service import PROJECT_ROOT, service

app = FastAPI(
    title="Ring-LWE Secure Image Encryption & Key Exchange API",
    version="1.0.0",
    description="Educational post-quantum Ring-LWE KEM + HKDF-SHA256 + AES-256-GCM research backend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SessionRequest(BaseModel):
    session_id: str | None = None


class EncryptRequest(BaseModel):
    session_id: str | None = None
    auto_prepare: bool = False


class MismatchRequest(BaseModel):
    session_id: str | None = None
    byte_index: int = Field(default=0, ge=0, le=31)
    bit_index: int = Field(default=0, ge=0, le=7)


@app.get("/api/health")
def health():
    sample_exists = (PROJECT_ROOT / "133830210639964566.jpg").exists()
    return {"status": "ok", "has_sample_image": sample_exists}


@app.get("/api/dashboard")
def get_dashboard():
    return service.get_dashboard_state()


@app.post("/api/upload")
async def upload_image(
    file: UploadFile = File(...),
    session_id: str | None = Form(default=None),
):
    try:
        content = await file.read()
        meta = service.upload_image(file.filename or "uploaded_image.png", content, session_id)
        return {"status": "success", "session": meta, "dashboard": service.get_dashboard_state()}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Upload error: {exc}") from exc


@app.post("/api/upload/sample")
def upload_sample_image():
    sample_path = PROJECT_ROOT / "133830210639964566.jpg"
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail="Sample image not found in project root.")
    meta = service.upload_image(sample_path.name, sample_path.read_bytes())
    return {"status": "success", "session": meta, "dashboard": service.get_dashboard_state()}


@app.delete("/api/sessions/{session_id}/image")
def remove_image(session_id: str):
    result = service.remove_image(session_id)
    return {**result, "dashboard": service.get_dashboard_state()}


@app.post("/api/kem/keygen")
def kem_keygen(req: SessionRequest):
    try:
        kem = service.kem_keygen(req.session_id)
        return {"status": "success", "kem": kem, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/kem/encapsulate")
def kem_encapsulate(req: SessionRequest):
    try:
        kem = service.kem_encapsulate(req.session_id)
        return {"status": "success", "kem": kem, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/kem/decapsulate")
def kem_decapsulate(req: SessionRequest):
    try:
        kem = service.kem_decapsulate(req.session_id)
        return {"status": "success", "kem": kem, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/kdf/derive")
def kdf_derive(req: SessionRequest):
    try:
        kdf = service.derive_kdf(req.session_id)
        return {"status": "success", "kdf": kdf, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/encrypt")
def encrypt_image(req: EncryptRequest):
    try:
        enc = service.encrypt_image(req.session_id, auto_prepare=req.auto_prepare)
        return {"status": "success", "encryption": enc, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/encrypt/download/{session_id}")
def download_encrypted_package(session_id: str):
    try:
        pkg_path = service.get_encrypted_package_path(session_id)
        return FileResponse(
            path=pkg_path,
            media_type="application/json",
            filename="encrypted_image.json",
        )
    except (KeyError, FileNotFoundError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/decrypt")
def decrypt_active_session(req: SessionRequest):
    try:
        dec = service.decrypt_package(req.session_id)
        return {"status": "success", "decryption": dec, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/decrypt/upload")
async def decrypt_uploaded_package(
    file: UploadFile = File(...),
    session_id: str | None = Form(default=None),
):
    try:
        raw = await file.read()
        dec = service.decrypt_package(session_id, package_bytes=raw)
        return {"status": "success", "decryption": dec, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/mismatch-simulate")
def mismatch_simulate(req: MismatchRequest):
    try:
        result = service.simulate_one_bit_mismatch(
            req.session_id, byte_index=req.byte_index, bit_index=req.bit_index
        )
        return {"status": "success", "mismatch": result, "dashboard": service.get_dashboard_state()}
    except (KeyError, ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/compare/{session_id}")
def compare_images(session_id: str):
    try:
        comparison = service.compare_images(session_id)
        return {"status": "success", "comparison": comparison, "dashboard": service.get_dashboard_state()}
    except (KeyError, FileNotFoundError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/logs")
def get_logs():
    return {"logs": service.logs}


@app.delete("/api/logs")
def clear_logs():
    service.logs.clear()
    service.add_log("info", "SYSTEM", "Execution log buffer cleared.")
    return {"logs": service.logs}


@app.get("/api/sessions/{session_id}/image/{kind}")
def serve_session_image(session_id: str, kind: str):
    try:
        img_path = service.get_image_path(session_id, kind)
        return FileResponse(
            path=img_path,
            media_type="image/png",
            headers={"Cache-Control": "no-store"},
        )
    except (KeyError, ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


# Serve built frontend if present (for single-command production serving)
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")
