import { useLayoutEffect, useRef } from 'react'
import homeBackground from '../assets/home_background.mp4'
import homePoster from '../assets/home_poster.jpg'
import { prefersReducedMotion } from '../scrollStory.js'

// Where the video had got to, so going from the landing to the home page
// carries on playing from the same moment instead of starting over.
let playedTo = 0

// The dance highlights, filling the window behind the landing and the home
// page. (With reduced motion it holds on its first frame.)
function BackgroundVideo() {
  const videoRef = useRef(null)
  const motion = !prefersReducedMotion()

  useLayoutEffect(() => {
    const video = videoRef.current
    if (playedTo) video.currentTime = playedTo
    return () => {
      playedTo = video.currentTime
    }
  }, [])

  return (
    <video
      ref={videoRef}
      className="home-video"
      src={homeBackground}
      poster={homePoster}
      autoPlay={motion}
      muted
      loop
      playsInline
      preload={motion ? 'auto' : 'none'}
      aria-hidden="true"
    />
  )
}

export default BackgroundVideo
