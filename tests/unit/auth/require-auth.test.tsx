import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import '@/i18n'
import { AuthProvider } from '@/context/AuthContext'
import { RequireAuth } from '@/components/auth/RequireAuth'

describe('RequireAuth', () => {
  beforeEach(() => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    const fetchMock = jest.fn(async (input: any) => {
      const url = typeof input === 'string' ? input : input?.url
      if (url === '/api/auth/session') return res(401, {})
      if (url === '/api/auth/refresh') return res(401, {})
      return res(404, {})
    })
    ;(globalThis as any).fetch = fetchMock
  })

  test('redirects to /auth/login when unauthenticated', async () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/login" element={<div>Login</div>} />
            <Route
              path="/projects"
              element={
                <RequireAuth>
                  <div>Projects</div>
                </RequireAuth>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByText('Login')).toBeInTheDocument())
  })

  test('renders children when authenticated', async () => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    ;(globalThis as any).fetch = jest.fn(async (input: any) => {
      const url = typeof input === 'string' ? input : input?.url
      if (url === '/api/auth/session') return res(200, { user: { id: 'u1', email: 'a@b.com' } })
      return res(404, {})
    })

    render(
      <MemoryRouter initialEntries={['/projects']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/login" element={<div>Login</div>} />
            <Route
              path="/projects"
              element={
                <RequireAuth>
                  <div>Projects</div>
                </RequireAuth>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByText('Projects')).toBeInTheDocument())
  })
})
