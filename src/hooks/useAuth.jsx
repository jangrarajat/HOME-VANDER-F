import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authAPI } from '@/utils/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('milkbook_token') || null)

  // Check if user is logged in on app load
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('milkbook_token')
      const savedUser = localStorage.getItem('milkbook_user')

      if (savedToken && savedUser) {
        setToken(savedToken)
        setUser(JSON.parse(savedUser))
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = useCallback(async (email, password) => {
    const response = await authAPI.login({ email, password })
    const { token, user } = response.data

    localStorage.setItem('milkbook_token', token)
    localStorage.setItem('milkbook_user', JSON.stringify(user))

    setToken(token)
    setUser(user)

    return { success: true, user }
  }, [])

  const register = useCallback(async (data) => {
    const response = await authAPI.register(data)
    const { token, user } = response.data

    localStorage.setItem('milkbook_token', token)
    localStorage.setItem('milkbook_user', JSON.stringify(user))

    setToken(token)
    setUser(user)

    return { success: true, user }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authAPI.logout()
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('milkbook_token')
    localStorage.removeItem('milkbook_user')
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback(async (data) => {
    const response = await authAPI.updateProfile(data)
    const updatedUser = response.data.user

    localStorage.setItem('milkbook_user', JSON.stringify(updatedUser))
    setUser(updatedUser)

    return updatedUser
  }, [])

  const value = {
    user,
    loading,
    token,
    isAuthenticated: !!token && !!user,
    login,
    register,
    logout,
    updateUser
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
