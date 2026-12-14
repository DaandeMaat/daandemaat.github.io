import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { haalHuidigeGebruikerOp, logIn, logUit } from './AuthApi.js'

export default function AuthProvider({ children }) {
  const [gebruiker, setGebruiker] = useState(null)
  const [laden, setLaden] = useState(true)

  useEffect(() => {
    let genegeerd = false

    haalHuidigeGebruikerOp()
      .then((data) => {
        if (!genegeerd) setGebruiker(data)
      })
      .catch(() => {
        if (!genegeerd) setGebruiker(null)
      })
      .finally(() => {
        if (!genegeerd) setLaden(false)
      })

    return () => {
      genegeerd = true
    }
  }, [])

  async function inloggen(email, wachtwoord) {
    await logIn(email, wachtwoord)
    setGebruiker(await haalHuidigeGebruikerOp())
  }

  async function uitloggen() {
    await logUit()
    setGebruiker(null)
  }

  function heeftRol(...rollen) {
    return gebruiker?.rollen.some((rol) => rollen.includes(rol)) ?? false
  }

  return (
    <AuthContext.Provider
      value={{ gebruiker, laden, inloggen, uitloggen, heeftRol }}
    >
      {children}
    </AuthContext.Provider>
  )
}