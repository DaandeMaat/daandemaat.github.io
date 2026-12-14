import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter} from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import App from './App.jsx'
import AuthProvider from './utils/AuthProvider.jsx'
import './styling/Algemeen.css'
import './styling/Navbar.css'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <Navbar />
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)