# 拼音音频来源

`public/audio/pinyin/` 中的文件由 `scripts/build-pinyin-audio.mjs` 生成，统一转成 44.1kHz 单声道 MP3，并做了去首尾静音与响度归一化。

## 主要来源

- **[davinfifield/mp3-chinese-pinyin-sound](https://github.com/davinfifield/mp3-chinese-pinyin-sound)**（Unlicense / 公有领域）
  - 按声调编号的普通话人声录音，用于声母呼读音、韵母和两拼音节/整体认读音节。
- **[hotoo/pinyin](https://github.com/hotoo/pinyin)**（MIT）
  - `svg/audio` 中的拼音图表录音，用于补充 `o` 与 `eng` 的独立读音（取四个声调中的第一段）。
- **`ong.mp3`**
  - 项目原有的独立 `ong` 录音。`ong` 没有零声母音节，改用 `weng` 会让拼读示范出现错误的 `/w/` 介音，因此保留独立录音。

## 重新生成

```bash
npm run audio:pinyin
```

脚本会自动克隆主音源到 `node_modules/.cache/pinyin-audio/`（需要网络），再从 hotoo 仓库下载 `o.mp3` 与 `eng.mp3`。

## 拼读文件

`blend-{声母}-{韵母}-{音节}.mp3` 由三段人声拼接而成：

```
声母（呼读音） — 0.42s 停顿 — 韵母 — 0.58s 停顿 — 完整音节
```

例如 `blend-sh-e-she2.mp3` 的听感是「sh — e — shé」。预生成拼读避免了运行时逐段播放造成的节奏不稳和吞音。

## 许可说明

音频仅用于儿童拼音学习演示。主音源为公有领域；补充音源所在仓库为 MIT。若再分发，请保留本文件中的来源说明。
