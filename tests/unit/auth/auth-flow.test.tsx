import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@/i18n'
import { AuthProvider } from '@/context/AuthContext'
import { useAuth } from '@/hooks/useAuth'

function Harness() {
  const { status, user, login, logout } = useAuth()
  return (
    <div>
      <div data-testid="status">{status}</div>
      <div data-testid="email">{user?.email || ''}</div>
      <button onClick={() => login('a@b.com', 'password123')}>login</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  )
}

function HarnessAdvanced() {
  const { status, user, login, register, refreshSession } = useAuth()
  const [error, setError] = React.useState('')

  return (
    <div>
      <div data-testid="status">{status}</div>
      <div data-testid="email">{user?.email || ''}</div>
      <div data-testid="error">{error}</div>
      <button onClick={async () => { try { await login('a@b.com', 'password123') } catch (e: any) { setError(e.message) } }}>login</button>
      <button onClick={async () => { try { await register('a@b.com', 'password123') } catch (e: any) { setError(e.message) } }}>register</button>
      <button onClick={async () => { try { await refreshSession() } catch (e: any) { setError(e.message) } }}>refresh</button>
    </div>
  )
}

describe('auth flow', () => {
  beforeEach(() => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    const fetchMock = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()

      if (url === '/api/auth/session') {
        return res(401, {})
      }
      if (url === '/api/auth/refresh') {
        return res(401, {})
      }
      if (url === '/api/auth/login' && method === 'POST') {
        return res(200, { user: { id: 'u1', email: 'a@b.com' } })
      }
      if (url === '/api/auth/logout' && method === 'POST') {
        return res(200, { ok: true })
      }
      return res(404, {})
    })

    ;(globalThis as any).fetch = fetchMock
  })

  test('login success updates status and user', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Harness />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))

    fireEvent.click(screen.getByText('login'))

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('authenticated'))
    expect(screen.getByTestId('email').textContent).toBe('a@b.com')
  })

  test('logout clears user', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <Harness />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))
    fireEvent.click(screen.getByText('login'))
    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('authenticated'))

    fireEvent.click(screen.getByText('logout'))
    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))
    expect(screen.getByTestId('email').textContent).toBe('')
  })

  test('initial session loads as authenticated when session endpoint returns user', async () => {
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
      <MemoryRouter>
        <AuthProvider>
          <Harness />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('authenticated'))
    expect(screen.getByTestId('email').textContent).toBe('a@b.com')
  })

  test('refresh path recovers when session expired but refresh works', async () => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    let sessionCalls = 0
    ;(globalThis as any).fetch = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') {
        sessionCalls += 1
        if (sessionCalls === 1) return res(401, {})
        return res(200, { user: { id: 'u1', email: 'a@b.com' } })
      }
      if (url === '/api/auth/refresh' && method === 'POST') return res(200, { ok: true })
      return res(404, {})
    })

    render(
      <MemoryRouter>
        <AuthProvider>
          <Harness />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('authenticated'))
    expect(screen.getByTestId('email').textContent).toBe('a@b.com')
  })

  test('handles unreadable session json as unauthenticated', async () => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    ;(globalThis as any).fetch = jest.fn(async (input: any) => {
      const url = typeof input === 'string' ? input : input?.url
      if (url === '/api/auth/session') {
        return {
          ok: true,
          status: 200,
          json: async () => { throw new Error('bad json') },
        }
      }
      if (url === '/api/auth/refresh') return res(401, {})
      return res(404, {})
    })

    render(
      <MemoryRouter>
        <AuthProvider>
          <Harness />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))
  })

  test('refreshSession throws when refresh endpoint fails', async () => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    ;(globalThis as any).fetch = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') return res(401, {})
      if (url === '/api/auth/refresh' && method === 'POST') return res(401, {})
      return res(404, {})
    })

    render(
      <MemoryRouter>
        <AuthProvider>
          <HarnessAdvanced />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))
    fireEvent.click(screen.getByText('refresh'))
    await waitFor(() => expect(screen.getByTestId('error').textContent).toBe('refresh_failed'))
  })

  test('login surfaces error code on failure', async () => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    ;(globalThis as any).fetch = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') return res(401, {})
      if (url === '/api/auth/refresh') return res(401, {})
      if (url === '/api/auth/login' && method === 'POST') return res(500, { code: 'network' })
      return res(404, {})
    })

    render(
      <MemoryRouter>
        <AuthProvider>
          <HarnessAdvanced />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))
    fireEvent.click(screen.getByText('login'))
    await waitFor(() => expect(screen.getByTestId('error').textContent).toBe('network'))
  })

  test('register falls back to load() when response has no user id', async () => {
    const res = (status: number, body: any) => ({
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    })

    let sessionCalls = 0
    ;(globalThis as any).fetch = jest.fn(async (input: any, init?: any) => {
      const url = typeof input === 'string' ? input : input?.url
      const method = (init?.method || 'GET').toUpperCase()
      if (url === '/api/auth/session') {
        sessionCalls += 1
        if (sessionCalls <= 2) return res(401, {})
        return res(200, { user: { id: 'u1', email: 'a@b.com' } })
      }
      if (url === '/api/auth/refresh') return res(401, {})
      if (url === '/api/auth/register' && method === 'POST') return res(200, { user: {} })
      return res(404, {})
    })

    render(
      <MemoryRouter>
        <AuthProvider>
          <HarnessAdvanced />
        </AuthProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('unauthenticated'))
    fireEvent.click(screen.getByText('register'))
    await waitFor(() => expect(screen.getByTestId('status').textContent).toBe('authenticated'))
    expect(screen.getByTestId('email').textContent).toBe('a@b.com')
  })
})
