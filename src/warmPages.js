import { sections } from './sections.js'
import { WARMING } from './site.js'

// Safari, the first time it fades to a page in a visit, can drop a few
// frames partway: the screen goes blank (white) for an instant. Only the
// first time: once a page has been drawn, the fade to it is smooth. So, a
// little after the site opens, Safari draws each page once, out of sight, in
// a hidden frame, one page at a time (with no landing, which still plays on
// the real first visit). Only in Safari (every browser on an iPhone or
// iPad), and not when the device is saving data.

const PATHS = [...sections.map(({ path }) => path), '/contact']
const START_AFTER = 2500
const HOLD = 1500

const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
const webkit = /iP(hone|ad|od)/.test(ua) || (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/.test(ua))

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Waits for the tab to be in view (nothing is drawn while it's hidden).
const visible = () =>
  document.visibilityState === 'visible'
    ? Promise.resolve()
    : new Promise((resolve) =>
        document.addEventListener('visibilitychange', function shown() {
          if (document.visibilityState !== 'visible') return
          document.removeEventListener('visibilitychange', shown)
          resolve()
        }),
      )

async function warm(path) {
  await visible()
  const frame = document.createElement('iframe')
  // The page inside knows it's a hidden copy by this name.
  frame.name = 'onetwous-warm'
  frame.src = `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`
  frame.title = ''
  frame.tabIndex = -1
  frame.inert = true
  frame.setAttribute('aria-hidden', 'true')
  // Full size and on screen (Safari only draws what could be seen), under
  // everything and all but transparent.
  frame.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;border:0;opacity:0.01;pointer-events:none;z-index:-1;view-transition-name:none'
  const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }))
  document.body.append(frame)
  await Promise.race([loaded, wait(8000)])
  await wait(HOLD)
  frame.remove()
}

// Not over the landing (its film plays then); from the first page after it.
const offLanding = () =>
  new Promise((resolve) => {
    const check = () => (location.pathname.replace(/\/+$/, '') === '' ? setTimeout(check, 1000) : resolve())
    check()
  })

async function warmAll() {
  await offLanding()
  await wait(START_AFTER)
  for (const path of PATHS) {
    // The page on screen is drawn already.
    if (location.pathname.replace(/\/+$/, '') === path) continue
    await warm(path)
    await wait(300)
  }
}

if (typeof window !== 'undefined' && webkit && !WARMING && window.top === window && !navigator.connection?.saveData) {
  const begin = () => (window.requestIdleCallback ?? setTimeout)(warmAll)
  if (document.readyState === 'complete') begin()
  else window.addEventListener('load', begin, { once: true })
}
