# KidsLearn v0.2.0

## 本次发布

- 拼音音源全部换为真人录音，按声调取音，拼读加入固定停顿，语速自然。
- 新增 Android TV 版，支持遥控器方向键 / OK / 返回。
- 新增 iOS 工程与 GitHub Actions 未签名 IPA 构建。
- 纸本练习册 UI、整体认读、错题本、每日时长限制等更新一并包含。

## 下载

| 平台 | 文件 | 说明 |
|------|------|------|
| Android 手机 / 平板 | `KidsLearn-v0.2.0-mobile.apk` | 已签名，直接安装 |
| Android TV / 盒子 | `KidsLearn-v0.2.0-tv.apk` | 已签名，遥控器操作 |
| iOS | `KidsLearn-unsigned.ipa` | 未签名，需 Sideloadly / AltStore 重签 |

手机版与 TV 版 applicationId 不同，可同时安装。覆盖升级需使用同一签名密钥。

## 拼音更新

- 声母、韵母、两拼音节、整体认读音节全部换成普通话人声。
- 音节按声调取音（如 `shé` → `she2`），不再用无声调音频。
- 拼读预生成「声母 — 韵母 — 完整音节」，中间留 0.42s / 0.58s 停顿。
- 去掉合成音频的长尾静音，统一响度，改用 Web Audio 播放。
- 音源与许可说明见 [scripts/audio-sources/README.md](https://github.com/hyx805123/kidslearn/blob/master/scripts/audio-sources/README.md)。

## TV 使用

- 方向键移动焦点，OK / 确认键触发，返回键回退页面。
- TV 版为横屏，带 Leanback banner。
- 浏览器访问可加 `?tv=1` 强制启用遥控导航。

## iOS 安装

1. 在 GitHub Actions 运行 **Build iOS IPA**，下载 `KidsLearn-unsigned-ipa`。
2. 用 Sideloadly 或 AltStore 选择 IPA，输入 Apple ID 重签后安装。
3. 免费 Apple ID 签名 7 天过期，需要重新签名。

详细步骤见 [IOS_BUILD_GUIDE.md](https://github.com/hyx805123/kidslearn/blob/master/IOS_BUILD_GUIDE.md)。

## 自行构建

```powershell
npm install
npm run build
npx cap sync android

cd android
.\gradlew.bat assembleMobileRelease
.\gradlew.bat assembleTvRelease
```

产物：

```
android/app/build/outputs/apk/mobile/release/app-mobile-release.apk
android/app/build/outputs/apk/tv/release/app-tv-release.apk
```

签名配置见 [APK_BUILD_GUIDE.md](https://github.com/hyx805123/kidslearn/blob/master/APK_BUILD_GUIDE.md)。

## 完整说明

见 [RELEASE_NOTES.md](https://github.com/hyx805123/kidslearn/blob/master/RELEASE_NOTES.md)。

---

**发布日期**: 2026-12-06  
**Tag**: v0.2.0
