# Huong dan & lenh build file .APK Android bang Expo EAS Build (mien phi tren cloud)
Write-Host "=== An Tam Senior Care - Build Android APK ===" -ForegroundColor Cyan
Write-Host "1. Dang nhap tai khoan Expo (tao tai https://expo.dev neu chua co)" -ForegroundColor Yellow
npx --yes eas-cli login

Write-Host "2. Bat dau build file APK (profile: preview)..." -ForegroundColor Cyan
npx --yes eas-cli build --platform android --profile preview

Write-Host ""
Write-Host "Hoan tat! Copy duong link .apk tu Expo EAS tra ve va:" -ForegroundColor Green
Write-Host "  - Dan vao bien moi truong VITE_APK_URL tren Vercel (hoac web/.env)" -ForegroundColor Green
Write-Host "  - Hoac tai file .apk ve dat vao: web\public\downloads\an-tam-senior-care.apk" -ForegroundColor Green
