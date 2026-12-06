# KidsLearn APK 构建和上传脚本
# 使用前请确保：
# 1. 已安装 JDK 21
# 2. 已安装 Android SDK 35/36 与 build-tools
# 3. 已安装 GitHub CLI (gh) 并登录

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "KidsLearn v0.2.0 构建与上传" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查 JDK
Write-Host "检查 JDK..." -ForegroundColor Yellow
$javaVersion = java -version 2>&1
if ($javaVersion -notmatch "21") {
    Write-Host "需要 JDK 21" -ForegroundColor Red
    exit 1
}
Write-Host "JDK 21 已安装" -ForegroundColor Green

# 检查 Android SDK
if (-not $env:ANDROID_HOME -or -not (Test-Path $env:ANDROID_HOME)) {
    Write-Host "请设置 ANDROID_HOME，例如 C:\Android" -ForegroundColor Red
    exit 1
}
Write-Host "Android SDK: $env:ANDROID_HOME" -ForegroundColor Green

# 检查签名配置
if (-not (Test-Path "android\keystore.properties")) {
    Write-Host "缺少 android\keystore.properties，Release APK 将无法签名" -ForegroundColor Red
    Write-Host "请参考 APK_BUILD_GUIDE.md 生成密钥库" -ForegroundColor Yellow
    exit 1
}

# 检查 GitHub CLI
gh auth status | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "GitHub CLI 未登录，请运行 gh auth login" -ForegroundColor Red
    exit 1
}
Write-Host "GitHub CLI 已登录" -ForegroundColor Green

Write-Host ""
Write-Host "1. 安装依赖..." -ForegroundColor Yellow
npm install

Write-Host "2. 构建 Web 资源..." -ForegroundColor Yellow
npm run build

Write-Host "3. 同步 Android..." -ForegroundColor Yellow
npx cap sync android

Write-Host "4. 构建手机与 TV Release APK..." -ForegroundColor Yellow
Push-Location android
.\gradlew.bat assembleMobileRelease assembleTvRelease
Pop-Location

$mobileApk = "android\app\build\outputs\apk\mobile\release\app-mobile-release.apk"
$tvApk = "android\app\build\outputs\apk\tv\release\app-tv-release.apk"

if (-not (Test-Path $mobileApk) -or -not (Test-Path $tvApk)) {
    Write-Host "APK 构建失败" -ForegroundColor Red
    exit 1
}

Write-Host "手机 APK: $([math]::Round((Get-Item $mobileApk).Length / 1MB, 2)) MB" -ForegroundColor Green
Write-Host "TV APK:   $([math]::Round((Get-Item $tvApk).Length / 1MB, 2)) MB" -ForegroundColor Green

$tagName = "v0.2.0"
$releaseName = "KidsLearn v0.2.0"
$releaseNotes = Get-Content "GITHUB_RELEASE.md" -Raw

Write-Host ""
Write-Host "5. 创建 GitHub Release 并上传 APK..." -ForegroundColor Yellow
$existing = gh release view $tagName 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "Release $tagName 已存在，删除后重建..." -ForegroundColor Yellow
    gh release delete $tagName --yes
}

gh release create $tagName `
    --title $releaseName `
    --notes $releaseNotes `
    "$mobileApk#KidsLearn-v0.2.0-mobile.apk" `
    "$tvApk#KidsLearn-v0.2.0-tv.apk"

Write-Host ""
Write-Host "完成" -ForegroundColor Green
Write-Host "https://github.com/hyx805123/kidslearn/releases/tag/$tagName" -ForegroundColor Cyan
