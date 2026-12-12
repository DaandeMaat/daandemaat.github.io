import { request } from './Client.js'

export const haalProjectenOp = () => request('/utils/project')
export const haalProjectOp = (id) => request(`/utils/project/${id}`)