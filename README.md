
# Experiment 9 — Ring-LWE Image Encryption

## What this project demonstrates
1. Ring-LWE-style educational KEM (key generation, encapsulation, decapsulation)
2. HKDF-SHA256 key derivation
3. AES-256-GCM authenticated image encryption (DEM)
4. Decryption and integrity verification
5. One-bit shared-secret mismatch and a separate static-noise illustration

## Important academic note
This is a simplified educational Ring-LWE construction for demonstrating the workflow.
It is not a standardized, reviewed, or production-safe cryptographic implementation.
AES-GCM rejects a wrong key/tag and does not output corrupted plaintext. The
`static_noise_demo.png` file is a separate visual illustration of the assignment's
"static noise" concept, not the output of a successful AES-GCM decryption.

## Run in Windows / VS Code
1. Install Python 3.10 or newer.
2. Extract this ZIP and open the extracted folder in VS Code.
3. Open Terminal → New Terminal.
4. Create a virtual environment:
   ```powershell
   py -m venv .venv
   .venv\Scripts\Activate.ps1
   ```
   If PowerShell blocks activation, use Command Prompt:
   ```bat
   .venv\Scripts\activate.bat
   ```
5. Install libraries:
   ```powershell
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   ```
6. Put an image (for example `sample.jpg`) in the project folder.
7. Run:
   ```powershell
   python ring_lwe_image_encryption.py sample.jpg
   ```
8. Compare these files in `outputs/`:
   - `original_image.png`
   - `decrypted_image.png`
   - `static_noise_demo.png`
   - `encrypted_image.json`

## Run in Google Colab
1. Upload `ring_lwe_image_encryption.py` and your image to Colab.
2. Run `!pip install numpy pillow cryptography`.
3. Run `!python ring_lwe_image_encryption.py your_image.jpg`.
4. Open the `outputs` folder in the Colab Files pane and download the results.

## Expected console output
- `KEM shared secrets match: True`
- `Decryption successful; AES-GCM integrity check: PASS`
- `One-bit key mismatch: AES-GCM integrity check: FAIL (InvalidTag expected)`

The exact runtime depends on image size and computer.
