# Deploy CV Analytics Dashboard to Firebase Hosting
# This script builds the React app and deploys it to Firebase

$ErrorActionPreference = "Stop"

Write-Host "🚀 Deploying CV Analytics Dashboard to Firebase Hosting..." -ForegroundColor Cyan
Write-Host ""

# Verify we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Not in dashboard directory" -ForegroundColor Red
    Write-Host "Run: cd cv-analytics-dashboard-private" -ForegroundColor Yellow
    exit 1
}

# Check if Firebase config exists
if (-not (Test-Path "src/services/firebase.ts")) {
    Write-Host "❌ Firebase config not found" -ForegroundColor Red
    Write-Host "Check: src/services/firebase.ts" -ForegroundColor Yellow
    exit 1
}

# Install dependencies
Write-Host "1️⃣ Installing dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ npm install failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Type check
Write-Host "2️⃣ Type checking..." -ForegroundColor Yellow
npm run type-check
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Type check failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Type check passed" -ForegroundColor Green
Write-Host ""

# Build production bundle
Write-Host "3️⃣ Building production bundle..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}

$distSize = (Get-ChildItem -Path "dist" -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host "✅ Build successful: $([math]::Round($distSize, 2)) MB" -ForegroundColor Green
Write-Host ""

# Check Firebase CLI
Write-Host "4️⃣ Checking Firebase CLI..." -ForegroundColor Yellow
$firebaseVersion = firebase --version 2>$null
if (-not $firebaseVersion) {
    Write-Host "❌ Firebase CLI not found" -ForegroundColor Red
    Write-Host "Install: npm install -g firebase-tools" -ForegroundColor Yellow
    Write-Host "Then run: firebase login" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Firebase CLI: $firebaseVersion" -ForegroundColor Green
Write-Host ""

# Deploy to Firebase Hosting
Write-Host "5️⃣ Deploying to Firebase Hosting..." -ForegroundColor Yellow
cd ..
firebase deploy --only hosting
cd cv-analytics-dashboard-private

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Deployment successful" -ForegroundColor Green
Write-Host ""

# Get hosting URL
$projectId = (Get-Content ../.firebaserc | ConvertFrom-Json).projects.default
$hostingUrl = "https://$projectId.web.app"

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "✨ DEPLOYMENT COMPLETE!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 Dashboard URL:" -ForegroundColor Yellow
Write-Host "   $hostingUrl" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Open: $hostingUrl" -ForegroundColor Gray
Write-Host "   2. Verify real-time data is loading" -ForegroundColor Gray
Write-Host "   3. Test analytics pipeline end-to-end" -ForegroundColor Gray
Write-Host ""
Write-Host "🔄 To redeploy:" -ForegroundColor Yellow
Write-Host "   .\deploy.ps1" -ForegroundColor Gray
Write-Host ""
