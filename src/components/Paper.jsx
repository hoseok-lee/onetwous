import { tornOutline } from '../scrollStory.js'
import ZoomImage from './ZoomImage.jsx'

// A photo (or a clip) taped to the paper. Without a src it isn't shown, so
// a photo or clip still to come leaves no empty box; give it one (an
// imported image, or a video with video) and it appears. fallback, if
// given, shows in its place until then. A photo opens full size when
// clicked.
export function Photo({ src, tilt, label = 'Team photo', caption, wide = false, video = false, fallback = null }) {
  if (!src) return fallback
  return (
    <figure className={['paper-photo', wide && 'wide'].filter(Boolean).join(' ')} style={{ '--tilt': tilt }}>
      <span className="paper-tape" aria-hidden="true" />
      {video ? (
        <video className="paper-photo-media video" src={src} controls playsInline preload="metadata" aria-label={label} />
      ) : (
        <ZoomImage className="paper-photo-media" src={src} alt={label} />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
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
