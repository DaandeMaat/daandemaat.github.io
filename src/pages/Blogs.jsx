import { useEffect, useState } from 'react'
import { haalBlogsOp } from '../utils/blogApi.js'
import { formatteerDatum } from '../utils/Datum.js'

export default function Blogs() {
  const [blogs, setBlogs] = useState([])
  const [laden, setLaden] = useState(true)
  const [fout, setFout] = useState(null)

  useEffect(() => {
    let genegeerd = false

    haalBlogsOp()
      .then((data) => {
        if (genegeerd) return
        setBlogs([...data].sort((a, b) => b.datum.localeCompare(a.datum)))
      })
      .catch((error) => {
        if (!genegeerd) setFout(error.message)
      })
      .finally(() => {
        if (!genegeerd) setLaden(false)
      })

    return () => {
      genegeerd = true
    }
  }, [])

  if (laden) return <p>Blogposts laden...</p>
  if (fout) return <p>Kon blogposts niet laden: {fout}</p>

  return (
    <>
      <h1>Blog</h1>

      <div id="blogLijst">
        {blogs.length === 0 && <p>Er zijn nog geen blogposts.</p>}
        {blogs.map((post) => (
          <div
            key={post.id}
            className="blogpost"
            aria-labelledby={`blog-titel-${post.id}`}
          >
            <h2 id={`blog-titel-${post.id}`}>{post.titel}</h2>
            <time dateTime={post.datum}>{formatteerDatum(post.datum)}</time>
            <p className="blog-inhoud">{post.inhoud}</p>
          </div>
        ))}
      </div>
    </>
  )
}