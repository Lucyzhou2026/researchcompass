import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export type AuthUser = {
  id: string
  email?: string
}

type AuthContextValue = {
  status: AuthStatus
  user: AuthUser | null
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function readJsonSafe(res: Response) {
  try {
    return await res.json()
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)

  const fetchSession = useCallback(async () => {
    const res = await fetch('/api/auth/session', { credentials: 'include' })
    if (!res.ok) return null
    const data = await readJsonSafe(res)
    const u = data?.user
    if (!u?.id) return null
    return { id: String(u.id), email: u.email ? String(u.email) : undefined } satisfies AuthUser
  }, [])

  const refreshSession = useCallback(async () => {
    const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
    if (!res.ok) throw new Error('refresh_failed')
    const u = await fetchSession()
    if (!u) throw new Error('refresh_failed')
    setUser(u)
    setStatus('authenticated')
  }, [fetchSession])

  const load = useCallback(async () => {
    setStatus('loading')
    const u1 = await fetchSession()
    if (u1) {
      setUser(u1)
      setStatus('authenticated')
      return
    }
    try {
      await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
    } catch {
    }
    const u2 = await fetchSession()
    if (u2) {
      setUser(u2)
      setStatus('authenticated')
      return
    }
    setUser(null)
    setStatus('unauthenticated')
  }, [fetchSession])

  useEffect(() => {
    load()
  }, [load])

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })
    const data = await readJsonSafe(res)
    if (!res.ok) {
      const code = data?.code ? String(data.code) : 'unknown'
      throw new Error(code)
    }
    const u = data?.user
    if (!u?.id) {
      await load()
      return
    }
    setUser({ id: String(u.id), email: u.email ? String(u.email) : undefined })
    setStatus('authenticated')
  }, [load])

  const register = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })
    const data = await readJsonSafe(res)
    if (!res.ok) {
      const code = data?.code ? String(data.code) : 'unknown'
      throw new Error(code)
    }
    const u = data?.user
    if (u?.id) {
      setUser({ id: String(u.id), email: u.email ? String(u.email) : undefined })
      setStatus('authenticated')
      return
    }
    await load()
  }, [load])

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    status,
    user,
    login,
    register,
    logout,
    refreshSession,
  }), [status, user, login, register, logout, refreshSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
