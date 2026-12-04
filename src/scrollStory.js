import { useEffect, useState } from 'react'

// The pieces shared by the scrolling section pages (The Company, The Moving
// Storybook): a sticky logo that blurs away and settles back into the closing
// section, lines that drift and fade as they pass, and a torn sheet of paper
// to finish on.

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The paper's roughly torn top edge, the same on every visit: x across the
// width (%), y down from the top (px).
const TORN = (() => {
  let seed = 20230
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const points = []
  let x = 0
  let depth = 14
  while (x < 100) {
    depth = Math.min(26, Math.max(5, depth + (random() - 0.5) * 8))
    points.push([x, depth + (random() - 0.5) * 7, random()])
    x += 0.5 + random() * 1.7
  }
  points.push([100, depth, random()])
  return points
})()

// The sheet's outline, or with fibers, the ragged white fringe a tear leaves
// standing just above it.
export const tornOutline = (fibers = false) =>
  `polygon(${TORN.map(([x, y, r]) => `${x.toFixed(2)}% ${(fibers ? y - 1.5 - r * 3.5 : y).toFixed(1)}px`).join(', ')}, 100% 100%, 0% 100%)`

export function useFreeScrollOnPaper(paperRef, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    const paper = paperRef.current
    const update = () => root.classList.toggle('company-free-scroll', paper.getBoundingClientRect().top < -2)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      root.classList.remove('company-free-scroll')
    }
  }, [paperRef, enabled])
}

// True from the first time the element is mostly in view.
export function useShownOnce(ref, enabled = true) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!enabled || shown) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setShown(true), {
      threshold: 0.4,
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, enabled, shown])
  return shown
}

// Each [data-speed] element drifts against the scroll by that fraction of its
// distance from the middle of the screen. Each [data-fade] element is clear
// while it's the one in focus and hidden otherwise, so only one line draws the
// eye at a time. In focus means centred, or for data-fade="top", the page
// scrolled to the top, and for data-fade="last", centred or scrolled past.
export function useParallax(ref, enabled = true) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return
    const items = [...ref.current.querySelectorAll('[data-speed], [data-fade]')]
    let frame = 0
    const update = () => {
      frame = 0
      const middle = window.innerHeight / 2
      for (const el of items) {
        const speed = Number(el.dataset.speed ?? 0)
        const shift = Number(el.dataset.shift ?? 0)
        const rect = el.getBoundingClientRect()
        // Where the element would be without its own shift.
        const offset = rect.top - shift + rect.height / 2 - middle
        if (speed) {
          const next = -offset * speed
          el.dataset.shift = next
          el.style.transform = `translate3d(0, ${next.toFixed(1)}px, 0)`
        }
        if (el.dataset.fade !== undefined) {
          // "last": the end of the page, so once reached (or passed) it stays clear.
          const distance =
            el.dataset.fade === 'top'
              ? window.scrollY
              : el.dataset.fade === 'last'
                ? Math.max(0, offset - Math.max(0, rect.height - window.innerHeight) / 2)
                : Math.abs(offset)
          // Full strength for a short way either side of focus, then gone
          // by about a third of a screen away.
          const t = Math.max(0, distance - 24) / (window.innerHeight * 0.32)
          el.style.opacity = Math.max(0, 1 - t).toFixed(3)
        }
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ref, enabled])
}

// Once the page scrolls, the logo stays behind everything, blurred and
// dimmed. Coming to the closing section, it sharpens again and settles into
// the slot left for it there. It holds still until the last line before the
// closing section (lastStopRef) leaves the middle of the screen. onProgress,
// if given, hears how far along it is (0 to 1) as the page scrolls.
//
// Where the browser has scroll timelines, the whole movement is one
// animation played straight from the scroll position, so the logo moves in
// the same frame as the page (set from script on each scroll, it would trail
// the page by a frame and judder). Elsewhere it's set from script.
export function useLogoGlide({ logoRef, slotRef, lastStopRef, sectionRef, onProgress }, enabled = true) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return
    const logo = logoRef.current
    const slot = slotRef.current
    const section = sectionRef.current
    const lastStop = lastStopRef.current
    const scroller = document.scrollingElement || document.documentElement
    // smoothstep (3t² - 2t³) exactly, as a timing function.
    const SMOOTHSTEP = 'cubic-bezier(0.33333, 0, 0.66667, 1)'

    if (typeof window.ScrollTimeline === 'function') {
      let animation = null
      let span = { from: 0, to: 1 }
      const progress = () => {
        const t = Math.min(1, Math.max(0, (window.scrollY - span.from) / (span.to - span.from)))
        return t * t * (3 - 2 * t)
      }
      const build = () => {
        // A new scroll-linked animation only takes hold from the next frame,
        // so until it does, the logo holds the look the old one gave it (or
        // it would flash up, full size, for a frame each time the page
        // changes height, as when lazy images load).
        const held = animation && getComputedStyle(logo)
        const look = held && { transform: held.transform, filter: held.filter, opacity: held.opacity }
        animation?.cancel()
        logo.style.transform = logo.style.filter = logo.style.opacity = ''
        const height = window.innerHeight
        const y = window.scrollY
        const end = Math.max(1, scroller.scrollHeight - height)
        // The scroll positions that matter: the last line's stop, and the
        // closing section's (centred, or for one taller than the screen, as
        // far as it goes).
        const line = lastStop.getBoundingClientRect()
        const from = y + line.top + line.height / 2 - height / 2
        const box = section.getBoundingClientRect()
        const to = Math.min(end, y + box.top + box.height / 2 - height / 2 - Math.max(0, box.height - height) / 2)
        span = { from, to }
        const awayAt = Math.min(height * 0.6, from)
        // The logo stays put (sticky); where its slot will be on screen once
        // the section has stopped.
        const rect = logo.getBoundingClientRect()
        const target = slot.getBoundingClientRect()
        const dx = target.left + target.width / 2 - (rect.left + rect.width / 2)
        const dy = target.top + (y - to) + target.height / 2 - (rect.top + rect.height / 2)
        const scale = target.width / rect.width
        const at = (px) => Math.min(1, Math.max(0, px / end))
        const moved = (shift) => `translate3d(${dx.toFixed(1)}px, ${(dy - shift).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
        const still = 'translate3d(0px, 0px, 0) scale(1)'
        animation = logo.animate(
          [
            { offset: 0, transform: still, filter: 'blur(0px)', opacity: 1 },
            { offset: at(awayAt), transform: still, filter: 'blur(8px)', opacity: 0.25 },
            { offset: at(from), transform: still, filter: 'blur(8px)', opacity: 0.25, easing: SMOOTHSTEP },
            { offset: at(to), transform: moved(0), filter: 'blur(0px)', opacity: 1 },
            // Past the stop, it goes on up with the page.
            { offset: 1, transform: moved(end - to), filter: 'blur(0px)', opacity: 1 },
          ],
          { timeline: new window.ScrollTimeline({ source: scroller, axis: 'block' }), fill: 'both', easing: 'linear' },
        )
        if (look) {
          Object.assign(logo.style, look)
          const current = animation
          current.ready.then(() => {
            if (animation === current) logo.style.transform = logo.style.filter = logo.style.opacity = ''
          })
        }
        onProgress?.(progress())
      }
      let frame = 0
      const rebuild = () => {
        if (!frame) frame = requestAnimationFrame(() => ((frame = 0), build()))
      }
      const onScroll = () => onProgress?.(progress())
      build()
      const resized = new ResizeObserver(rebuild)
      resized.observe(document.body)
      window.addEventListener('resize', rebuild)
      window.addEventListener('scroll', onScroll, { passive: true })
      return () => {
        cancelAnimationFrame(frame)
        resized.disconnect()
        window.removeEventListener('resize', rebuild)
        window.removeEventListener('scroll', onScroll)
        animation?.cancel()
      }
    }

    let frame = 0
    let moved = { x: 0, y: 0, scale: 1 }
    const update = () => {
      frame = 0
      const height = window.innerHeight
      const away = Math.min(1, window.scrollY / (height * 0.6))

      // How far along the way from the last line's stop to the closing
      // section's stop (centred, or for a section taller than the screen, as
      // far as it goes): 0 until the line leaves the middle, 1 once the
      // section is there.
      const box = section.getBoundingClientRect()
      const toStop = Math.max(0, box.top + box.height / 2 - height / 2 - Math.max(0, box.height - height) / 2)
      const line = lastStop.getBoundingClientRect()
      const fromLine = Math.max(0, height / 2 - (line.top + line.height / 2))
      const near = toStop === 0 ? 1 : fromLine / (fromLine + toStop)
      const arrive = near * near * (3 - 2 * near)

      // Where the logo would be without its own transform, and where it's going.
      const rect = logo.getBoundingClientRect()
      const width = rect.width / moved.scale
      const x = rect.left + rect.width / 2 - moved.x
      const y = rect.top + rect.height / 2 - moved.y
      // Aimed at where the slot will be once the section has stopped (it's
      // still scrolling up until then), so the logo goes there in one path
      // rather than chasing it down and riding back up with it.
      const target = slot.getBoundingClientRect()
      const settledTop = target.top - toStop
      moved = {
        x: (target.left + target.width / 2 - x) * arrive,
        y: (settledTop + target.height / 2 - y) * arrive,
        scale: 1 + (target.width / width - 1) * arrive,
      }
      logo.style.transform = `translate3d(${moved.x.toFixed(1)}px, ${moved.y.toFixed(1)}px, 0) scale(${moved.scale.toFixed(4)})`
      logo.style.filter = `blur(${(away * 8 * (1 - arrive)).toFixed(2)}px)`
      const dimmed = 1 - away * 0.75
      logo.style.opacity = (dimmed + (1 - dimmed) * arrive).toFixed(3)
      onProgress?.(arrive)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [logoRef, slotRef, lastStopRef, sectionRef, onProgress, enabled])
}
