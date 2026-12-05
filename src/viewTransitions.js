// Page changes run as view transitions: the browser takes a picture of the
// old page, React puts up the new one, the browser takes its picture, and
// fades from one to the other. The new picture is taken as soon as React is
// done, which on a first visit can be before the new page's typefaces and
// first images have come in, so they'd pop in once the fade was over: a
// flicker. Here, the new picture waits for them (a moment at most; the old
// page stays on screen meanwhile).

import { pageFonts } from './fonts.js'

const MAX_WAIT = 800

const inView = (element) => {
  const { top, bottom, width } = element.getBoundingClientRect()
  return width > 0 && bottom > 0 && top < window.innerHeight
}

const loaded = (link) =>
  new Promise((resolve) => {
    link.addEventListener('load', resolve, { once: true })
    link.addEventListener('error', resolve, { once: true })
  })

// Every typeface the text on screen is set in, loaded. (A page's first visit
// brings its own typefaces' stylesheet with it, and the faces it lists are
// only fetched once something asks for them, so they're asked for here.)
function fontsInView() {
  const wanted = new Set()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement
    if (!element || !node.data.trim() || !inView(element)) continue
    const { fontStyle, fontWeight, fontFamily } = getComputedStyle(element)
    wanted.add(`${fontStyle} ${fontWeight} 16px ${fontFamily}`)
  }
  return Promise.all([...wanted].map((font) => document.fonts.load(font).catch(() => {})))
}

async function settled() {
  const deadline = new Promise((resolve) => setTimeout(resolve, MAX_WAIT))
  const ready = async () => {
    // The new page's own stylesheets (its typefaces) first.
    const sheets = [...document.querySelectorAll('link[rel="stylesheet"]')].filter((link) => !link.sheet)
    await Promise.all(sheets.map(loaded))
    // Laying the page out is what asks for its fonts and lazy images.
    void document.documentElement.offsetHeight
    const images = [...document.images].filter((img) => !img.complete && inView(img))
    await Promise.all([fontsInView(), document.fonts?.ready, ...images.map((img) => img.decode().catch(() => {}))])
  }
  await Promise.race([ready(), deadline])
}

// Safari's picture of a playing video can be a frame from somewhere else in
// it, so for a moment the home page's background jumps to another scene.
// So the picture is of a still instead: the frame showing at that moment,
// drawn onto a canvas laid in the video's place, until React has put up the
// new page.
function freezeVideos() {
  const frozen = []
  for (const video of document.querySelectorAll('video')) {
    if (video.readyState < 2 || !video.videoWidth || !inView(video)) continue
    const style = getComputedStyle(video)
    if (style.visibility === 'hidden') continue
    const still = document.createElement('canvas')
    still.width = video.videoWidth
    still.height = video.videoHeight
    try {
      still.getContext('2d').drawImage(video, 0, 0)
    } catch {
      continue
    }
    still.className = video.className
    // Exactly the video's box and fit, so nothing around it moves (rules
    // written for the video element itself don't reach the canvas).
    Object.assign(still.style, {
      width: `${video.offsetWidth}px`,
      height: `${video.offsetHeight}px`,
      objectFit: style.objectFit,
      objectPosition: style.objectPosition,
      borderRadius: style.borderRadius,
    })
    still.setAttribute('aria-hidden', 'true')
    still.style.viewTransitionName = style.viewTransitionName
    video.style.viewTransitionName = 'none'
    video.style.visibility = 'hidden'
    video.after(still)
    frozen.push([video, still])
  }
  return () => {
    for (const [video, still] of frozen) {
      still.remove()
      video.style.viewTransitionName = ''
      video.style.visibility = ''
    }
  }
}

const opaque = (color) => color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color)

// The colour showing at a point on the screen: the first background found
// from the element there outwards (none if it's the page's own).
function colorAt(x, y) {
  for (
    let element = document.elementFromPoint(x, y);
    element && element !== document.documentElement && element !== document.body;
    element = element.parentElement
  ) {
    const { backgroundColor, backgroundImage } = getComputedStyle(element)
    if (opaque(backgroundColor)) return backgroundColor
    // A gradient fill (as over the films): the last solid colour in it.
    if (backgroundImage.includes('gradient(')) {
      const solid = (backgroundImage.match(/rgba?\([^)]*\)/g) ?? []).filter(
        (color) => color.startsWith('rgb(') || /,\s*1\)$/.test(color),
      )
      if (solid.length) return solid[solid.length - 1]
    }
  }
  return null
}

// The colour covering most of the screen, from samples across it; none if
// the page's own background shows anywhere (it's left as it is, then).
function mainColor() {
  const counts = new Map()
  for (const x of [0.06, 0.5, 0.94]) {
    for (let i = 0; i < 12; i++) {
      const color = colorAt(window.innerWidth * x, ((i + 0.5) * window.innerHeight) / 12)
      if (!color) return null
      counts.set(color, (counts.get(color) ?? 0) + 1)
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1])[0][0]
}

// A page with a landing of its own (The Company, Productions, Who We Are)
// comes in as just that landing fading in over the page being left, which
// holds still underneath: no cross-fade of the two pages, or of the bar,
// behind it. (The new page is already there under the landing.)
const LANDINGS = '.company-intro, .productions-intro, .contact-intro'

if (typeof document !== 'undefined' && document.startViewTransition) {
  const start = document.startViewTransition.bind(document)
  document.startViewTransition = (options) => {
    const update = typeof options === 'function' ? options : options?.update
    const behind = mainColor()
    const root = document.documentElement
    // Safari can start the fade a few frames before it has the picture of
    // the page being left ready to show (on a first visit to a page,
    // mostly), and shows just that page's own background meanwhile: on
    // Productions, white, a flash, even with the films or the screenplay
    // page on screen. So for its picture, the page's background colour is
    // the one covering most of the screen, and a dropped frame passes
    // (nearly) unseen. (Only a plain colour: Safari paints nothing more
    // in those frames.)
    if (behind) root.style.setProperty('background-color', behind, 'important')
    const thaw = freezeVideos()
    const waiting = async () => {
      // No scroll snapping while the page changes: leaving a page part way
      // down turns it back on (it's off over the paper), and Safari would
      // snap the old page into place for a frame, a blank flash. Only from
      // here, once the old page's picture is taken, so that's left as it was.
      root.classList.add('changing-page')
      root.style.removeProperty('background-color')
      try {
        await update?.()
      } finally {
        thaw()
      }
      if (!root.dataset.transition && document.querySelector(LANDINGS)) root.dataset.transition = 'intro'
      await settled()
    }
    const transition = start(typeof options === 'object' && options ? { ...options, update: waiting } : waiting)
    transition.finished.finally(() => {
      root.style.removeProperty('background-color')
      root.classList.remove('changing-page')
      if (root.dataset.transition === 'intro') delete root.dataset.transition
    })
    return transition
  }
}

// Each page's own typefaces come in a stylesheet of its own, added when the
// page is first shown, so on a first visit the page change would wait for it
// (or the text would come in in a stand-in face). So each one is fetched once
// the site has opened, quietly (as print-only, which nothing waits on, then
// switched on: it only names the typefaces, and their files still load only
// on the pages that use them). React finds them there and adds nothing more.
function fetchPageFonts() {
  for (const href of new Set(Object.values(pageFonts))) {
    if (document.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) continue
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.media = 'print'
    link.dataset.precedence = 'fonts'
    link.addEventListener('load', () => (link.media = 'all'), { once: true })
    document.head.append(link)
  }
}

if (typeof window !== 'undefined' && window.top === window) {
  const later = () => (window.requestIdleCallback ?? setTimeout)(fetchPageFonts)
  if (document.readyState === 'complete') later()
  else window.addEventListener('load', later, { once: true })
}
