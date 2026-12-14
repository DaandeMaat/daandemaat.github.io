import { Routes, Route } from 'react-router-dom'
import Protected from './components/ProtectedRoute.jsx'
import Home from './pages/index.jsx'
import WhoAmI from './pages/WhoAmI.jsx'
import Projecten from './pages/Projecten.jsx'
import Blogs from './pages/Blogs.jsx'
import Invoerformulier from './pages/Invoerformulier.jsx'
import API from './pages/API.jsx'

export default function App() {
  return (
    <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/index" element={<Home />} />
        <Route path="/WhoAmI" element={<WhoAmI />} />
        <Route path="/Projecten" element={<Projecten />} />
        <Route path="/Blogs" element={<Blogs />} />
        <Route path="/Invoerformulier" element={<Invoerformulier />} />

        <Route path="/API" element={<Protected toegestaneRollen={["Admin"]}><API />
        </Protected>
        } />
    </Routes>
  )
}