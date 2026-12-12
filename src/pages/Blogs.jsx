import { useEffect, useState } from 'react'

function parseDatum(datumStr) {
  const [dag, maand, jaar] = datumStr.split('-').map(Number)
  return new Date(jaar, maand - 1, dag)
}

export default function Blogs() {
  const [blogs, setBlogs] = useState([])
  const [laden, setLaden] = useState(true)
  const [fout, setFout] = useState(null)

  useEffect(() => {
    let genegeerd = false

    fetch(`${import.meta.env.BASE_URL}./Data/Seed/Blogposts.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Fout ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (genegeerd) return
        setBlogs(
          [...data].sort((a, b) => parseDatum(b.datum) - parseDatum(a.datum)),
        )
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
        {blogs.map((post, index) => {
          const [dag, maand, jaar] = post.datum.split('-')

          return (
            <div
              key={`${post.datum}-${post.titel}`}
              className="blogpost"
              aria-labelledby={`blog-titel-${index}`}
            >
              <h2 id={`blog-titel-${index}`}>{post.titel}</h2>
              <time dateTime={`${jaar}-${maand}-${dag}`}>{post.datum}</time>
              <p className="blog-inhoud">{post.inhoud}</p>
            </div>
          )
        })}
      </div>
    </>
  )
}