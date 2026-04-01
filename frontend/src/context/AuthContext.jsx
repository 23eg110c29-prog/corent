import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('corent_token'))
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('corent_user')
    return saved ? JSON.parse(saved) : null
  })

  function login(tokenValue, userData) {
    setToken(tokenValue)
    setUser(userData)
    localStorage.setItem('corent_token', tokenValue)
    localStorage.setItem('corent_user', JSON.stringify(userData))
  }

  function logout() {
    setToken(null)
    setUser(null)
    localStorage.removeItem('corent_token')
    localStorage.removeItem('corent_user')
  }

  function updateUserData(userData) {
    setUser(userData)
    localStorage.setItem('corent_user', JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, updateUserData }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
