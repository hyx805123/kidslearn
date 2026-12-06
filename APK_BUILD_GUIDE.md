# KidsLearn Android 构建指南

本项目包含两个 Android 构建变体：

| 变体 | applicationId | 用途 |
|------|---------------|------|
| `mobile` | `com.kidslearn.app` | 手机 / 平板 |
| `tv` | `com.kidslearn.app.tv` | Android TV / 电视盒子，支持遥控器 |

## 环境要求

- **JDK 21**
- **Android SDK 36**（含 platform-tools 与 build-tools）
- 项目自带 Gradle Wrapper（8.14.3）

## 安装 Android SDK

### Android Studio（推荐）

在 SDK Manager 中安装：

- Android SDK Platform 36
- Android SDK Build-Tools 35.0.0 与 36.0.0
- Android SDK Platform-Tools
- Android SDK Command-line Tools

### 命令行

```powershell
# 解压 command line tools 到 C:\Android\cmdline-tools\latest 后
cd C:\Android
.\cmdline-tools\latest\bin\sdkmanager.bat --licenses
.\cmdline-tools\latest\bin\sdkmanager.bat "platform-tools" "platforms;android-36" "build-tools;35.0.0" "build-tools;36.0.0"
```

确保 `android/local.properties` 指向 SDK：

```properties
sdk.dir=C\:\\Android
```

## 构建 Web 资源

```powershell
npm install
npm run build
npx cap sync android
```

## 构建 APK

```powershell
cd android

# 手机 / 平板 Debug
.\gradlew.bat assembleMobileDebug

# TV Debug
.\gradlew.bat assembleTvDebug

# 手机 / 平板 Release
.\gradlew.bat assembleMobileRelease

# TV Release
.\gradlew.bat assembleTvRelease
```

产物位置：

```
android/app/build/outputs/apk/mobile/debug/app-mobile-debug.apk
android/app/build/outputs/apk/mobile/release/app-mobile-release.apk
android/app/build/outputs/apk/tv/debug/app-tv-debug.apk
android/app/build/outputs/apk/tv/release/app-tv-release.apk
```

## 签名 Release APK

Release 构建会读取 `android/keystore.properties`。首次构建时生成密钥库：

```powershell
keytool -genkeypair -v `
  -keystore android\keystore\kidslearn-release.jks `
  -alias kidslearn `
  -keyalg RSA -keysize 2048 -validity 10000
```

然后在 `android/keystore.properties` 中填写：

```properties
storeFile=keystore/kidslearn-release.jks
storePassword=你的密码
keyAlias=kidslearn
keyPassword=你的密码
```

> `android/keystore/` 与 `keystore.properties` 已加入 `.gitignore`，不会上传到 GitHub。
> **请务必备份这两个文件**，后续版本必须使用同一密钥签名才能覆盖安装。

没有 `keystore.properties` 时仍可构建，但产物未签名，无法直接安装。

## 安装到设备

```powershell
# 手机
adb install -r android/app/build/outputs/apk/mobile/release/app-mobile-release.apk

# TV / 盒子
adb connect 192.168.x.x:5555
adb install -r android/app/build/outputs/apk/tv/release/app-tv-release.apk
```

手机与 TV 是两个不同的 applicationId，可以同时安装。

## TV 端操作

TV 版在清单中声明了 `LEANBACK_LAUNCHER` 和横屏方向，并加入遥控器空间导航：

- **方向键**：在按钮、卡片、选项之间移动焦点
- **确认 / OK**：触发当前焦点元素
- **返回键**：优先回退页面，根页面退出应用
- 大屏下自动启用 `.is-tv` 样式：更大字号、红色焦点框和金色外圈

也可以不安装 TV 包，用手机浏览器或电视浏览器访问 Web 版并加 `?tv=1` 强制启用遥控导航：

```
https://你的地址/?tv=1
```

## 版本号

- `android/app/build.gradle` 中的 `versionCode` / `versionName`
- `package.json` 中的 `version`
- iOS 工程中的 `CURRENT_PROJECT_VERSION` / `MARKETING_VERSION`

当前版本：`0.2.0`（versionCode 2）。

## 常见问题

### 提示缺少 build-tools 35.0.0

这是 AGP 8.13 的默认构建工具版本，安装即可：

```powershell
sdkmanager "build-tools;35.0.0"
```

### Gradle 下载慢

项目已配置阿里云 Maven 镜像和腾讯 Gradle 分发镜像。

### 安装时提示“应用未安装”

- 确认使用的是已签名 Release 或 Debug APK
- 覆盖安装时，新旧 APK 必须使用同一签名
- 卸载旧版本会清除本地学习数据

### TV 上无法用遥控器选择

- 确认安装的是 `tv` 变体（applicationId 以 `.tv` 结尾）
- 确认电视/盒子处于横屏桌面
- 用 TV 浏览器访问时，确保地址带 `?tv=1`
