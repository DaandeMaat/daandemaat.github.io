import '../styling/index.css'

export default function Home() {
  return (
    <>
      <h1>Home pagina</h1>
      <div>
        <p>
          Welkom op mijn website! Hier vindt u informatie over mij, mijn
          projecten en mijn blogposts.
        </p>
      </div>
      <h2>Contact informatie</h2>
      <div className="flex-item">
        <p>Telefoonnummer: +31 6 47 95 19 22</p>
      </div>
      <div className="flex-item">
        <p>Email: daandemaat@gmail.com</p>
      </div>
      <div>
        <ul>
          <li>
            <a href="https://www.linkedin.com/in/daan-de-maat-a8b915394/">
              LinkedIn pagina
            </a>
          </li>
        </ul>
      </div>
    </>
  )
}