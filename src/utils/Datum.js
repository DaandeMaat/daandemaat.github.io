export function formatteerDatum(isoDatum) {
  return new Date(isoDatum).toLocaleDateString('nl-NL', { timeZone: 'UTC' })
}