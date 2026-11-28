
from PIL import Image, ImageDraw

files = [
    "outputs/original_image.png",
    "outputs/decrypted_image.png",
    "outputs/static_noise_demo.png"
]

titles = [
    "Original Image",
    "Decrypted Image",
    "One-bit Mismatch - Noise"
]

images = [Image.open(f).convert("RGB") for f in files]

width, height = 400, 300

canvas = Image.new("RGB", (1200, 360), "white")
draw = ImageDraw.Draw(canvas)

for i, img in enumerate(images):
    img.thumbnail((width, height))
    x = i * width
    canvas.paste(img, (x, 50))
    draw.text((x + 10, 15), titles[i], fill="black")

canvas.save("outputs/image_comparison.png")

print("Image comparison created successfully!")
