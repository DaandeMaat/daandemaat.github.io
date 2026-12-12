import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Navbar from './components/Navbar.jsx'
import App from './App.jsx'
import './styling/Algemeen.css'
import './styling/Navbar.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Navbar />
      <App />
  </StrictMode>,
)