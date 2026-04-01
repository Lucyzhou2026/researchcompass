import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import '@/i18n'
import { AuthProvider } from '@/context/AuthContext'
import { LoginPage } from '@/pages/LoginPage'

describe('LoginPage', () => {
  test('shows signup success banner when redirected from register', async () => {
    const resObj = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    const fetchMock = jest.fn(async (input: any) => {
      const url = typeof input === 'string' ? input : input?.url
      if (url === '/api/auth/session') return resObj(401, {})
      if (url === '/api/auth/refresh') return resObj(401, {})
      return resObj(404, {})
    })
    ;(globalThis as any).fetch = fetchMock

    sessionStorage.setItem('auth.signup_success', '1')

    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByText(/Sign up successful|注册成功/i)).toBeInTheDocument())
    expect(sessionStorage.getItem('auth.signup_success')).toBeNull()
  })

  test('shows server error on invalid credentials', async () => {
    const resObj = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    const fetchMock = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') return resObj(401, {})
      if (url === '/api/auth/refresh') return resObj(401, {})
      if (url === '/api/auth/login' && method === 'POST') {
        return resObj(401, { code: 'invalid_login_credentials' })
      }
      return resObj(404, {})
    })
    ;(globalThis as any).fetch = fetchMock

    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Email|邮箱/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText(/Password|密码/i), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Login|登录/i }))

    await waitFor(() => expect(screen.getByText(/Invalid email or password|邮箱或密码错误/i)).toBeInTheDocument())
  })

  test('navigates to /dashboard on success', async () => {
    const resObj = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    const fetchMock = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') return resObj(401, {})
      if (url === '/api/auth/refresh') return resObj(401, {})
      if (url === '/api/auth/login' && method === 'POST') {
        return resObj(200, { user: { id: 'u1', email: 'a@b.com' } })
      }
      return resObj(404, {})
    })
    ;(globalThis as any).fetch = fetchMock

    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<div>Dashboard</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Email|邮箱/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText(/Password|密码/i), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Login|登录/i }))

    await waitFor(() => expect(screen.getByText('Dashboard')).toBeInTheDocument())
  })

  test('navigates to return path when provided in location state', async () => {
    const resObj = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    const fetchMock = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') return resObj(401, {})
      if (url === '/api/auth/refresh') return resObj(401, {})
      if (url === '/api/auth/login' && method === 'POST') {
        return resObj(200, { user: { id: 'u1', email: 'a@b.com' } })
      }
      return resObj(404, {})
    })
    ;(globalThis as any).fetch = fetchMock

    render(
      <MemoryRouter initialEntries={[{ pathname: '/auth/login', state: { from: '/settings' } } as any]}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/settings" element={<div>Settings</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Email|邮箱/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText(/Password|密码/i), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Login|登录/i }))

    await waitFor(() => expect(screen.getByText('Settings')).toBeInTheDocument())
  })
})
