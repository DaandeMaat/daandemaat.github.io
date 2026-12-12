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
  return response.status === 204 ? null : response.json()
}