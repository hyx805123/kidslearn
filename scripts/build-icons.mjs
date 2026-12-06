import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')

const PAPER = '#f6f0e3'
const RED = '#c4513e'
const GREEN = '#3f7565'

const LOGO = `
  <g transform="translate(32 32) scale(1.24) translate(-32 -32)">
    <path d="M18 42 25 24h4l7 18h-4.5l-1.4-4h-6.2l-1.4 4H18Z" fill="${RED}"/>
    <path d="M26.2 34h3.6L28 29l-1.8 5Z" fill="${PAPER}"/>
    <path d="M42 24v14a4 4 0 0 1-4 4h-2" stroke="${GREEN}" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="39" cy="20" r="2.5" fill="${GREEN}"/>
  </g>
`

function iconSvg(size, { transparent = false, padding = 0 } = {}) {
  const scale = (size * (1 - padding * 2)) / 64
  const offset = (size - size * (1 - padding * 2)) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${transparent ? '' : `<rect width="${size}" height="${size}" fill="${PAPER}"/>`}
    <g transform="translate(${offset} ${offset}) scale(${scale})">${LOGO}</g>
  </svg>`
}

function splashSvg(width, height) {
  const logoSize = Math.min(width, height) * 0.3
  const x = (width - logoSize) / 2
  const y = (height - logoSize) / 2
  const scale = logoSize / 64
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="${PAPER}"/>
    <g transform="translate(${x} ${y}) scale(${scale})">${LOGO}</g>
    <rect x="${width / 2 - logoSize * 0.22}" y="${y + logoSize * 1.08}" width="${logoSize * 0.44}" height="${Math.max(2, logoSize * 0.035)}" fill="${RED}" rx="${logoSize * 0.02}"/>
  </svg>`
}

async function writePng(svg, file, { flatten = false } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  let image = sharp(Buffer.from(svg))
  if (flatten) image = image.flatten({ background: PAPER })
  await image.png().toFile(file)
}

const ANDROID_DENSITIES = {
  mdpi: { icon: 48, foreground: 108 },
  hdpi: { icon: 72, foreground: 162 },
  xhdpi: { icon: 96, foreground: 216 },
  xxhdpi: { icon: 144, foreground: 324 },
  xxxhdpi: { icon: 192, foreground: 432 },
}

async function main() {
  for (const [density, sizes] of Object.entries(ANDROID_DENSITIES)) {
    const dir = path.join(ROOT, 'android', 'app', 'src', 'main', 'res', `mipmap-${density}`)
    await writePng(iconSvg(sizes.icon), path.join(dir, 'ic_launcher.png'))
    await writePng(iconSvg(sizes.icon), path.join(dir, 'ic_launcher_round.png'))
    await writePng(
      iconSvg(sizes.foreground, { transparent: true, padding: 0.18 }),
      path.join(dir, 'ic_launcher_foreground.png'),
    )
  }

  const androidSplash = path.join(ROOT, 'android', 'app', 'src', 'main', 'res', 'drawable', 'splash.png')
  await writePng(splashSvg(480, 320), androidSplash)

  const iosIcon = path.join(
    ROOT, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset', 'AppIcon-512@2x.png',
  )
  await writePng(iconSvg(1024), iosIcon, { flatten: true })

  const splashDir = path.join(ROOT, 'ios', 'App', 'App', 'Assets.xcassets', 'Splash.imageset')
  const splash = splashSvg(2732, 2732)
  for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
    await writePng(splash, path.join(splashDir, name))
  }

  console.log('App icons and splash screens generated.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
