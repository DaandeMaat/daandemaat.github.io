import { request } from './Client.js'

export const haalBlogsOp = () => request('/api/blog')
export const haalBlogOp = (id) => request(`/api/blog/${id}`)