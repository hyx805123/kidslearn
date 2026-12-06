# KidsLearn iOS 构建与安装

iOS 应用必须在 macOS + Xcode 中编译并签名。当前仓库在 Windows 上完成开发，因此提供了两条路径：

1. **GitHub Actions 自动构建未签名 IPA**（推荐，无需 Mac）
2. **在 Mac 上用 Xcode 构建并签名**

> 未签名 IPA 不能直接双击安装，需要借助 Sideloadly、AltStore 等工具，用自己的 Apple ID 重新签名后安装。

## 方式一：GitHub Actions 构建未签名 IPA

仓库已包含 `.github/workflows/build-ios.yml`。

1. 打开 GitHub 仓库的 **Actions** 页面
2. 选择 **Build iOS IPA** → **Run workflow** → 选择 `master` 分支
3. 构建完成后，在该次运行页面底部下载 `KidsLearn-unsigned-ipa` 产物
4. 解压得到 `KidsLearn-unsigned.ipa`

工作流执行内容：

```bash
npm ci
npm run build
npx cap sync ios
cd ios/App
xcodebuild -project App.xcodeproj -scheme App \
  -configuration Release -sdk iphoneos \
  -destination 'generic/platform=iOS' \
  -derivedDataPath build \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" \
  build
# 打包 Payload/App.app 为 .ipa
```

### 安装未签名 IPA

可选工具：

- **Sideloadly**（Windows / macOS）：连接 iPhone，选择 IPA，输入 Apple ID 后安装
- **AltStore**：在 iPhone 上通过 AltServer 安装并自动续签
- **TrollStore**：仅适用于支持的系统版本，可永久安装未签名应用

免费 Apple ID 签名的应用通常 7 天后过期，需要重新签名；付费开发者账号可延长。

## 方式二：在 macOS 上构建并签名

环境：macOS + Xcode 16+、Node.js 22+。

```bash
npm ci
npm run build
npx cap sync ios
open ios/App/App.xcodeproj
```

在 Xcode 中：

1. 选择 `App` target → **Signing & Capabilities**
2. 选择你的 Apple Developer Team
3. 如 Bundle Identifier 冲突，改成自己的唯一标识
4. 连接 iPhone，选择设备后 **Run**
5. 发布：**Product → Archive → Distribute App**

命令行归档示例：

```bash
cd ios/App
xcodebuild -project App.xcodeproj -scheme App \
  -configuration Release -destination 'generic/platform=iOS' \
  -archivePath build/KidsLearn.xcarchive archive
xcodebuild -exportArchive \
  -archivePath build/KidsLearn.xcarchive \
  -exportPath build/export \
  -exportOptionsPlist ExportOptions.plist
```

`ExportOptions.plist` 需要根据你的证书类型（development / ad-hoc / app-store）填写。

## 项目信息

- **Bundle Identifier**: `com.kidslearn.app`
- **Display Name**: `KidsLearn`
- **Marketing Version**: `0.2.0`
- **Build Number**: `2`
- **最低系统版本**: iOS 15.0
- **依赖管理**: Swift Package Manager（Capacitor 8）

## 无 Mac 时的替代方案

iPhone 用户也可以直接把 Web 版添加到主屏幕：

1. Safari 打开部署好的 Web 地址
2. 点击分享 → **添加到主屏幕**
3. 应用会以全屏方式启动，数据保存在本地

Web 版与原生版共用同一套代码；拼音音频、学习数据都在本地，不依赖服务器。
