# Launches the Ring-LWE Secure Image Encryption & Key Exchange Platform
# Serves both the FastAPI cryptographic backend and the built React dashboard on http://127.0.0.1:8000
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot
Write-Host "Starting Ring-LWE Post-Quantum Image Encryption Lab at http://127.0.0.1:8000 ..." -ForegroundColor Cyan
& "$ProjectRoot\.venv\Scripts\python.exe" -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
