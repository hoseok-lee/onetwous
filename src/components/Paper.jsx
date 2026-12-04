import { tornOutline } from '../scrollStory.js'
import ZoomImage from './ZoomImage.jsx'

// A photo (or a clip) taped to the paper. Without a src it isn't shown, so
// a photo or clip still to come leaves no empty box; give it one (an
// imported image, or a video with video) and it appears. fallback, if
// given, shows in its place until then. A photo opens full size when
// clicked.
//   wide     a wider print (clips are always wide)
//   natural  the whole photo, at its own shape, rather than cropped to 4:3
//   small    a smaller print
//   poster   for a clip, the still it shows before it plays
//   focus    for a cropped photo, which part to keep in view (as in
//            object-position, e.g. "50% 60%")
export function Photo({
  src,
  tilt,
  label = 'Team photo',
  caption,
  wide = false,
  natural = false,
  small = false,
  video = false,
  poster,
  focus,
  fallback = null,
}) {
  if (!src) return fallback
  const classes = ['paper-photo', wide && 'wide', natural && 'natural', small && 'small']
  return (
    <figure className={classes.filter(Boolean).join(' ')} style={{ '--tilt': tilt }}>
      <span className="paper-tape" aria-hidden="true" />
      {video ? (
        <video
          className="paper-photo-media video"
          src={src}
          poster={poster}
          controls
          playsInline
          preload={poster ? 'none' : 'metadata'}
          aria-label={label}
        />
      ) : (
        <ZoomImage
          className="paper-photo-media"
          src={src}
          alt={label}
          loading="lazy"
          style={focus ? { objectPosition: focus } : undefined}
        />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

// A YouTube video, taped to the paper like a clip. It plays from YouTube's
// privacy-enhanced address (no cookies until it's played).
export function YouTube({ id, tilt, label }) {
  return (
    <figure className="paper-photo wide" style={{ '--tilt': tilt }}>
      <span className="paper-tape" aria-hidden="true" />
      <iframe
        className="paper-photo-media video"
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
        title={label}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </figure>
  )
}

// A handwritten letter laid on the page: a lighter sheet, folded once,
// its edges softly uneven (each letter's its own, from seed), tilted a
// touch. Only the sheet behind is roughened; the writing stays crisp.
export function Letter({ tilt = '0deg', seed = 1, labelledBy, children }) {
  const edge = `letter-edge-${seed}`
  return (
    <article className="paper-letter" style={{ '--tilt': tilt }} aria-labelledby={labelledBy}>
      <svg className="paper-letter-defs" aria-hidden="true" focusable="false">
        <filter id={edge} x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="paper-letter-sheet" style={{ filter: `url(#${edge})` }} aria-hidden="true" />
      {children}
    </article>
  )
}

// What's still to come, said once, plainly, in the page's own hand.
export function ComingSoon({ children = 'Coming soon' }) {
  return <p className="coming-soon">{children}</p>
}

// A sheet of paper to finish a page on, its top edge showing at the foot of
// the screen above it. Snapping stops once it has been turned to, so it reads
// straight through to the bottom; scrolling back above its top brings it back.
//   torn    roughly torn across, with a white fringe of fibres
//   spiral  torn out of a spiral notebook along its row of holes (the edge
//           is a mask, set in the stylesheet)
export function PaperSheet({ paperRef, labelledBy, children, footer, edge = 'torn' }) {
  if (edge === 'spiral') {
    return (
      <section className="company-paper spiral" ref={paperRef} aria-labelledby={labelledBy}>
        <div className="paper-sheet">
          <div className="paper-page">{children}</div>
          {footer}
        </div>
      </section>
    )
  }
  return (
    <section className="company-paper" ref={paperRef} aria-labelledby={labelledBy}>
      <div className="paper-shadow" aria-hidden="true">
        <span style={{ clipPath: tornOutline() }} />
      </div>
      <div className="paper-fibers" aria-hidden="true" style={{ clipPath: tornOutline(true) }} />
      <div className="paper-sheet" style={{ clipPath: tornOutline() }}>
        <div className="paper-page">{children}</div>
        {footer}
      </div>
    </section>
  )
}
