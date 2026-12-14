import { Outlet } from 'react-router-dom'
import { useAuth } from '../utils/useAuth.js'

export default function ProtectedRoute({ toegestaneRollen }) {
  const { gebruiker, laden, heeftRol } = useAuth()

  if (laden) return <p>Laden...</p>

  if (!gebruiker) {
    return <p>Je moet ingelogd zijn om deze pagina te bekijken (401).</p>
  }
  if (!heeftRol(...toegestaneRollen)) {
    return <p>Je bent ingelogd, maar je rol heeft hier geen toegang toe (403).</p>
  }

  return <Outlet />
}