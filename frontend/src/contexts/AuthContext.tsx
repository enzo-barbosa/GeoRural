import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from '@/services/api'
import type {
  AuthUser,
  DeleteAccountRequest,
  UpdateProfileRequest,
} from '@/types/api'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (payload: UpdateProfileRequest) => Promise<void>
  deleteAccount: (payload: DeleteAccountRequest) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    authApi
      .me()
      .then((current) => {
        if (active) setUser(current)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => setUser(null)
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () =>
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const current = await authApi.login({ email, password })
    setUser(current)
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const current = await authApi.register({ name, email, password })
      setUser(current)
    },
    []
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const updateProfile = useCallback(
    async (payload: UpdateProfileRequest) => {
      const current = await authApi.updateProfile(payload)
      setUser(current)
    },
    []
  )

  const deleteAccount = useCallback(
    async (payload: DeleteAccountRequest) => {
      await authApi.deleteAccount(payload)
      setUser(null)
    },
    []
  )

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      deleteAccount,
    }),
    [user, loading, login, register, logout, updateProfile, deleteAccount]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return context
}
