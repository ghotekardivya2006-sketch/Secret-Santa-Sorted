import { useCallback, useEffect, useMemo, useState } from 'react'
import { createApiClient } from '../api/apiClient.js'
import { AuthContext } from './AuthContext.js'
import {
  AuthenticationConfigurationError,
  cognitoAuth,
} from './cognitoAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [configurationError, setConfigurationError] = useState('')

  useEffect(() => {
    let active = true
    cognitoAuth.restoreSession()
      .then((restored) => {
        if (active) setUser(restored?.user || null)
      })
      .catch((error) => {
        if (active) setUser(null)
        if (active && error instanceof AuthenticationConfigurationError) {
          setConfigurationError(error.message)
        }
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

  const updateProfile = useCallback(async (values) => {
    const updatedUser = await cognitoAuth.updateProfile(values)
    setUser(updatedUser)
    return updatedUser
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    configurationError,
    isAuthenticated: Boolean(user),
    login,
    updateProfile,
    logout,
    register: cognitoAuth.register,
    confirmEmail: cognitoAuth.confirmEmail,
    resendConfirmationCode: cognitoAuth.resendConfirmationCode,
    apiRequest,
  }), [user, loading, configurationError, login, updateProfile, logout, apiRequest])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
