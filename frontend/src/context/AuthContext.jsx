import { createContext, useContext, useState } from "react"

const AuthContext = createContext()

const TOKEN_KEY = "token"

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY))

  const login = (email, password) => {
    localStorage.setItem(TOKEN_KEY, password)
    setToken(password)
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, login, logout, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)