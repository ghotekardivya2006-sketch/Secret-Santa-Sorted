import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createBackendApiClient,
  createBackendDataService,
} from '../api/backendData.js'
import { AuthContext } from './AuthContext.js'
import {
  AuthenticationConfigurationError,
} from './authErrors.js'
import { amplifyAuth } from './backendAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [configurationError, setConfigurationError] = useState('')
  const dataService = useMemo(() => createBackendDataService(), [])

  useEffect(() => {
    let active = true
    amplifyAuth.restoreSession()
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
    await amplifyAuth.logout()
    setUser(null)
  }, [])

  const backendApiRequest = useMemo(
    () => createBackendApiClient({ dataService }),
    [dataService],
  )

  const apiRequest = useMemo(
    () => async (path, options) => {
      try {
        return await backendApiRequest(path, options)
      } catch (error) {
        if (error?.status === 401) await logout()
        throw error
      }
    },
    [backendApiRequest, logout],
  )

  const login = useCallback(async (values) => {
    const result = await amplifyAuth.login(values)
    setUser(result.user)
    return result.user
  }, [])

  const updateProfile = useCallback(async (values) => {
    const updatedUser = await amplifyAuth.updateProfile(values)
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
    register: amplifyAuth.register,
    resendVerificationEmail: amplifyAuth.resendVerificationEmail,
    apiRequest,
    loadNotifications: dataService.listNotifications,
    markNotificationRead: dataService.markNotificationRead,
    clearNotifications: dataService.clearNotifications,
    refreshNotifications: dataService.refreshNotifications,
    getProfileInterests: dataService.getProfileInterests,
    saveProfileInterests: dataService.saveProfileInterests,
  }), [
    user,
    loading,
    configurationError,
    login,
    updateProfile,
    logout,
    apiRequest,
    dataService,
  ])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
