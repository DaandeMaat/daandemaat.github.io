import { NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav>
      <ul>
        <li><NavLink to="index">Home</NavLink></li>
        <li><NavLink to="whoami"><span lang="en">WhoAmI</span></NavLink></li>
        <li><NavLink to="projecten">Projecten</NavLink></li>
        <li><NavLink to="blog">Blog</NavLink></li>
        <li><NavLink to="invoerformulier">Invoerformulier</NavLink></li>
        <li><NavLink to="api-aanroepen">API aanroepen</NavLink></li>
      </ul>
    </nav>
  )
}