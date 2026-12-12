export const TYPE_KLEUREN = {
  normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
  grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
  ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
  rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
  steel: '#B8B8D0', fairy: '#EE99AC',
}

const NL_TYPE_VERTALING = {
  normaal: 'normal', vuur: 'fire', water: 'water', elektrisch: 'electric',
  gras: 'grass', ijs: 'ice', vechten: 'fighting', gevecht: 'fighting',
  gif: 'poison', grond: 'ground', vliegend: 'flying', psychisch: 'psychic',
  insect: 'bug', steen: 'rock', gesteente: 'rock', geest: 'ghost',
  draak: 'dragon', duister: 'dark', staal: 'steel', fee: 'fairy',
}

function naarTypeKleur(naam) {
  const schoon = naam.toLowerCase().trim()
  const engelsNaam = TYPE_KLEUREN[schoon] ? schoon : NL_TYPE_VERTALING[schoon]
  return engelsNaam ? TYPE_KLEUREN[engelsNaam] : null
}

// Geeft een style-object voor een kaart, of undefined als er geen bekend type is
export function achtergrondStijl(typeNamen) {
  const kleuren = typeNamen.map(naarTypeKleur).filter(Boolean)

  if (kleuren.length === 0) {
    return undefined
  }
  return {
    background:
      kleuren.length === 1
        ? kleuren[0]
        : `linear-gradient(135deg, ${kleuren.join(', ')})`,
  }
}