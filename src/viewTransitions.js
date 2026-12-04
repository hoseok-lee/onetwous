// Page changes run as view transitions: the browser takes a picture of the
// old page, React puts up the new one, the browser takes its picture, and
// fades from one to the other. The new picture is taken as soon as React is
// done, which on a first visit can be before the new page's typefaces and
// first images have come in, so they'd pop in once the fade was over: a
// flicker. Here, the new picture waits for them (a moment at most; the old
// page stays on screen meanwhile).

const MAX_WAIT = 500

const inView = (element) => {
  const { top, bottom, width } = element.getBoundingClientRect()
  return width > 0 && bottom > 0 && top < window.innerHeight
}

async function settled() {
  // Laying the page out is what asks for its fonts and lazy images.
  void document.documentElement.offsetHeight
  const images = [...document.images].filter((img) => !img.complete && inView(img))
  await Promise.race([
    Promise.all([document.fonts?.ready, ...images.map((img) => img.decode().catch(() => {}))]),
    new Promise((resolve) => setTimeout(resolve, MAX_WAIT)),
  ])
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

if (typeof document !== 'undefined' && document.startViewTransition) {
  const start = document.startViewTransition.bind(document)
  document.startViewTransition = (options) => {
    const update = typeof options === 'function' ? options : options?.update
    const thaw = freezeVideos()
    const waiting = async () => {
      try {
        await update?.()
      } finally {
        thaw()
      }
      await settled()
    }
    // No scroll snapping while the page changes: leaving a page part way
    // down turns it back on (it's off over the paper), and Safari would snap
    // the old page into place for a frame, a blank flash.
    const root = document.documentElement
    root.classList.add('changing-page')
    const transition = start(typeof options === 'object' && options ? { ...options, update: waiting } : waiting)
    transition.finished.finally(() => root.classList.remove('changing-page'))
    return transition
  }
}
