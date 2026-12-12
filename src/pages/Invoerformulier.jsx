import { useRef, useState } from 'react'
import '../styling/Invoerformulier.css'

const VELDEN = ['naam', 'email', 'bericht']

const VELD_LABELS = {
  naam: 'Naam',
  email: 'Email',
  bericht: 'Bericht',
}

const NAAM_REGEX = /^[^\d]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LEGE_WAARDEN = { naam: '', email: '', bericht: '' }

function berekenFout(veld, waarde) {
  const tekst = waarde.trim()

  if (tekst === '') {
    return 'Dit veld is verplicht.'
  }
  if (veld === 'naam' && !NAAM_REGEX.test(tekst)) {
    return 'Naam mag geen cijfers bevatten. Je heet niet R2-D2, toch?'
  }
  if (veld === 'email' && !EMAIL_REGEX.test(tekst)) {
    return 'Vul een geldig e-mailadres in met een @-teken.'
  }
  return ''
}

export default function Invoerformulier() {
  const [waarden, setWaarden] = useState(LEGE_WAARDEN)
  const [fouten, setFouten] = useState(LEGE_WAARDEN)
  const [status, setStatus] = useState({ tekst: '', soort: '' })

  const naamRef = useRef(null)
  const emailRef = useRef(null)
  const berichtRef = useRef(null)
  const refs = { naam: naamRef, email: emailRef, bericht: berichtRef }

  function handleChange(event) {
    const { name, value } = event.target
    setWaarden((huidig) => ({ ...huidig, [name]: value }))

    // Alleen opnieuw controleren als er al een foutmelding getoond wordt
    if (fouten[name] !== '') {
      setFouten((huidig) => ({ ...huidig, [name]: berekenFout(name, value) }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nieuweFouten = Object.fromEntries(
      VELDEN.map((veld) => [veld, berekenFout(veld, waarden[veld])]),
    )
    setFouten(nieuweFouten)

    const ongeldig = VELDEN.filter((veld) => nieuweFouten[veld] !== '')

    if (ongeldig.length > 0) {
      const namen = ongeldig.map((veld) => VELD_LABELS[veld]).join(', ')
      const aantal =
        ongeldig.length === 1
          ? 'ontbreekt 1 veld'
          : `ontbreken ${ongeldig.length} velden`
      setStatus({ tekst: `Er ${aantal}: ${namen}.`, soort: 'fout' })
      refs[ongeldig[0]].current.focus()
      return
    }

    setStatus({ tekst: 'Formulier succesvol verzonden!', soort: 'succes' })
    setWaarden(LEGE_WAARDEN)
  }

  return (
    <>
      <div className="form">
        <h1>Invoerformulier</h1>
        <form id="contact-form" noValidate onSubmit={handleSubmit}>
          <label htmlFor="naam">
            <p>Naam:</p>
          </label>
          <input
            type="text"
            id="naam"
            name="naam"
            required
            ref={naamRef}
            value={waarden.naam}
            onChange={handleChange}
            aria-describedby="naam-fout"
            aria-invalid={fouten.naam !== ''}
          />
          <br />
          <p id="naam-fout" className="fout" hidden={fouten.naam === ''}>
            {fouten.naam}
          </p>
          <br />
          <br />

          <label htmlFor="email">
            <p>Email:</p>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            ref={emailRef}
            value={waarden.email}
            onChange={handleChange}
            aria-describedby="email-fout"
            aria-invalid={fouten.email !== ''}
          />
          <br />
          <p id="email-fout" className="fout" hidden={fouten.email === ''}>
            {fouten.email}
          </p>
          <br />
          <br />

          <label htmlFor="bericht">
            <p>Bericht:</p>
          </label>
          <textarea
            id="bericht"
            name="bericht"
            required
            ref={berichtRef}
            value={waarden.bericht}
            onChange={handleChange}
            aria-describedby="bericht-fout"
            aria-invalid={fouten.bericht !== ''}
          ></textarea>
          <br />
          <p id="bericht-fout" className="fout" hidden={fouten.bericht === ''}>
            {fouten.bericht}
          </p>
          <br />
          <br />

          <button type="submit">Verzenden</button>
        </form>
      </div>
      <p
        id="form-status"
        role="status"
        className={status.soort ? `status-${status.soort}` : ''}
      >
        {status.tekst}
      </p>
    </>
  )
}