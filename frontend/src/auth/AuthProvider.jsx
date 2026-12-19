import { useCallback, useEffect, useMemo, useState } from 'react'
import { createApiClient } from '../api/apiClient.js'
import { AuthContext } from './AuthContext.js'
import { cognitoAuth } from './cognitoAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    cognitoAuth.restoreSession()
      .then((restored) => {
        if (active) setUser(restored?.user || null)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const logout = useCallback(async () => {
    await cognitoAuth.logout()
    setUser(null)
  }, [])

  const apiRequest = useMemo(
    () => createApiClient({
      getAccessToken: cognitoAuth.getAccessToken,
      onUnauthorized: logout,
    }),
    [logout],
  )

  const login = useCallback(async (values) => {
    const result = await cognitoAuth.login(values)
    setUser(result.user)
    return result.user
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
    register: cognitoAuth.register,
    confirmEmail: cognitoAuth.confirmEmail,
    resendConfirmationCode: cognitoAuth.resendConfirmationCode,
    apiRequest,
  }), [user, loading, login, logout, apiRequest])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
