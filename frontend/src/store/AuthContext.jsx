import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authService from '../api/authService'
import { AuthContext } from './authContextInstance'

const HTTP_UNAUTHORIZED = 401

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    authService
      .getMe()
      .then((currentUser) => active && setUser(currentUser))
      .catch((error) => {
        if (error.status !== HTTP_UNAUTHORIZED) console.error('Sitzung konnte nicht geladen werden', error)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    setUser(await authService.login(credentials))
  }, [])

  const register = useCallback(async (data) => {
    setUser(await authService.register(data))
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Abmelden am Server fehlgeschlagen', error)
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
