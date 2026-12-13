import { request } from '../api/Client.js'

export const haalHuidigeGebruikerOp = () => request('/api/auth/me')

export const logIn = (email, password) =>
  request('/login?useCookies=true', { method: 'POST', body: { email, password } })

export const logUit = () => request('/api/auth/logout', { method: 'POST' })