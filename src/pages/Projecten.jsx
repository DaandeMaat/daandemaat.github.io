import { useEffect, useState } from 'react'
import '../styling/Projecten.css'

function parseDatum(datumStr) {
  const [dag, maand, jaar] = datumStr.split('-').map(Number)
  return new Date(jaar, maand - 1, dag)
}

const STATUS_TEKST = {
  oudNaarNieuw: 'Projecten gesorteerd van oud naar nieuw',
  nieuwNaarOud: 'Projecten gesorteerd van nieuw naar oud',
}

export default function Projecten() {
  const [projecten, setProjecten] = useState([])
  const [laden, setLaden] = useState(true)
  const [fout, setFout] = useState(null)
  const [volgorde, setVolgorde] = useState(null)

  useEffect(() => {
    let genegeerd = false

    fetch(`${import.meta.env.BASE_URL}./Data/Seed/ProjectDatum.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Fout ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (!genegeerd) setProjecten(data)
      })
      .catch((error) => {
        if (!genegeerd) setFout(error.message)
      })
      .finally(() => {
        if (!genegeerd) setLaden(false)
      })

    return () => {
      genegeerd = true
    }
  }, [])

  function wisselVolgorde() {
    setVolgorde((huidig) =>
      huidig === 'oudNaarNieuw' ? 'nieuwNaarOud' : 'oudNaarNieuw',
    )
  }

  let getoond = projecten
  if (volgorde === 'oudNaarNieuw') {
    getoond = [...projecten].sort(
      (a, b) => parseDatum(a.datum) - parseDatum(b.datum),
    )
  } else if (volgorde === 'nieuwNaarOud') {
    getoond = [...projecten].sort(
      (a, b) => parseDatum(b.datum) - parseDatum(a.datum),
    )
  }

  if (laden) return <p>Projecten laden...</p>
  if (fout) return <p>Kon projecten niet laden: {fout}</p>

  return (
    <>
      <h1>Projecten</h1>

      <button type="button" id="changeContentButton" onClick={wisselVolgorde}>
        Sorteren op datum
      </button>
      <p id="sorteerStatus" role="status" className="sr-only">
        {volgorde ? STATUS_TEKST[volgorde] : ''}
      </p>

      <div id="projectenLijst">
        {getoond.map((project) => (
          <div key={`${project.titel}-${project.datum}`} className="project">
            <h3>{project.titel}</h3>
            <p>{project.beschrijving}</p>
            <p>Gestart op: {project.datum}</p>
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              aria-label={`Bekijk ${project.titel} op GitHub`}
            >
              Bekijk op GitHub
            </a>
          </div>
        ))}
      </div>
    </>
  )
}