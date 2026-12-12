import { useEffect, useState } from 'react'
import '../styling/Projecten.css'
import { haalProjectenOp } from '../utils/ProjectenApi.js'
import { formatteerDatum } from '../utils/Datum.js'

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

    haalProjectenOp()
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
    getoond = [...projecten].sort((a, b) => a.datum.localeCompare(b.datum))
  } else if (volgorde === 'nieuwNaarOud') {
    getoond = [...projecten].sort((a, b) => b.datum.localeCompare(a.datum))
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
        {getoond.length === 0 && <p>Er zijn nog geen projecten.</p>}
        {getoond.map((project) => (
          <div key={project.id} className="project">
            <h3>{project.titel}</h3>
            <p>{project.beschrijving}</p>
            <p>Gestart op: {formatteerDatum(project.datum)}</p>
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