// Records the landing page's paper-plane sequence to a video, frame by frame.
//
//   npm run record:landing -- [--width 1440] [--height 900] [--fps 60]
//                             [--seconds 9] [--scale 1] [--gif] [--out recordings/landing.mp4]
//                             [--url http://localhost:5173/onetwous/]
//
// Needs the dev server running (npm run dev), Google Chrome and ffmpeg.
//
// Rather than filming in real time (which drops frames whenever a screenshot
// is slow), every animation on the page is paused and stepped forward exactly
// one frame between screenshots, so the video shows the intended timing.

import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import puppeteer from 'puppeteer-core'

const { values: opt } = parseArgs({
  options: {
    url: { type: 'string', default: 'http://localhost:5173/onetwous/' },
    width: { type: 'string', default: '1440' },
    height: { type: 'string', default: '900' },
    scale: { type: 'string', default: '1' },
    fps: { type: 'string', default: '60' },
    seconds: { type: 'string', default: '9' },
    out: { type: 'string', default: 'recordings/landing.mp4' },
    gif: { type: 'boolean', default: false },
    chrome: {
      type: 'string',
      default: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    },
  },
})

const width = Number(opt.width)
const height = Number(opt.height)
const fps = Number(opt.fps)
const frameMs = 1000 / fps
const leadIn = Math.round(fps * 0.5) // half a second of the first screen before the click
const frames = leadIn + Math.round(fps * Number(opt.seconds))

mkdirSync(dirname(opt.out), { recursive: true })

const browser = await puppeteer.launch({ executablePath: opt.chrome, headless: true })
const page = await browser.newPage()
await page.setViewport({ width, height, deviceScaleFactor: Number(opt.scale) })
page.on('pageerror', (error) => console.error('page error:', error.message))

const url = new URL(opt.url)
url.searchParams.set('debug', '')
await page.goto(url.href, { waitUntil: 'networkidle0' })
await page.evaluate(() => document.fonts.ready)
await page.addStyleTag({ content: '.fold-debugger, .landing-hint { display: none !important; }' })

// Let the first screen settle, then take manual control of every animation.
await new Promise((resolve) => setTimeout(resolve, 2000))
await page.evaluate(() => {
  window.__step = (ms) => {
    for (const animation of document.getAnimations()) {
      animation.pause()
      animation.currentTime = (animation.currentTime ?? 0) + ms
    }
    // Wait two frames so style, layout and rAF callbacks catch up.
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }
})

const ffmpeg = spawn(
  'ffmpeg',
  ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', opt.out],
  { stdio: ['pipe', 'inherit', 'inherit'] },
)

const started = Date.now()
for (let i = 0; i < frames; i++) {
  if (i === leadIn) {
    await page.mouse.click(width / 2, height / 2)
    await page.waitForFunction(() => window.__fold)
    // The fold has run a few real-time milliseconds since the click; rewind.
    await page.evaluate(() => {
      document.getAnimations().forEach((animation) => animation.pause())
      window.__fold.seek(0)
    })
  }
  await page.evaluate((ms) => window.__step(ms), i === 0 ? 0 : frameMs)
  const image = await page.screenshot({ type: 'png', optimizeForSpeed: true })
  if (!ffmpeg.stdin.write(image)) await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve))
  if (i % fps === 0) process.stdout.write(`\rframe ${i}/${frames}`)
}
ffmpeg.stdin.end()
await new Promise((resolve, reject) => ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg exited ${code}`)) : resolve())))
await browser.close()
console.log(`\rwrote ${opt.out} (${frames} frames, ${((Date.now() - started) / 1000).toFixed(0)}s)`)

if (opt.gif) {
  const gif = opt.out.replace(/\.\w+$/, '.gif')
  await new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', opt.out, '-vf',
      'fps=30,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse', gif], { stdio: 'inherit' })
    p.on('close', (code) => (code ? reject(new Error(`ffmpeg exited ${code}`)) : resolve()))
  })
  console.log(`wrote ${gif}`)
}
