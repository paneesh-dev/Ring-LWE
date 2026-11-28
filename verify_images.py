
from PIL import Image
import hashlib

original = Image.open(
    "outputs/original_image.png"
).convert("RGB")

decrypted = Image.open(
    "outputs/decrypted_image.png"
).convert("RGB")

print("Original image size:", original.size)
print("Decrypted image size:", decrypted.size)

print("\nChecking image dimensions...")

if original.size == decrypted.size:
    print("Image dimensions match!")

if list(original.getdata()) == list(decrypted.getdata()):
    print("SUCCESS: Original and decrypted images are identical!")
else:
    print("ERROR: Images are different!")

def get_hash(image):
    return hashlib.sha256(
        image.tobytes()
    ).hexdigest()

print("\nOriginal SHA256:", get_hash(original))
print("Decrypted SHA256:", get_hash(decrypted))
