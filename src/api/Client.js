export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export async function request(pad, { method = 'GET', body } = {}) {
  const response = await fetch(pad, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'include',
  })

  if (!response.ok) {
    throw new ApiError(response.status, `Fout ${response.status}`)
  }
  if (response.status === 204) return null

  const type = response.headers.get('content-type') ?? ''
  if (type.includes('application/json')) return response.json()

  const tekst = await response.text()
  if (tekst.trim() === '') return null

  throw new ApiError(
    response.status,
    'Geen JSON ontvangen. Draait de API en klopt de Vite-proxy?',
  )
}