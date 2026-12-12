import { Fragment, useEffect, useRef, useState } from 'react'
import '../styling/APIUitlezen.css'
import { haalAllesOp } from '../utils/pokemonApi.js'
import { achtergrondStijl } from '../utils/typeKleuren.js'

const STORAGE_KEY = 'mijn-team'

const VELDEN = [
  { id: 'naam', label: 'Naam' },
  { id: 'pokedex', label: 'Pokedex-nummer' },
  { id: 'stats', label: 'Stats' },
  { id: 'types', label: 'Type(s)' },
]

const VELD_LABELS = Object.fromEntries(VELDEN.map((v) => [v.id, v.label]))

const FOUT_TEKSTEN = {
  naam: (label) => `Vul een naam in voor ${label}.`,
  pokedex: (label) => `Vul een pokedex nummer in voor ${label}.`,
  stats: (label) => `Vul een stats waarde in voor ${label}.`,
  types: (label) => `Geef je pokémon een of twee types voor ${label}.`,
}

const LEGE_WAARDEN = { naam: '', pokedex: '', stats: '', types: '' }

function leesTeam() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
}

function berekenPokemonFout(veld, waarde) {
  if (waarde.trim() !== '') {
    return ''
  }
  return FOUT_TEKSTEN[veld](VELD_LABELS[veld])
}

function splitTypes(types) {
  return types
    ? types.split(',').map((t) => t.trim()).filter(Boolean)
    : []
}

export default function API() {
  // Mijn team (opgeslagen in de browser)
  const [team, setTeam] = useState(leesTeam)
  const [waarden, setWaarden] = useState(LEGE_WAARDEN)
  const [fouten, setFouten] = useState(LEGE_WAARDEN)
  const [bewerkId, setBewerkId] = useState(null)
  const [status, setStatus] = useState({ tekst: '', soort: '' })

  // Alle Pokémon (uit de PokéAPI)
  const [pokemons, setPokemons] = useState([])
  const [pokemonsLaden, setPokemonsLaden] = useState(true)
  const [pokemonsFout, setPokemonsFout] = useState(false)

  const refs = {
    naam: useRef(null),
    pokedex: useRef(null),
    stats: useRef(null),
    types: useRef(null),
  }

  // Team opslaan zodra het verandert
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(team))
  }, [team])

  // Alle Pokémon ophalen bij het openen van de pagina
  useEffect(() => {
    let genegeerd = false

    haalAllesOp()
      .then((data) => {
        if (!genegeerd) setPokemons(data)
      })
      .catch((error) => {
        console.error(error)
        if (!genegeerd) setPokemonsFout(true)
      })
      .finally(() => {
        if (!genegeerd) setPokemonsLaden(false)
      })

    return () => {
      genegeerd = true
    }
  }, [])

  function resetFormulier() {
    setWaarden(LEGE_WAARDEN)
    setFouten(LEGE_WAARDEN)
    setBewerkId(null)
  }

  function startBewerken(pokemon) {
    setBewerkId(pokemon.id)
    setWaarden({
      naam: pokemon.naam,
      pokedex: pokemon.pokedex ?? '',
      stats: pokemon.stats ?? '',
      types: pokemon.types ?? '',
    })
    refs.naam.current.focus()
  }

  function handleChange(event) {
    const { name, value } = event.target
    setWaarden((huidig) => ({ ...huidig, [name]: value }))

    if (fouten[name] !== '') {
      setFouten((huidig) => ({
        ...huidig,
        [name]: berekenPokemonFout(name, value),
      }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const nieuweFouten = Object.fromEntries(
      VELDEN.map(({ id }) => [id, berekenPokemonFout(id, waarden[id])]),
    )
    setFouten(nieuweFouten)

    const ongeldig = VELDEN.filter(({ id }) => nieuweFouten[id] !== '')

    if (ongeldig.length > 0) {
      const namen = ongeldig.map(({ label }) => label).join(', ')
      const aantal =
        ongeldig.length === 1
          ? 'ontbreekt 1 veld'
          : `ontbreken ${ongeldig.length} velden`
      setStatus({ tekst: `Er ${aantal}: ${namen}.`, soort: 'fout' })
      refs[ongeldig[0].id].current.focus()
      return
    }

    const payload = Object.fromEntries(
      VELDEN.map(({ id }) => [id, waarden[id].trim()]),
    )

    if (bewerkId) {
      setTeam((huidig) =>
        huidig.map((p) =>
          p.id === bewerkId ? { ...payload, id: bewerkId } : p,
        ),
      )
      setStatus({ tekst: 'Pokémon gewijzigd.', soort: 'succes' })
    } else {
      setTeam((huidig) => [...huidig, { ...payload, id: crypto.randomUUID() }])
      setStatus({ tekst: 'Pokémon toegevoegd.', soort: 'succes' })
    }

    resetFormulier()
  }

  function verwijder(pokemon) {
    if (!confirm(`"${pokemon.naam}" verwijderen uit je team?`)) return

    setTeam((huidig) => huidig.filter((p) => p.id !== pokemon.id))
    if (bewerkId === pokemon.id) resetFormulier()
    setStatus({ tekst: 'Pokémon verwijderd.', soort: 'succes' })
  }

  return (
    <>
      <h1>Mijn team</h1>

      <form id="pokemonForm" noValidate onSubmit={handleSubmit}>
        <h2 id="formTitel">{bewerkId ? 'Pokémon wijzigen' : 'Nieuwe pokemon'}</h2>

        {VELDEN.map(({ id, label }) => (
          <Fragment key={id}>
            <label htmlFor={id}>
              {id === 'types' ? <span lang="en">{label}</span> : label}
            </label>
            <input
              type="text"
              id={id}
              name={id}
              required
              ref={refs[id]}
              value={waarden[id]}
              onChange={handleChange}
              aria-describedby={`${id}-fout`}
              aria-invalid={fouten[id] !== ''}
            />
            <p id={`${id}-fout`} className="fout" hidden={fouten[id] === ''}>
              {fouten[id]}
            </p>
          </Fragment>
        ))}

        <button type="submit" id="opslaanKnop">
          {bewerkId ? 'Opslaan' : 'Toevoegen'}
        </button>
        <button
          type="button"
          id="annuleerKnop"
          hidden={bewerkId === null}
          onClick={resetFormulier}
        >
          Annuleren
        </button>
      </form>

      <p
        id="status"
        role="status"
        className={status.soort ? `status-${status.soort}` : ''}
      >
        {status.tekst}
      </p>

      <div id="teamLijst">
        {team.length === 0
          ? 'Nog geen Pokémon toegevoegd.'
          : team.map((pokemon) => (
              <div
                key={pokemon.id}
                className="pokemon-item"
                style={achtergrondStijl(splitTypes(pokemon.types))}
              >
                <h3>{pokemon.naam}</h3>
                <p>{pokemon.pokedex ? `Pokedex: ${pokemon.pokedex}` : ''}</p>
                <p>{pokemon.stats ? `Stats: ${pokemon.stats}` : ''}</p>
                <p>{pokemon.types ? `Types: ${pokemon.types}` : ''}</p>
                <button type="button" onClick={() => startBewerken(pokemon)}>
                  Bewerken
                </button>
                <button type="button" onClick={() => verwijder(pokemon)}>
                  Verwijderen
                </button>
              </div>
            ))}
      </div>

      <h2>Alle Pokémon</h2>
      <div id="pokemonLijst">
        {pokemonsLaden && <p>Pokémon laden...</p>}
        {pokemonsFout && (
          <p>Kon de Pokémon niet laden. Probeer het later opnieuw.</p>
        )}
        {pokemons.map((pokemon) => {
          const typeNamen = pokemon.types.map((t) => t.type.name)

          return (
            <div
              key={pokemon.id}
              className="pokemon-item"
              style={achtergrondStijl(typeNamen)}
            >
              <h3>{`#${pokemon.id} ${pokemon.name}`}</h3>
              <img
                src={pokemon.sprites?.front_default ?? undefined}
                alt={pokemon.name}
                width={98}
                height={98}
              />
              <p>Types: {typeNamen.join(', ')}</p>
              <p>
                Stats:{' '}
                {pokemon.stats
                  .map((s) => `${s.stat.name} ${s.base_stat}`)
                  .join(', ')}
              </p>
            </div>
          )
        })}
      </div>
    </>
  )
}