# KidsLearn v0.2.0 发布说明

## 发布信息

- **版本号**: v0.2.0
- **发布日期**: 2026-12-06
- **GitHub Release**: https://github.com/hyx805123/kidslearn/releases/tag/v0.2.0
- **分支**: master

## 重点更新

### 拼音音源与拼读重做

- **全部换成真人录音**：声母、韵母、两拼音节、整体认读音节统一使用按声调编号的普通话人声，替换原先带长尾静音的合成音频。
- **声调更准确**：音节文件直接使用对应声调的录音，例如 `shé` 使用 `she2`，不再用无声调文件代替。
- **拼读节奏可听**：预生成「声母 — 韵母 — 完整音节」音频，中间固定留 0.42s / 0.58s 停顿；例如 `sh — e — shé`。
- **语速自然**：去掉 TTS 尾部静音和忽快忽慢的合成节奏，统一做响度归一化。
- **本地播放**：拼音音频全部随应用打包，可离线使用；本地小文件改用 Web Audio 解码，衔接更稳定。
- **补充音源**：`o`、`eng` 取自拼音图表录音；`ong` 保留项目原有的独立录音，避免用 `weng` 代替产生错误介音。

### TV 端适配（Android TV）

- 新增 `tv` 构建变体，applicationId 为 `com.kidslearn.app.tv`。
- 声明 `LEANBACK_LAUNCHER`、横屏方向、TV banner，并移除触摸屏硬性要求。
- 新增遥控器空间导航：方向键在可聚焦元素之间移动，确认键触发点击，返回键优先回退页面。
- TV 大屏样式：更大字号、红色焦点框 + 金色外圈，按钮/卡片/选项聚焦时上浮。
- 浏览器访问时可用 `?tv=1` 强制启用 TV 导航。

### iOS 支持

- 新增 Capacitor iOS 工程（Swift Package Manager）。
- 新增 GitHub Actions 工作流 `Build iOS IPA`，可产出未签名 IPA。
- Bundle ID `com.kidslearn.app`，版本 `0.2.0 (2)`，最低 iOS 15。
- 未签名 IPA 需使用 Sideloadly / AltStore 等工具以 Apple ID 重签后安装。

### 界面与体验

- 全面采用纸本练习册视觉：米色纸张、墨色正文、硬边投影、宋体标题与手写体点缀。
- 自定义线性 SVG 图标和铅笔吉祥物，替换 emoji/渐变卡片风格。
- 声母、韵母、整体认读统一到共享学习页；新增整体认读模块。
- 新增错题本、404 页面、每日时长限制遮罩。

### 逻辑修复

- 计时挑战答完不出下一题、重新开始计时不重置。
- 加减法连击分数错位、切换年龄组不刷新。
- 每日挑战刷新后成绩丢失；重复练习重复加经验。
- 徽章条件改为实际可达成；连续天数改用本地日期计算。
- 设置改为防抖保存；练习记录按学科/模块聚合。

## 构建产物

| 平台 | 文件 | 说明 |
|------|------|------|
| Android 手机/平板 | `KidsLearn-v0.2.0-mobile.apk` | 已签名 Release，applicationId `com.kidslearn.app` |
| Android TV | `KidsLearn-v0.2.0-tv.apk` | 已签名 Release，applicationId `com.kidslearn.app.tv` |
| iOS | `KidsLearn-unsigned.ipa` | 未签名，需自行重签 |

构建方法见 [APK_BUILD_GUIDE.md](./APK_BUILD_GUIDE.md) 与 [IOS_BUILD_GUIDE.md](./IOS_BUILD_GUIDE.md)。

## 已知限制

- **iOS 未签名 IPA**：无法直接安装，必须借助 sideload 工具；免费 Apple ID 签名 7 天后过期。
- **汉字笔顺**：`hanzi-writer` 的汉字数据默认从 CDN 获取，首次使用需要网络；拼音与其它学习内容离线可用。
- **部分拓展发音**：非拼音模块的部分词语仍可能调用在线 TTS。
- **TV 遥控器**：不同品牌电视的按键映射可能略有差异，返回键行为以 Android 标准为准。

## 升级说明

- 手机版与 TV 版使用不同 applicationId，可以同时安装。
- 覆盖安装必须使用同一签名密钥；卸载会清除本地学习数据。
- 从 v0.1.x 升级时，本地 IndexedDB 数据会保留。
