import { request } from './Client.js'

export const haalBlogsOp = () => request('/utils/blog')
export const haalBlogOp = (id) => request(`/utils/blog/${id}`)