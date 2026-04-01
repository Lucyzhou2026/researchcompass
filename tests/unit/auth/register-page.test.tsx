import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import '@/i18n'
import { AuthProvider } from '@/context/AuthContext'
import { RegisterPage } from '@/pages/RegisterPage'

describe('RegisterPage', () => {
  test('validates password mismatch', async () => {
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

    render(
      <MemoryRouter initialEntries={['/auth/register']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Email|邮箱/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText(/^Password$|密码/i), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText(/Confirm password|确认密码/i), { target: { value: 'password124' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign up|注册/i }))

    await waitFor(() => expect(screen.getByText(/Passwords do not match|两次输入的密码不一致/i)).toBeInTheDocument())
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
      if (url === '/api/auth/register' && method === 'POST') {
        return resObj(200, { user: { id: 'u1', email: 'a@b.com' } })
      }
      return resObj(404, {})
    })
    ;(globalThis as any).fetch = fetchMock

    render(
      <MemoryRouter initialEntries={['/auth/register']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<div>Dashboard</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Email|邮箱/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText(/^Password$|密码/i), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText(/Confirm password|确认密码/i), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign up|注册/i }))

    await waitFor(() => expect(screen.getByText('Dashboard')).toBeInTheDocument())
  })

  test('shows server error from API', async () => {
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
      if (url === '/api/auth/register' && method === 'POST') {
        return resObj(409, { code: 'user_already_exists' })
      }
      return resObj(404, {})
    })
    ;(globalThis as any).fetch = fetchMock

    render(
      <MemoryRouter initialEntries={['/auth/register']}>
        <AuthProvider>
          <Routes>
            <Route path="/auth/register" element={<RegisterPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText(/Email|邮箱/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText(/^Password$|密码/i), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText(/Confirm password|确认密码/i), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign up|注册/i }))

    await waitFor(() => expect(screen.getByText(/already registered|已注册/i)).toBeInTheDocument())
  })
})
