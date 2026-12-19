# Khởi chạy nhanh Backend API (port 5000) và Website (port 5173) cho An Tâm Senior Care
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Dang khoi dong Backend API (http://localhost:5000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location -LiteralPath '$root\backend'; npm run dev"

Start-Sleep -Seconds 2

Write-Host "Dang khoi dong Website React (http://localhost:5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location -LiteralPath '$root\web'; npm run dev"

Write-Host "Hoan tat! De chay ung dung Android (Expo), mo terminal khac va chay:" -ForegroundColor Green
Write-Host "  cd `"$root\mobile`"; npx expo start" -ForegroundColor Yellow
