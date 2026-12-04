import wordmark from '../assets/home/wordmark.png'
import hand from '../assets/company/hand.png'

// The home page: dance highlights playing behind the menu bar (the video is
// in App.jsx), with the hand, the name and the line.
function Home() {
  return (
    <main className="home">
      <div className="home-content">
        {/* The hand, fingers crossed: the original drawing, in white. */}
        <img className="home-hand" src={hand} alt="" />
        <h1 className="home-wordmark">
          <img src={wordmark} alt="OneTwoUs" />
        </h1>
        <p className="home-line">Imagine how far we can go together, us on three.</p>
      </div>
    </main>
  )
}

export default Home
