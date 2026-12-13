import { request } from './Client.js'

export const haalProjectenOp = () => request('/api/project')
export const haalProjectOp = (id) => request(`/api/project/${id}`)