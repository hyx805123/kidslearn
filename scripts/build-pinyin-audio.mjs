import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import ffmpegPath from 'ffmpeg-static'

const ROOT = path.resolve(import.meta.dirname, '..')
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'pinyin-audio')
const SOURCE_REPO = path.join(CACHE, 'davin')
const SOURCE_DIR = path.join(SOURCE_REPO, 'mp3')
const HOTOO_DIR = path.join(CACHE, 'hotoo')
const OUT_DIR = path.join(ROOT, 'public', 'audio', 'pinyin')

/* -------------------------------------------------------------------------- */
/*  来源                                                                       */
/* -------------------------------------------------------------------------- */

// davinfifield/mp3-chinese-pinyin-sound（Unlicense）：按声调编号的人声录音
// bō / pō / ... 使用声母的呼读音，而不是拉丁字母名
const INITIAL_SOURCES = {
  b: 'bo1',
  p: 'po1',
  m: 'mo1',
  f: 'fo2',
  d: 'de1',
  t: 'te4',
  n: 'ne4',
  l: 'le4',
  g: 'ge1',
  k: 'ke1',
  h: 'he1',
  j: 'ji1',
  q: 'qi1',
  x: 'xi1',
  zh: 'zhi1',
  ch: 'chi1',
  sh: 'shi1',
  r: 'ri4',
  z: 'zi1',
  c: 'ci1',
  s: 'si1',
  y: 'yi1',
  w: 'wu1',
}

// 韵母使用零声母独立音节录音；ui/iu/un/ün/üe 取 wei/you/wen/yun/yue
const FINAL_SOURCES = {
  a: 'a1',
  o: '@hotoo:o',
  e: 'e1',
  i: 'yi1',
  u: 'wu1',
  ü: 'yu1',
  ai: 'ai1',
  ei: 'ei1',
  ui: 'wei1',
  ao: 'ao1',
  ou: 'ou1',
  iu: 'you1',
  ie: 'ye1',
  üe: 'yue1',
  er: 'er2',
  an: 'an1',
  en: 'en1',
  in: 'yin1',
  un: 'wen1',
  ün: 'yun1',
  ang: 'ang1',
  eng: '@hotoo:eng',
  ing: 'ying1',
  // ong 没有零声母音节，保留项目原有的独立“ong”录音，避免用 weng 代替
  ong: '@local:ong',
}

// 与 src/constants/pinyin-data.ts 中的 SPELLING_COMBOS 对应
const SYLLABLE_SOURCES = {
  ba1: 'ba1',
  bo1: 'bo1',
  ma1: 'ma1',
  mi2: 'mi2',
  da4: 'da4',
  la1: 'la1',
  ge1: 'ge1',
  he1: 'he1',
  ji1: 'ji1',
  qi1: 'qi1',
  xi1: 'xi1',
  zhu1: 'zhu1',
  cha2: 'cha2',
  shu1: 'shu1',
  fa1: 'fa1',
  hu3: 'hu3',
  tu4: 'tu4',
  niu2: 'niu2',
  long2: 'long2',
  she2: 'she2',
  zhi1: 'zhi1',
  chi1: 'chi1',
  shi1: 'shi1',
  ri4: 'ri4',
  zi4: 'zi4',
  ci2: 'ci2',
  si1: 'si1',
  yi1: 'yi1',
  wu1: 'wu1',
  yu2: 'yu2',
  ye2: 'ye2',
  yue4: 'yue4',
  yuan2: 'yuan2',
  yin1: 'yin1',
  yun2: 'yun2',
  ying1: 'ying1',
}

// 预生成拼读音频：声母 — 韵母 — 完整音节
const BLENDS = [
  ['b', 'a', 'ba1'],
  ['b', 'o', 'bo1'],
  ['m', 'a', 'ma1'],
  ['m', 'i', 'mi2'],
  ['d', 'a', 'da4'],
  ['l', 'a', 'la1'],
  ['g', 'e', 'ge1'],
  ['h', 'e', 'he1'],
  ['j', 'i', 'ji1'],
  ['q', 'i', 'qi1'],
  ['x', 'i', 'xi1'],
  ['zh', 'u', 'zhu1'],
  ['ch', 'a', 'cha2'],
  ['sh', 'u', 'shu1'],
  ['f', 'a', 'fa1'],
  ['h', 'u', 'hu3'],
  ['t', 'u', 'tu4'],
  ['n', 'iu', 'niu2'],
  ['l', 'ong', 'long2'],
  ['sh', 'e', 'she2'],
]

const HOTOO_FILES = ['o', 'eng']

// hotoo 图表音频把四个声调连在一起，只取第一声（约 0.7–1.5s）
const SOURCE_TRIMS = {
  '@hotoo:o': { start: 0.70, end: 1.58 },
  '@hotoo:eng': { start: 0.66, end: 1.43 },
}

/* -------------------------------------------------------------------------- */
/*  工具                                                                       */
/* -------------------------------------------------------------------------- */

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return
  const response = await fetch(url)
  if (!response.ok) throw new Error(`下载失败 ${response.status}: ${url}`)
  fs.writeFileSync(dest, Buffer.from(await response.arrayBuffer()))
}

function ensureSources() {
  ensureDir(CACHE)
  ensureDir(HOTOO_DIR)

  if (!fs.existsSync(SOURCE_DIR)) {
    console.log('下载人声拼音音源（Unlicense）…')
    execFileSync('git', [
      'clone', '--depth', '1',
      'https://github.com/davinfifield/mp3-chinese-pinyin-sound.git',
      SOURCE_REPO,
    ], { stdio: 'inherit' })
  }

  for (const name of HOTOO_FILES) {
    const dest = path.join(HOTOO_DIR, `${name}.mp3`)
    if (!fs.existsSync(dest)) {
      console.log(`下载补充音源 ${name}.mp3 …`)
      execFileSync('curl', [
        '-L', '--fail', '--silent', '--show-error',
        `https://raw.githubusercontent.com/hotoo/pinyin/master/apps/website/docs/public/audio/${name}.mp3`,
        '-o', dest,
      ], { stdio: 'inherit' })
    }
  }
}

function safeName(name) {
  return name.replace(/ü/g, 'v')
}

function sourcePath(key) {
  if (key.startsWith('@hotoo:')) {
    return path.join(HOTOO_DIR, `${key.slice('@hotoo:'.length)}.mp3`)
  }
  if (key.startsWith('@local:')) {
    return path.join(ROOT, 'scripts', 'audio-sources', `${key.slice('@local:'.length)}.mp3`)
  }
  return path.join(SOURCE_DIR, `${key}.mp3`)
}

function assertSource(key) {
  const file = sourcePath(key)
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
    throw new Error(`缺少音源 ${key} → ${file}`)
  }
  return file
}

function ffmpeg(args) {
  execFileSync(ffmpegPath, ['-hide_banner', '-loglevel', 'error', ...args], {
    stdio: 'inherit',
  })
}

// 去首尾静音、统一响度，保留自然语速
const SPEECH_FILTER = [
  'silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB',
  'areverse',
  'silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB',
  'areverse',
  'afade=t=in:st=0:d=0.01',
  'areverse',
  'afade=t=in:st=0:d=0.02',
  'areverse',
  'loudnorm=I=-16:TP=-2:LRA=11',
].join(',')

function transcode(source, dest) {
  ensureDir(path.dirname(dest))
  const trim = SOURCE_TRIMS[source]
  const trimFilter = trim
    ? `atrim=start=${trim.start}:end=${trim.end},asetpts=PTS-STARTPTS,`
    : ''
  ffmpeg([
    '-y', '-i', assertSource(source),
    '-af', `${trimFilter}${SPEECH_FILTER}`,
    '-ac', '1', '-ar', '44100',
    '-c:a', 'libmp3lame', '-b:a', '96k',
    dest,
  ])
}

function blend(initial, final, whole, dest) {
  const parts = [
    path.join(OUT_DIR, `${safeName(initial)}.mp3`),
    path.join(OUT_DIR, `${safeName(final)}.mp3`),
    path.join(OUT_DIR, `${safeName(whole)}.mp3`),
  ]
  // 声母和韵母之间留半拍，韵母和完整音节之间稍长一点
  const gaps = [0.42, 0.58]
  const inputs = []
  parts.forEach((part, index) => {
    inputs.push('-i', part)
    if (index < gaps.length) {
      inputs.push('-f', 'lavfi', '-t', String(gaps[index]), '-i', 'anullsrc=r=44100:cl=mono')
    }
  })
  const labels = parts.map((_, index) => `[${index * 2}:a]`)
  const silenceLabels = gaps.map((_, index) => `[${index * 2 + 1}:a]`)
  const chain = parts.map((_, index) => {
    let value = labels[index]
    if (silenceLabels[index]) value += silenceLabels[index]
    return value
  }).join('')
  ffmpeg([
    '-y', ...inputs,
    '-filter_complex', `${chain}concat=n=${parts.length * 2 - 1}:v=0:a=1[out]`,
    '-map', '[out]',
    '-ac', '1', '-ar', '44100',
    '-c:a', 'libmp3lame', '-b:a', '96k',
    dest,
  ])
}

function duration(file) {
  const result = spawnSync(ffmpegPath, ['-hide_banner', '-i', file], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
  const match = output.match(/Duration: (\d+):(\d+):(\d+\.\d+)/)
  if (!match) return 0
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
}

/* -------------------------------------------------------------------------- */
/*  主流程                                                                     */
/* -------------------------------------------------------------------------- */

async function main() {
  ensureSources()
  ensureDir(OUT_DIR)

  // 清掉旧文件，避免残留的 TTS 音频继续被引用
  for (const file of fs.readdirSync(OUT_DIR)) {
    if (file.endsWith('.mp3') || file.endsWith('.wav')) {
      fs.unlinkSync(path.join(OUT_DIR, file))
    }
  }

  for (const [letter, source] of Object.entries(INITIAL_SOURCES)) {
    transcode(source, path.join(OUT_DIR, `${safeName(letter)}.mp3`))
  }

  for (const [final, source] of Object.entries(FINAL_SOURCES)) {
    transcode(source, path.join(OUT_DIR, `${safeName(final)}.mp3`))
  }

  for (const [key, source] of Object.entries(SYLLABLE_SOURCES)) {
    transcode(source, path.join(OUT_DIR, `${safeName(key)}.mp3`))
  }

  for (const [initial, final, whole] of BLENDS) {
    blend(initial, final, whole, path.join(OUT_DIR, `blend-${initial}-${final}-${whole}.mp3`))
  }

  const files = fs.readdirSync(OUT_DIR).filter((file) => file.endsWith('.mp3')).sort()
  let totalBytes = 0
  const rows = []
  for (const file of files) {
    const filePath = path.join(OUT_DIR, file)
    const size = fs.statSync(filePath).size
    totalBytes += size
    const seconds = duration(filePath)
    rows.push({ file, seconds: seconds.toFixed(2), size })
  }

  console.log(`\n生成 ${files.length} 个音频，共 ${(totalBytes / 1024 / 1024).toFixed(2)} MB`)
  for (const row of rows) {
    console.log(`  ${row.file.padEnd(28)} ${row.seconds.padStart(5)}s  ${(row.size / 1024).toFixed(0).padStart(4)}KB`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
