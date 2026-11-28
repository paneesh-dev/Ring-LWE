"""
Educational Ring-LWE KEM + HKDF-SHA256 + AES-256-GCM image encryption demo.
IMPORTANT: This is a classroom simulation, NOT production cryptography.
"""
import argparse
import base64
import hashlib
import json
import os
import shutil
from pathlib import Path

import numpy as np
from PIL import Image
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

N = 256
Q = 12289
ETA = 2
OUT = Path("outputs")


def cbd_poly(n=N, eta=ETA):
    """Centered-binomial small-noise polynomial."""
    vals = []
    for _ in range(n):
        a = sum((os.urandom(1)[0] >> i) & 1 for i in range(eta))
        b = sum((os.urandom(1)[0] >> i) & 1 for i in range(eta, 2 * eta))
        vals.append(a - b)
    return np.array(vals, dtype=np.int64)


def uniform_poly():
    raw = np.frombuffer(os.urandom(2 * N), dtype=np.uint16).astype(np.int64)
    return raw % Q


def ring_mul(a, b):
    """Negacyclic multiplication in Z_Q[x]/(x^N + 1)."""
    conv = np.convolve(a.astype(object), b.astype(object))
    out = np.zeros(N, dtype=object)
    for i, value in enumerate(conv):
        if i < N:
            out[i] += value
        else:
            out[i - N] -= value
    return np.array([int(x) % Q for x in out], dtype=np.int64)


def keygen():
    a = uniform_poly()
    s = cbd_poly()
    e = cbd_poly()
    b = (ring_mul(a, s) + e) % Q
    return {"a": a, "b": b}, s


def bits_from_bytes(data):
    return np.unpackbits(np.frombuffer(data, dtype=np.uint8)).astype(np.int64)


def bytes_from_bits(bits):
    return np.packbits(np.array(bits, dtype=np.uint8)).tobytes()


def encapsulate(public_key):
    message = os.urandom(32)  # 256-bit KEM seed
    bits = bits_from_bytes(message)
    r, e1, e2 = cbd_poly(), cbd_poly(), cbd_poly()
    u = (ring_mul(public_key["a"], r) + e1) % Q
    encoded = (bits * (Q // 2)).astype(np.int64)
    v = (ring_mul(public_key["b"], r) + e2 + encoded) % Q
    shared_secret = hashlib.sha256(b"RingLWE-KEM-v1" + message).digest()
    return {"u": u, "v": v}, shared_secret


def decapsulate(ciphertext, secret_key):
    u = np.array(ciphertext["u"], dtype=np.int64)
    v = np.array(ciphertext["v"], dtype=np.int64)
    w = (v - ring_mul(u, secret_key)) % Q
    # Decode to whichever of 0 or Q/2 is closer on the modular circle.
    bits = []
    for x in w:
        d0 = min(int(x), Q - int(x))
        d1 = min(abs(int(x) - Q // 2), Q - abs(int(x) - Q // 2))
        bits.append(1 if d1 < d0 else 0)
    message = bytes_from_bits(bits)
    return hashlib.sha256(b"RingLWE-KEM-v1" + message).digest()


def derive_aes_key(shared_secret, salt):
    return HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        info=b"RingLWE-Image-Encryption-Demo-v1",
    ).derive(shared_secret)


def b64(data):
    return base64.b64encode(data).decode("ascii")


def encrypt_image(image_path):
    OUT.mkdir(exist_ok=True)
    image_path = Path(image_path)
    if not image_path.exists():
        raise FileNotFoundError(f"Image not found: {image_path}")

    # Open and normalize the input image; preserve the original file as a copy.
    with Image.open(image_path) as im:
        rgb = im.convert("RGB")
        width, height = rgb.size
        image_bytes = rgb.tobytes()
        rgb.save(OUT / "original_image.png", format="PNG")

    public_key, secret_key = keygen()
    kem_ciphertext, alice_secret = encapsulate(public_key)
    bob_secret = decapsulate(kem_ciphertext, secret_key)
    print("KEM shared secrets match:", alice_secret == bob_secret)
    if alice_secret != bob_secret:
        raise RuntimeError("Ring-LWE decapsulation failed; try running again.")

    salt = os.urandom(16)
    nonce = os.urandom(12)
    aes_key = derive_aes_key(bob_secret, salt)
    aad = f"RGB:{width}x{height}".encode()
    encrypted = AESGCM(aes_key).encrypt(nonce, image_bytes, aad)

    package = {
        "description": "Educational Ring-LWE KEM + HKDF + AES-256-GCM package",
        "n": N, "q": Q, "eta": ETA,
        "width": width, "height": height, "mode": "RGB",
        "kem_u": kem_ciphertext["u"].tolist(),
        "kem_v": kem_ciphertext["v"].tolist(),
        "salt": b64(salt), "nonce": b64(nonce),
        "aad": b64(aad), "ciphertext": b64(encrypted),
    }
    (OUT / "encrypted_image.json").write_text(json.dumps(package), encoding="utf-8")
    print("Encrypted package: outputs/encrypted_image.json")

    # Receiver-side decapsulation and authenticated decryption.
    receiver_secret = decapsulate(kem_ciphertext, secret_key)
    receiver_key = derive_aes_key(receiver_secret, salt)
    recovered = AESGCM(receiver_key).decrypt(nonce, encrypted, aad)
    Image.frombytes("RGB", (width, height), recovered).save(OUT / "decrypted_image.png")
    print("Decryption successful; AES-GCM integrity check: PASS")

    # Demonstrate a one-bit shared-secret mismatch. AES-GCM correctly rejects it.
    wrong_secret = bytearray(receiver_secret)
    wrong_secret[0] ^= 0x01
    wrong_key = derive_aes_key(bytes(wrong_secret), salt)
    try:
        AESGCM(wrong_key).decrypt(nonce, encrypted, aad)
        print("Unexpected: tampered key was accepted.")
    except Exception:
        print("One-bit key mismatch: AES-GCM integrity check: FAIL (InvalidTag expected)")
        # A visual-only static-noise illustration. This is NOT authenticated decryption.
        rng = np.random.default_rng()
        noise = rng.integers(0, 256, size=(height, width, 3), dtype=np.uint8)
        Image.fromarray(noise, "RGB").save(OUT / "static_noise_demo.png")
        print("Visual mismatch illustration: outputs/static_noise_demo.png")

    print("\\nDone. Open the files in the outputs folder to compare the images.")


def main():
    parser = argparse.ArgumentParser(description="Ring-LWE image encryption classroom demo")
    parser.add_argument("image", nargs="?", help="Path to an input image (PNG/JPG)")
    args = parser.parse_args()
    if not args.image:
        parser.error("Provide an image path, e.g. python ring_lwe_image_encryption.py sample.jpg")
    encrypt_image(args.image)


if __name__ == "__main__":
    main()
