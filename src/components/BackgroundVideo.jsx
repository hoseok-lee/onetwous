import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import homeBackground from '../assets/home_background.mp4'
import homePoster from '../assets/home_poster.jpg'
import { prefersReducedMotion } from '../scrollStory.js'

// Where the video had got to, so coming back to the home page carries on
// from the same moment instead of starting over. And that moment's picture,
// shown while the video finds its place again (rather than the poster, a
// different scene, for a moment).
let playedTo = 0
let lastFrame = null

function keepFrame(video) {
  if (video.readyState < 2 || !video.videoWidth) return
  const canvas = document.createElement('canvas')
  // Half size is plenty for a moment, and quicker.
  canvas.width = Math.round(video.videoWidth / 2)
  canvas.height = Math.round(video.videoHeight / 2)
  try {
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
  } catch {
    return
  }
  canvas.toBlob(
    (blob) => {
      if (!blob) return
      if (lastFrame) URL.revokeObjectURL(lastFrame)
      lastFrame = URL.createObjectURL(blob)
    },
    'image/jpeg',
    0.8,
  )
}

// The dance highlights, filling the window behind the home page. (With
// reduced motion it holds on its first frame.) hidden keeps it out of sight
// and paused, already loading: behind the landing, so it's ready for the
// home page.
function BackgroundVideo({ hidden = false }) {
  const videoRef = useRef(null)
  const motion = !prefersReducedMotion()
  const [poster] = useState(() => lastFrame ?? homePoster)
  // Hidden, it waits a few seconds before loading, so the landing's own
  // video gets the connection to itself first.
  const [warm, setWarm] = useState(!hidden)
  useEffect(() => {
    if (warm) return
    const timer = setTimeout(() => setWarm(true), 4000)
    return () => clearTimeout(timer)
  }, [warm])

  useLayoutEffect(() => {
    const video = videoRef.current
    if (playedTo) video.currentTime = playedTo
    return () => {
      playedTo = video.currentTime
      keepFrame(video)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (hidden) video.pause()
    else if (motion) video.play().catch(() => {})
  }, [hidden, motion])

  return (
    <video
      ref={videoRef}
      className={hidden ? 'home-video hidden' : 'home-video'}
      src={homeBackground}
      poster={poster}
      autoPlay={motion && !hidden}
      muted
      loop
      playsInline
      preload={motion && warm ? 'auto' : 'none'}
      aria-hidden="true"
    />
  )
}

export default BackgroundVideo
