import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

// The screen as the page of a book, bound down its left edge: a few blank
// pages turn, one after another, and the last uncovers the page underneath.
//
// Each page is cut into narrow strips, hinged one to the next, so it can
// bend: the free edge leads and the part by the spine follows, the way a
// page lifts when it's turned by its edge. Each strip is shaded by how far
// it faces away from the light, and a turning page casts a soft shadow on
// the one below.

// When each page starts turning, and how long it takes (ms). Riffled: each
// a little quicker on the heels of the last, then the final one slower.
const PAGES = [
  { start: 450, duration: 1250 },
  { start: 1000, duration: 1150 },
  { start: 1480, duration: 1100 },
  { start: 2050, duration: 1500 },
]
const END = Math.max(...PAGES.map(({ start, duration }) => start + duration))
// How much of a turn the free edge is ahead of the spine.
const LEAD = 0.3

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp = (t) => Math.min(1, Math.max(0, t))

// Strips, each hinged to the one before it (nested, so each turns on its
// parent's far edge).
function Strip({ index, count }) {
  return (
    <div className="flip-strip" style={{ '--i': index }}>
      <div className="flip-face flip-front">
        <i className="flip-shade" />
      </div>
      <div className="flip-face flip-back">
        <i className="flip-shade" />
      </div>
      {index + 1 < count && <Strip index={index + 1} count={count} />}
    </div>
  )
}

export default function PageFlipIntro({ onDone }) {
  const rootRef = useRef(null)
  const [leaving, setLeaving] = useState(false)
  const [count] = useState(() => (window.innerWidth < 700 ? 20 : 32))

  // The page underneath stays put until the book is gone.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      root.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const pages = [...rootRef.current.querySelectorAll('.flip-page')].map((page) => ({
      page,
      strips: [...page.querySelectorAll('.flip-strip')],
      fronts: [...page.querySelectorAll('.flip-front > .flip-shade')],
      backs: [...page.querySelectorAll('.flip-back > .flip-shade')],
      shadow: page.querySelector('.flip-cast'),
    }))
    let frame = 0
    let begun = null
    const draw = (now) => {
      begun ??= now
      const elapsed = now - begun
      pages.forEach(({ page, strips, fronts, backs, shadow }, p) => {
        const { start, duration } = PAGES[p]
        const t = clamp((elapsed - start) / duration)
        if (t >= 1) {
          page.style.visibility = 'hidden'
          return
        }
        // Each strip's angle; the free edge (the last strip) sets off first.
        const angles = strips.map((_, i) => {
          const delay = LEAD * (1 - i / (strips.length - 1))
          return 180 * easeInOut(clamp((t - delay) / (1 - LEAD)))
        })
        // Lit from the front: darker as it turns edge-on. Shaded across
        // each strip from one hinge to the next, so it reads as one curve.
        const front = (a) => (1 - Math.max(0, Math.cos((a * Math.PI) / 180))) * 0.42
        const back = (a) => (1 - Math.max(0, -Math.cos((a * Math.PI) / 180))) * 0.42
        const shade = (f, a, b) => `linear-gradient(to right, rgba(43, 33, 24, ${f(a).toFixed(3)}), rgba(43, 33, 24, ${f(b).toFixed(3)}))`
        let reach = 0
        strips.forEach((strip, i) => {
          const angle = angles[i]
          strip.style.transform = `rotateY(${((angles[i - 1] ?? 0) - angle).toFixed(2)}deg)`
          const left = ((angles[i - 1] ?? 0) + angle) / 2
          const right = (angle + (angles[i + 1] ?? angle)) / 2
          fronts[i].style.background = shade(front, left, right)
          // The back face is mirrored: its left is the strip's right.
          backs[i].style.background = shade(back, right, left)
          reach += Math.cos((angle * Math.PI) / 180) / strips.length
        })
        // The shadow it casts on the page below: strongest while it stands
        // up off the page, falling just beyond its edge.
        const lift = Math.sin(Math.PI * Math.min(1, t * 1.15))
        const edge = Math.max(0, reach) * 100
        shadow.style.background = `linear-gradient(to right, rgba(40, 32, 24, ${(0.28 * lift).toFixed(3)}) ${edge.toFixed(1)}%, transparent ${(edge + 6 + 22 * lift).toFixed(1)}%)`
      })
      if (elapsed < END) frame = requestAnimationFrame(draw)
      else onDone()
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [onDone])

  // A click or a key skips ahead: the book simply fades.
  const skip = useCallback(() => setLeaving(true), [])
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape' || event.key === 'ArrowRight') {
        event.preventDefault()
        skip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skip])

  return (
    <div
      ref={rootRef}
      className={leaving ? 'flip-intro leaving' : 'flip-intro'}
      style={{ '--strips': count }}
      onClick={skip}
      onTransitionEnd={(event) => {
        if (leaving && event.target === event.currentTarget) onDone()
      }}
      role="button"
      tabIndex={-1}
      aria-label="The Moving Storybook. Click or press Enter to skip."
    >
      {PAGES.map((_, p) => (
        <div className="flip-page" key={p} style={{ zIndex: PAGES.length - p }}>
          <div className="flip-cast" />
          <Strip index={0} count={count} />
        </div>
      ))}
      {/* Where the pages are bound. */}
      <div className="flip-gutter" aria-hidden="true" />
    </div>
  )
}
