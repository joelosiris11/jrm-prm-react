import { createContext, useContext, useState, useEffect } from 'react'
import { login as loginService, logout as logoutService, getCurrentUserData } from '../services/authService'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const savedUser = localStorage.getItem('jrm_user')
      if (savedUser) {
        try {
          const userData = JSON.parse(savedUser)
          // Validar que el usuario exista y esté activo en la BD
          const result = await getCurrentUserData(userData.id)

          if (result.success) {
            // Actualizar datos del usuario con los de la BD (por si cambió rol o estado)
            const freshUser = { ...result.data, role: userData.role } // Mantener el rol si no viene en data o validarlo
            setUser(freshUser)
            localStorage.setItem('jrm_user', JSON.stringify(freshUser))
          } else {
            // Si no existe o error, cerrar sesión
            console.warn('Sesión inválida:', result.error)
            localStorage.removeItem('jrm_user')
            setUser(null)
          }
        } catch (error) {
          console.error('Error al validar sesión:', error)
          localStorage.removeItem('jrm_user')
          setUser(null)
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (email, password) => {
    const result = await loginService(email, password)

    if (result.success) {
      localStorage.setItem('jrm_user', JSON.stringify(result.user))
      setUser(result.user)
    }

    return result
  }

  const logout = async () => {
    await logoutService()
    localStorage.removeItem('jrm_user')
    setUser(null)
  }

  const value = {
    user,
    login,
    logout,
    loading
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}
