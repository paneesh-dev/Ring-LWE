"""
Reusable cryptographic & session orchestration service for the
Ring-LWE Based Key Exchange Protocol and Secure Image Encryption platform.

Reuses the core Ring-LWE KEM, HKDF-SHA256, and AES-256-GCM primitives from
`ring_lwe_image_encryption.py`.
"""
from __future__ import annotations

import base64
import hashlib
import json
import os
import shutil
import sys
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

import ring_lwe_image_encryption as rlwe  # noqa: E402

N = rlwe.N
Q = rlwe.Q
ETA = rlwe.ETA

SESSIONS_DIR = Path(__file__).resolve().parent / "sessions"
METRICS_FILE = Path(__file__).resolve().parent / "metrics.json"


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _fingerprint(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:16]


def _sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _mask_key_bytes(length: int = 32, tag: str = "256-bit") -> str:
    blocks = " ".join(["••••"] * 8)
    return f"{blocks} [{tag} masked]"


def _image_rgb_sha256(image_path: Path) -> tuple[str, tuple[int, int]]:
    with Image.open(image_path) as im:
        rgb = im.convert("RGB")
        return _sha256_hex(rgb.tobytes()), rgb.size


def _format_bytes(size: int) -> str:
    if size < 1024:
        return f"{size} B"
    if size < 1024 * 1024:
        return f"{size / 1024:.2f} KB"
    return f"{size / (1024 * 1024):.2f} MB"


class CryptoLabService:
    """Manages cryptographic sessions, metrics, and execution logs."""

    def __init__(self) -> None:
        SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
        self.sessions: dict[str, dict[str, Any]] = {}
        self.active_session_id: str | None = None
        self.logs: list[dict[str, Any]] = []
        self.metrics: dict[str, Any] = self._load_metrics()
        self.recent_activities: list[dict[str, Any]] = self.metrics.pop("recent_activities", [])
        self._load_existing_sessions()
        self.add_log("info", "SYSTEM", "Ring-LWE Cryptography Backend initialized (N=256, Q=12289, η=2).")

    def _load_metrics(self) -> dict[str, Any]:
        default = {
            "total_encrypted": 0,
            "key_agreements": 0,
            "successful_decryptions": 0,
            "integrity_status": "PENDING",
            "recent_activities": [],
        }
        if METRICS_FILE.exists():
            try:
                loaded = json.loads(METRICS_FILE.read_text(encoding="utf-8"))
                default.update(loaded)
            except Exception:
                pass
        return default

    def _save_metrics(self) -> None:
        payload = {
            **self.metrics,
            "recent_activities": self.recent_activities[:15],
        }
        METRICS_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def _load_existing_sessions(self) -> None:
        for meta_file in sorted(SESSIONS_DIR.glob("*/session_meta.json"), key=lambda p: p.stat().st_mtime):
            try:
                meta = json.loads(meta_file.read_text(encoding="utf-8"))
                sid = meta["session_id"]
                session_dir = meta_file.parent
                if not (session_dir / "original_image.png").exists():
                    continue
                session: dict[str, Any] = {"meta": meta, "dir": session_dir}
                keys_file = session_dir / "kem_keys.npz"
                if keys_file.exists():
                    npz = np.load(keys_file)
                    session["public_key"] = {"a": npz["a"], "b": npz["b"]}
                    session["secret_key"] = npz["s"]
                    if "u" in npz and "v" in npz:
                        session["kem_ciphertext"] = {"u": npz["u"], "v": npz["v"]}
                secrets_file = session_dir / "session_secrets.npz"
                if secrets_file.exists():
                    s_npz = np.load(secrets_file)
                    if "alice_secret" in s_npz:
                        session["alice_secret"] = bytes(s_npz["alice_secret"].tolist())
                    if "bob_secret" in s_npz:
                        session["bob_secret"] = bytes(s_npz["bob_secret"].tolist())
                    if "salt" in s_npz:
                        session["salt"] = bytes(s_npz["salt"].tolist())
                    if "aes_key" in s_npz:
                        session["aes_key"] = bytes(s_npz["aes_key"].tolist())
                self.sessions[sid] = session
                self.active_session_id = sid
            except Exception:
                continue

    def _persist_session(self, sid: str) -> None:
        session = self.sessions[sid]
        session_dir: Path = session["dir"]
        session_dir.mkdir(parents=True, exist_ok=True)
        (session_dir / "session_meta.json").write_text(
            json.dumps(session["meta"], indent=2), encoding="utf-8"
        )
        if "public_key" in session and "secret_key" in session:
            arrays: dict[str, Any] = {
                "a": session["public_key"]["a"],
                "b": session["public_key"]["b"],
                "s": session["secret_key"],
            }
            if "kem_ciphertext" in session:
                arrays["u"] = session["kem_ciphertext"]["u"]
                arrays["v"] = session["kem_ciphertext"]["v"]
            np.savez(session_dir / "kem_keys.npz", **arrays)

        secret_arrays: dict[str, Any] = {}
        for key in ("alice_secret", "bob_secret", "salt", "aes_key"):
            if key in session and session[key] is not None:
                secret_arrays[key] = np.frombuffer(session[key], dtype=np.uint8)
        if secret_arrays:
            np.savez(session_dir / "session_secrets.npz", **secret_arrays)

    def add_log(self, level: str, stage: str, message: str, detail: str | None = None) -> dict[str, Any]:
        entry = {
            "id": str(uuid.uuid4())[:8],
            "timestamp": _now_iso(),
            "level": level,  # info | success | error | warning
            "stage": stage,
            "message": message,
            "detail": detail,
        }
        self.logs.append(entry)
        if len(self.logs) > 250:
            self.logs = self.logs[-250:]
        return entry

    def add_activity(self, title: str, status: str, detail: str) -> None:
        self.recent_activities.insert(
            0,
            {
                "id": str(uuid.uuid4())[:8],
                "timestamp": _now_iso(),
                "title": title,
                "status": status,
                "detail": detail,
            },
        )
        self.recent_activities = self.recent_activities[:15]
        self._save_metrics()

    def _get_session(self, session_id: str | None) -> dict[str, Any]:
        sid = session_id or self.active_session_id
        if not sid or sid not in self.sessions:
            raise KeyError("No active cryptographic session found. Please upload an image first.")
        return self.sessions[sid]

    def get_dashboard_state(self) -> dict[str, Any]:
        active_meta = None
        if self.active_session_id and self.active_session_id in self.sessions:
            active_meta = self.sessions[self.active_session_id]["meta"]
        return {
            "metrics": self.metrics,
            "recent_activities": self.recent_activities,
            "active_session": active_meta,
            "logs": self.logs[-80:],
            "parameters": {"n": N, "q": Q, "eta": ETA},
        }

    def upload_image(self, filename: str, raw_bytes: bytes, session_id: str | None = None) -> dict[str, Any]:
        ext = Path(filename).suffix.lower()
        if ext not in {".png", ".jpg", ".jpeg"}:
            self.add_log("error", "UPLOAD", f"Rejected unsupported file format: {filename}")
            raise ValueError("Only PNG, JPG, and JPEG images are supported.")

        sid = session_id if (session_id and session_id in self.sessions) else str(uuid.uuid4())[:12]
        session_dir = SESSIONS_DIR / sid
        session_dir.mkdir(parents=True, exist_ok=True)

        temp_path = session_dir / f"raw_upload{ext}"
        temp_path.write_bytes(raw_bytes)

        try:
            with Image.open(temp_path) as im:
                rgb = im.convert("RGB")
                width, height = rgb.size
                rgb_bytes = rgb.tobytes()
                original_png = session_dir / "original_image.png"
                rgb.save(original_png, format="PNG", compress_level=3)
        except Exception as exc:
            temp_path.unlink(missing_ok=True)
            self.add_log("error", "UPLOAD", f"Failed to decode uploaded image: {filename}", str(exc))
            raise ValueError(f"Invalid image file: {exc}") from exc

        pixel_sha256 = _sha256_hex(rgb_bytes)
        png_size = original_png.stat().st_size

        # Reset downstream artifacts if replacing image in an existing session
        for fname in ("decrypted_image.png", "static_noise_demo.png", "encrypted_image.json"):
            (session_dir / fname).unlink(missing_ok=True)

        meta = {
            "session_id": sid,
            "filename": filename,
            "format": ext.lstrip(".").upper(),
            "width": width,
            "height": height,
            "mode": "RGB",
            "uploaded_size_bytes": len(raw_bytes),
            "uploaded_size_human": _format_bytes(len(raw_bytes)),
            "png_size_bytes": png_size,
            "png_size_human": _format_bytes(png_size),
            "pixel_count": width * height,
            "pixel_sha256": pixel_sha256,
            "original_image_url": f"/api/sessions/{sid}/image/original?t={int(time.time()*1000)}",
            "kem": None,
            "kdf": None,
            "encryption": None,
            "decryption": None,
            "mismatch": None,
            "created_at": _now_iso(),
        }
        self.sessions[sid] = {"meta": meta, "dir": session_dir}
        self.active_session_id = sid
        self._persist_session(sid)

        self.add_log(
            "success",
            "UPLOAD",
            f"Image uploaded & normalized to RGB: {filename} ({width}×{height}, {_format_bytes(len(raw_bytes))})",
            f"RGB SHA-256: {pixel_sha256[:20]}...",
        )
        self.add_activity("Image Uploaded", "READY", f"{filename} ({width}×{height})")
        return meta

    def remove_image(self, session_id: str | None) -> dict[str, Any]:
        sid = session_id or self.active_session_id
        if sid and sid in self.sessions:
            session_dir: Path = self.sessions[sid]["dir"]
            del self.sessions[sid]
            if self.active_session_id == sid:
                self.active_session_id = next(reversed(self.sessions), None)
            shutil.rmtree(session_dir, ignore_errors=True)
            self.add_log("info", "UPLOAD", f"Removed image and cleared session {sid}.")
        return {"removed": True, "active_session_id": self.active_session_id}

    def kem_keygen(self, session_id: str | None) -> dict[str, Any]:
        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        self.add_log("info", "KEM", "Ring-LWE key generation started (Bob generating public & secret polynomials).")

        t0 = time.perf_counter()
        public_key, secret_key = rlwe.keygen()
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        session["public_key"] = public_key
        session["secret_key"] = secret_key
        # Reset subsequent KEM/KDF/encryption steps
        session.pop("kem_ciphertext", None)
        session.pop("alice_secret", None)
        session.pop("bob_secret", None)
        session.pop("salt", None)
        session.pop("aes_key", None)

        kem_info = {
            "n": N,
            "q": Q,
            "eta": ETA,
            "keygen_ms": elapsed_ms,
            "a_sample": [int(x) for x in public_key["a"][:16]],
            "b_sample": [int(x) for x in public_key["b"][:16]],
            "a_fingerprint": _fingerprint(public_key["a"].tobytes()),
            "b_fingerprint": _fingerprint(public_key["b"].tobytes()),
            "secret_key_masked": _mask_key_bytes(32, "256-coeff CBD poly"),
            "secret_key_fingerprint": _fingerprint(secret_key.tobytes()),
            "encapsulated": False,
            "decapsulated": False,
            "secrets_match": False,
            "status": "KEYGEN_COMPLETE",
        }
        session["meta"]["kem"] = kem_info
        session["meta"]["kdf"] = None
        session["meta"]["encryption"] = None
        session["meta"]["decryption"] = None
        session["meta"]["mismatch"] = None
        self._persist_session(sid)

        self.add_log(
            "success",
            "KEM",
            f"Bob generated Ring-LWE keypair (N={N}, Q={Q}, η={ETA}) in {elapsed_ms} ms.",
            f"Public key fp: {kem_info['b_fingerprint']}",
        )
        return kem_info

    def kem_encapsulate(self, session_id: str | None) -> dict[str, Any]:
        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        if "public_key" not in session:
            raise ValueError("Generate Bob's Ring-LWE keypair before encapsulation.")

        t0 = time.perf_counter()
        kem_ct, alice_secret = rlwe.encapsulate(session["public_key"])
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        session["kem_ciphertext"] = kem_ct
        session["alice_secret"] = alice_secret

        kem_info = session["meta"]["kem"] or {}
        kem_info.update(
            {
                "encap_ms": elapsed_ms,
                "u_sample": [int(x) for x in kem_ct["u"][:16]],
                "v_sample": [int(x) for x in kem_ct["v"][:16]],
                "u_fingerprint": _fingerprint(kem_ct["u"].tobytes()),
                "v_fingerprint": _fingerprint(kem_ct["v"].tobytes()),
                "alice_secret_masked": _mask_key_bytes(32, "256-bit"),
                "alice_secret_fingerprint": _fingerprint(alice_secret),
                "encapsulated": True,
                "decapsulated": False,
                "secrets_match": False,
                "status": "ENCAPSULATED",
            }
        )
        session["meta"]["kem"] = kem_info
        self._persist_session(sid)

        self.add_log(
            "success",
            "KEM",
            f"KEM encapsulation completed by Alice in {elapsed_ms} ms.",
            f"Ciphertext (u,v) fp: {kem_info['u_fingerprint']} / {kem_info['v_fingerprint']}",
        )
        return kem_info

    def kem_decapsulate(self, session_id: str | None) -> dict[str, Any]:
        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        if "kem_ciphertext" not in session or "secret_key" not in session:
            raise ValueError("Run key generation and encapsulation before decapsulation.")

        t0 = time.perf_counter()
        bob_secret = rlwe.decapsulate(session["kem_ciphertext"], session["secret_key"])
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        alice_secret = session.get("alice_secret")
        match = bool(alice_secret is not None and alice_secret == bob_secret)
        session["bob_secret"] = bob_secret

        kem_info = session["meta"]["kem"] or {}
        kem_info.update(
            {
                "decap_ms": elapsed_ms,
                "bob_secret_masked": _mask_key_bytes(32, "256-bit"),
                "bob_secret_fingerprint": _fingerprint(bob_secret),
                "shared_secret_masked": _mask_key_bytes(32, "256-bit"),
                "shared_secret_fingerprint": _fingerprint(bob_secret),
                "decapsulated": True,
                "secrets_match": match,
                "status": "ESTABLISHED" if match else "MISMATCH",
                "status_message": (
                    "Shared Secret Successfully Established."
                    if match
                    else "Decapsulation mismatch detected."
                ),
            }
        )
        session["meta"]["kem"] = kem_info
        self._persist_session(sid)

        if match:
            self.metrics["key_agreements"] += 1
            self._save_metrics()
            self.add_log(
                "success",
                "KEM",
                f"Shared secret established in {elapsed_ms} ms (Alice & Bob secrets match).",
                f"Shared secret fp: {kem_info['shared_secret_fingerprint']}",
            )
            self.add_activity("Ring-LWE Key Agreement", "PASS", f"Secret fp {kem_info['shared_secret_fingerprint']}")
        else:
            self.add_log("error", "KEM", "Ring-LWE decapsulation failed: Alice and Bob secrets did not match.")
            raise RuntimeError("Ring-LWE decapsulation failed; try running key exchange again.")
        return kem_info

    def derive_kdf(self, session_id: str | None) -> dict[str, Any]:
        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        if "bob_secret" not in session:
            raise ValueError("Establish the Ring-LWE shared secret before HKDF key derivation.")

        t0 = time.perf_counter()
        salt = os.urandom(16)
        aes_key = rlwe.derive_aes_key(session["bob_secret"], salt)
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        session["salt"] = salt
        session["aes_key"] = aes_key

        kdf_info = {
            "algorithm": "HKDF-SHA256",
            "info": "RingLWE-Image-Encryption-Demo-v1",
            "salt_hex": salt.hex(),
            "salt_b64": rlwe.b64(salt),
            "salt_bits": 128,
            "shared_secret_masked": _mask_key_bytes(32, "256-bit"),
            "shared_secret_fingerprint": _fingerprint(session["bob_secret"]),
            "aes_key_masked": _mask_key_bytes(32, "AES-256"),
            "aes_key_fingerprint": _fingerprint(aes_key),
            "key_bits": 256,
            "derive_ms": elapsed_ms,
            "status": "DERIVED",
        }
        session["meta"]["kdf"] = kdf_info
        session["meta"]["encryption"] = None
        session["meta"]["decryption"] = None
        session["meta"]["mismatch"] = None
        self._persist_session(sid)

        self.add_log(
            "success",
            "KDF",
            f"HKDF key derivation completed in {elapsed_ms} ms (256-bit AES key derived).",
            f"AES key fp: {kdf_info['aes_key_fingerprint']} | Salt: {salt.hex()[:16]}...",
        )
        return kdf_info

    def encrypt_image(self, session_id: str | None, auto_prepare: bool = False) -> dict[str, Any]:
        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        session_dir: Path = session["dir"]
        original_png = session_dir / "original_image.png"
        if not original_png.exists():
            raise FileNotFoundError("Original image not found in session. Please upload an image first.")

        if auto_prepare:
            if "bob_secret" not in session:
                self.kem_keygen(sid)
                self.kem_encapsulate(sid)
                self.kem_decapsulate(sid)
            if "aes_key" not in session:
                self.derive_kdf(sid)

        if "aes_key" not in session or "salt" not in session or "kem_ciphertext" not in session:
            raise ValueError("Complete Ring-LWE KEM and HKDF key derivation before encrypting the image.")

        with Image.open(original_png) as im:
            rgb = im.convert("RGB")
            width, height = rgb.size
            image_bytes = rgb.tobytes()

        t0 = time.perf_counter()
        nonce = os.urandom(12)
        aad = f"RGB:{width}x{height}".encode()
        encrypted = AESGCM(session["aes_key"]).encrypt(nonce, image_bytes, aad)
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

        auth_tag = encrypted[-16:]
        ciphertext_body_len = len(encrypted) - 16

        package = {
            "description": "Educational Ring-LWE KEM + HKDF + AES-256-GCM package",
            "session_id": sid,
            "n": N,
            "q": Q,
            "eta": ETA,
            "width": width,
            "height": height,
            "mode": "RGB",
            "kem_u": session["kem_ciphertext"]["u"].tolist(),
            "kem_v": session["kem_ciphertext"]["v"].tolist(),
            "salt": rlwe.b64(session["salt"]),
            "nonce": rlwe.b64(nonce),
            "aad": rlwe.b64(aad),
            "ciphertext": rlwe.b64(encrypted),
        }
        pkg_path = session_dir / "encrypted_image.json"
        pkg_text = json.dumps(package)
        pkg_path.write_text(pkg_text, encoding="utf-8")
        pkg_size = pkg_path.stat().st_size

        enc_info = {
            "algorithm": "AES-256-GCM",
            "key_bits": 256,
            "aes_key_masked": _mask_key_bytes(32, "AES-256"),
            "aes_key_fingerprint": _fingerprint(session["aes_key"]),
            "nonce_bits": 96,
            "nonce_hex": nonce.hex(),
            "nonce_b64": rlwe.b64(nonce),
            "aad_text": aad.decode("ascii"),
            "auth_tag_bits": 128,
            "auth_tag_hex": auth_tag.hex(),
            "plaintext_bytes": len(image_bytes),
            "ciphertext_bytes": ciphertext_body_len,
            "package_size_bytes": pkg_size,
            "package_size_human": _format_bytes(pkg_size),
            "encrypt_ms": elapsed_ms,
            "status": "ENCRYPTED",
            "status_message": "Image Encrypted Successfully.",
            "download_url": f"/api/encrypt/download/{sid}",
        }
        session["meta"]["encryption"] = enc_info
        self._persist_session(sid)

        self.metrics["total_encrypted"] += 1
        self._save_metrics()
        self.add_log(
            "success",
            "ENCRYPT",
            f"AES encryption completed in {elapsed_ms} ms (AES-256-GCM, 96-bit nonce, 128-bit auth tag).",
            f"Auth Tag: {auth_tag.hex()} | Package: {_format_bytes(pkg_size)}",
        )
        self.add_activity(
            "Image Encrypted (AES-256-GCM)",
            "SUCCESS",
            f"{session['meta']['filename']} → {_format_bytes(pkg_size)}",
        )
        return enc_info

    def get_encrypted_package_path(self, session_id: str | None) -> Path:
        session = self._get_session(session_id)
        pkg_path = session["dir"] / "encrypted_image.json"
        if not pkg_path.exists():
            raise FileNotFoundError("Encrypted package has not been generated for this session yet.")
        return pkg_path

    def _resolve_package_and_secret(
        self, session_id: str | None, package_dict: dict[str, Any] | None = None
    ) -> tuple[str, Path, dict[str, Any], np.ndarray]:
        if package_dict is not None:
            pkg_sid = package_dict.get("session_id") or session_id or self.active_session_id
            if not pkg_sid or pkg_sid not in self.sessions or "secret_key" not in self.sessions[pkg_sid]:
                raise ValueError(
                    "Receiver's Ring-LWE private key for this encrypted package was not found in the active keystore. "
                    "Please encrypt an image in this platform first or load a package from a stored session."
                )
            session = self.sessions[pkg_sid]
            pkg_path = session["dir"] / "uploaded_decrypt_package.json"
            pkg_path.write_text(json.dumps(package_dict), encoding="utf-8")
            return pkg_sid, session["dir"], package_dict, session["secret_key"]

        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        pkg_path = session["dir"] / "encrypted_image.json"
        if not pkg_path.exists():
            raise FileNotFoundError("No encrypted JSON package found. Encrypt an image or load a JSON package.")
        if "secret_key" not in session:
            raise ValueError("Receiver Ring-LWE secret key is missing from session.")
        pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
        return sid, session["dir"], pkg, session["secret_key"]

    def decrypt_package(
        self, session_id: str | None, package_bytes: bytes | None = None
    ) -> dict[str, Any]:
        package_dict = None
        if package_bytes is not None:
            try:
                package_dict = json.loads(package_bytes.decode("utf-8"))
            except Exception as exc:
                self.add_log("error", "DECRYPT", "Failed to parse uploaded encrypted JSON package.", str(exc))
                raise ValueError(f"Invalid encrypted JSON package: {exc}") from exc

        sid, session_dir, pkg, secret_key = self._resolve_package_and_secret(session_id, package_dict)
        session = self.sessions[sid]

        required_fields = {"width", "height", "kem_u", "kem_v", "salt", "nonce", "aad", "ciphertext"}
        missing = required_fields - set(pkg.keys())
        if missing:
            raise ValueError(f"Encrypted package missing required fields: {', '.join(sorted(missing))}")

        width = int(pkg["width"])
        height = int(pkg["height"])
        kem_ct = {"u": pkg["kem_u"], "v": pkg["kem_v"]}
        salt = base64.b64decode(pkg["salt"])
        nonce = base64.b64decode(pkg["nonce"])
        aad = base64.b64decode(pkg["aad"])
        encrypted = base64.b64decode(pkg["ciphertext"])

        t0 = time.perf_counter()
        receiver_secret = rlwe.decapsulate(kem_ct, secret_key)
        receiver_key = rlwe.derive_aes_key(receiver_secret, salt)
        try:
            recovered = AESGCM(receiver_key).decrypt(nonce, encrypted, aad)
        except InvalidTag as exc:
            self.metrics["integrity_status"] = "FAIL"
            self._save_metrics()
            self.add_log("error", "DECRYPT", "AES-GCM authentication failed (InvalidTag) during decryption.")
            raise ValueError("Authentication tag verification failed (InvalidTag).") from exc

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
        dec_path = session_dir / "decrypted_image.png"
        dec_img = Image.frombytes("RGB", (width, height), recovered)
        dec_img.save(dec_path, format="PNG", compress_level=3)

        dec_sha256 = _sha256_hex(recovered)
        dec_png_size = dec_path.stat().st_size

        dec_info = {
            "recovery_status": "SUCCESS",
            "integrity_status": "PASS",
            "width": width,
            "height": height,
            "decrypt_ms": elapsed_ms,
            "receiver_secret_masked": _mask_key_bytes(32, "256-bit"),
            "receiver_secret_fingerprint": _fingerprint(receiver_secret),
            "derived_key_masked": _mask_key_bytes(32, "AES-256"),
            "derived_key_fingerprint": _fingerprint(receiver_key),
            "decrypted_sha256": dec_sha256,
            "decrypted_size_bytes": dec_png_size,
            "decrypted_size_human": _format_bytes(dec_png_size),
            "original_image_url": session["meta"].get("original_image_url"),
            "decrypted_image_url": f"/api/sessions/{sid}/image/decrypted?t={int(time.time()*1000)}",
        }
        session["meta"]["decryption"] = dec_info
        self._persist_session(sid)

        self.metrics["successful_decryptions"] += 1
        self.metrics["integrity_status"] = "PASS"
        self._save_metrics()

        self.add_log(
            "success",
            "DECRYPT",
            f"Image decryption completed in {elapsed_ms} ms ({width}×{height}).",
            f"Recovered RGB SHA-256: {dec_sha256[:20]}...",
        )
        self.add_log(
            "success",
            "INTEGRITY",
            "Integrity verification passed (AES-256-GCM 128-bit authentication tag verified).",
        )
        self.add_activity("Image Decrypted & Verified", "PASS", f"{width}×{height} • Integrity PASS")
        return dec_info

    def simulate_one_bit_mismatch(
        self, session_id: str | None, byte_index: int = 0, bit_index: int = 0
    ) -> dict[str, Any]:
        if not (0 <= byte_index < 32):
            raise ValueError("byte_index must be between 0 and 31.")
        if not (0 <= bit_index < 8):
            raise ValueError("bit_index must be between 0 and 7.")

        sid, session_dir, pkg, secret_key = self._resolve_package_and_secret(session_id)
        session = self.sessions[sid]

        width = int(pkg["width"])
        height = int(pkg["height"])
        kem_ct = {"u": pkg["kem_u"], "v": pkg["kem_v"]}
        salt = base64.b64decode(pkg["salt"])
        nonce = base64.b64decode(pkg["nonce"])
        aad = base64.b64decode(pkg["aad"])
        encrypted = base64.b64decode(pkg["ciphertext"])

        # 1. Correct key path
        receiver_secret = rlwe.decapsulate(kem_ct, secret_key)
        correct_key = rlwe.derive_aes_key(receiver_secret, salt)
        t_ok = time.perf_counter()
        recovered = AESGCM(correct_key).decrypt(nonce, encrypted, aad)
        ok_ms = round((time.perf_counter() - t_ok) * 1000, 2)

        # Ensure decrypted_image.png is available for side-by-side comparison
        dec_path = session_dir / "decrypted_image.png"
        if not dec_path.exists():
            Image.frombytes("RGB", (width, height), recovered).save(dec_path, format="PNG", compress_level=3)

        # 2. One-bit modified key path (XOR flip of 1 selected bit)
        xor_mask = 1 << bit_index
        wrong_secret = bytearray(receiver_secret)
        orig_bit = (wrong_secret[byte_index] >> bit_index) & 1
        wrong_secret[byte_index] ^= xor_mask
        flipped_bit = (wrong_secret[byte_index] >> bit_index) & 1
        wrong_secret_bytes = bytes(wrong_secret)

        wrong_key = rlwe.derive_aes_key(wrong_secret_bytes, salt)

        self.add_log(
            "error",
            "MISMATCH",
            f"One-bit mismatch detected: flipped byte[{byte_index}] bit[{bit_index}] ({orig_bit} → {flipped_bit}) via XOR 0x{xor_mask:02x}.",
            f"Correct secret fp: {_fingerprint(receiver_secret)} | Modified secret fp: {_fingerprint(wrong_secret_bytes)}",
        )

        t_fail = time.perf_counter()
        auth_failed = False
        error_type = None
        error_message = None
        try:
            AESGCM(wrong_key).decrypt(nonce, encrypted, aad)
        except InvalidTag:
            auth_failed = True
            error_type = "InvalidTag"
            error_message = "AES-256-GCM authentication tag verification failed; modified key rejected."
        except Exception as exc:
            auth_failed = True
            error_type = type(exc).__name__
            error_message = str(exc)
        fail_ms = round((time.perf_counter() - t_fail) * 1000, 2)

        # Generate separate visual-only static noise demonstration
        rng = np.random.default_rng()
        noise = rng.integers(0, 256, size=(height, width, 3), dtype=np.uint8)
        noise_path = session_dir / "static_noise_demo.png"
        Image.fromarray(noise, "RGB").save(noise_path, format="PNG", compress_level=3)
        noise_size = noise_path.stat().st_size

        if auth_failed:
            self.add_log(
                "error",
                "MISMATCH",
                f"Authentication failed as expected ({error_type} raised in {fail_ms} ms); image recovery rejected.",
                "Generated separate static_noise_demo.png for visual mismatch illustration.",
            )
            self.add_activity(
                "One-Bit Mismatch Simulation",
                "REJECTED (PASS)",
                f"bit[{byte_index}:{bit_index}] flipped → {error_type}",
            )

        result = {
            "byte_index": byte_index,
            "bit_index": bit_index,
            "global_bit_offset": byte_index * 8 + bit_index,
            "xor_mask_hex": f"0x{xor_mask:02x}",
            "xor_mask_binary": f"{xor_mask:08b}",
            "original_bit_value": orig_bit,
            "flipped_bit_value": flipped_bit,
            "correct_key": {
                "secret_masked": _mask_key_bytes(32, "256-bit"),
                "secret_fingerprint": _fingerprint(receiver_secret),
                "aes_key_masked": _mask_key_bytes(32, "AES-256"),
                "aes_key_fingerprint": _fingerprint(correct_key),
                "auth_status": "PASS",
                "recovery_status": "Image successfully recovered.",
                "latency_ms": ok_ms,
            },
            "modified_key": {
                "secret_masked": _mask_key_bytes(32, "256-bit (1 bit flipped)"),
                "secret_fingerprint": _fingerprint(wrong_secret_bytes),
                "aes_key_masked": _mask_key_bytes(32, "AES-256 (wrong)"),
                "aes_key_fingerprint": _fingerprint(wrong_key),
                "auth_status": "FAIL" if auth_failed else "UNEXPECTED_PASS",
                "error_type": error_type,
                "error_message": error_message,
                "recovery_status": "Image recovery rejected.",
                "latency_ms": fail_ms,
            },
            "noise_image_url": f"/api/sessions/{sid}/image/noise?t={int(time.time()*1000)}",
            "noise_size_bytes": noise_size,
            "noise_size_human": _format_bytes(noise_size),
            "academic_note": (
                "AES-256-GCM is an authenticated encryption mode (AEAD) that rejects an incorrect key with an "
                "InvalidTag exception and does not emit corrupted plaintext. The static noise image is generated "
                "separately solely to illustrate the assignment's visual static-noise concept."
            ),
        }
        session["meta"]["mismatch"] = result
        self._persist_session(sid)
        return result

    def compare_images(self, session_id: str | None) -> dict[str, Any]:
        session = self._get_session(session_id)
        sid = session["meta"]["session_id"]
        session_dir: Path = session["dir"]

        orig_path = session_dir / "original_image.png"
        dec_path = session_dir / "decrypted_image.png"
        noise_path = session_dir / "static_noise_demo.png"

        if not orig_path.exists():
            raise FileNotFoundError("Original image missing from session.")

        with Image.open(orig_path) as im:
            orig_rgb = im.convert("RGB")
            orig_arr = np.asarray(orig_rgb)
            orig_sha = _sha256_hex(orig_rgb.tobytes())
            orig_size = orig_path.stat().st_size
            w, h = orig_rgb.size

        cards: dict[str, Any] = {
            "original": {
                "available": True,
                "title": "Original Image",
                "width": w,
                "height": h,
                "dimensions": f"{w} × {h}",
                "file_size_bytes": orig_size,
                "file_size_human": _format_bytes(orig_size),
                "sha256": orig_sha,
                "image_url": f"/api/sessions/{sid}/image/original?t={int(time.time()*1000)}",
            },
            "decrypted": {"available": False, "title": "Successfully Decrypted Image"},
            "noise": {"available": False, "title": "Static Noise Demonstration"},
        }

        identical = False
        dimensions_match = False
        sha_match = False
        pixel_diff_count = None

        if dec_path.exists():
            with Image.open(dec_path) as im:
                dec_rgb = im.convert("RGB")
                dec_arr = np.asarray(dec_rgb)
                dec_sha = _sha256_hex(dec_rgb.tobytes())
                dec_size = dec_path.stat().st_size
                dw, dh = dec_rgb.size

            dimensions_match = (w, h) == (dw, dh)
            sha_match = orig_sha == dec_sha
            identical = bool(dimensions_match and np.array_equal(orig_arr, dec_arr))
            if dimensions_match:
                diff_pixels = np.any(orig_arr != dec_arr, axis=-1)
                pixel_diff_count = int(np.count_nonzero(diff_pixels))

            cards["decrypted"] = {
                "available": True,
                "title": "Successfully Decrypted Image",
                "width": dw,
                "height": dh,
                "dimensions": f"{dw} × {dh}",
                "file_size_bytes": dec_size,
                "file_size_human": _format_bytes(dec_size),
                "sha256": dec_sha,
                "sha256_matches_original": sha_match,
                "image_url": f"/api/sessions/{sid}/image/decrypted?t={int(time.time()*1000)}",
            }

        if noise_path.exists():
            with Image.open(noise_path) as im:
                noise_rgb = im.convert("RGB")
                noise_sha = _sha256_hex(noise_rgb.tobytes())
                noise_size = noise_path.stat().st_size
                nw, nh = noise_rgb.size
            cards["noise"] = {
                "available": True,
                "title": "Static Noise Demonstration",
                "width": nw,
                "height": nh,
                "dimensions": f"{nw} × {nh}",
                "file_size_bytes": noise_size,
                "file_size_human": _format_bytes(noise_size),
                "sha256": noise_sha,
                "sha256_matches_original": noise_sha == orig_sha,
                "image_url": f"/api/sessions/{sid}/image/noise?t={int(time.time()*1000)}",
            }

        if dec_path.exists():
            self.add_log(
                "success" if identical else "error",
                "COMPARE",
                (
                    "Visual comparison verified: Original and Decrypted images are pixel-identical (SHA-256 match)."
                    if identical
                    else "Visual comparison detected differences between Original and Decrypted images."
                ),
            )

        return {
            "session_id": sid,
            "cards": cards,
            "verification": {
                "dimensions_match": dimensions_match,
                "sha256_match": sha_match,
                "pixel_identical": identical,
                "pixel_diff_count": pixel_diff_count,
                "total_pixels": w * h,
                "status": "IDENTICAL" if identical else ("PENDING" if not dec_path.exists() else "MISMATCH"),
            },
        }

    def get_image_path(self, session_id: str, kind: str) -> Path:
        session = self._get_session(session_id)
        mapping = {
            "original": "original_image.png",
            "decrypted": "decrypted_image.png",
            "noise": "static_noise_demo.png",
        }
        if kind not in mapping:
            raise ValueError("Invalid image kind.")
        path = session["dir"] / mapping[kind]
        if not path.exists():
            raise FileNotFoundError(f"{kind} image not yet generated.")
        return path


service = CryptoLabService()
