import { NavLink } from 'react-router-dom'
import { useAuth } from '../utils/useAuth.js'

export default function Navbar() {
  const { gebruiker, heeftRol, uitloggen } = useAuth()

  return (
    <nav>
      <ul>
        <li><NavLink to="index">Home</NavLink></li>
        <li><NavLink to="whoami"><span lang="en">WhoAmI</span></NavLink></li>
        <li><NavLink to="projecten">Projecten</NavLink></li>
        <li><NavLink to="blogs">Blog</NavLink></li>
        <li><NavLink to="invoerformulier">Invoerformulier</NavLink></li>
        {heeftRol('Admin') && (
          <li><NavLink to="/api">API aanroepen</NavLink></li>
        )}
        {gebruiker && (
          <li>
            <span>{gebruiker.naam}</span>{' '}
            <button type="button" onClick={uitloggen}>Uitloggen</button>
          </li>
        )}
      </ul>
    </nav>
  )
}