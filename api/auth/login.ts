function parseCookies(cookieHeader: string | undefined) {
  const out: Record<string, string> = {}
  if (!cookieHeader) return out
  const parts = cookieHeader.split(';')
  for (const p of parts) {
    const [k, ...rest] = p.trim().split('=')
    if (!k) continue
    out[k] = decodeURIComponent(rest.join('='))
  }
  return out
}

function cookieString(name: string, value: string, maxAgeSeconds: number) {
  const secure = (process.env.NODE_ENV || '').toLowerCase() === 'production'
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
    secure ? 'Secure' : '',
  ].filter(Boolean)
  return attrs.join('; ')
}

function clearCookie(name: string) {
  const secure = (process.env.NODE_ENV || '').toLowerCase() === 'production'
  const attrs = [
    `${name}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    secure ? 'Secure' : '',
  ].filter(Boolean)
  return attrs.join('; ')
}

async function readBody(req: any) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}')
  const chunks: Buffer[] = []
  await new Promise<void>((resolve, reject) => {
    req.on('data', (c: Buffer) => chunks.push(c))
    req.on('end', () => resolve())
    req.on('error', reject)
  })
  const raw = Buffer.concat(chunks).toString('utf8')
  return JSON.parse(raw || '{}')
}

function json(res: any, status: number, body: unknown, headers?: Record<string, string>) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (headers) {
    for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
  }
  res.end(JSON.stringify(body))
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    json(res, 405, { error: 'Method Not Allowed' })
    return
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) {
    json(res, 500, { error: 'Missing Supabase env' })
    return
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })

  try {
    const body = await readBody(req)
    const email = typeof body.email === 'string' ? body.email : ''
    const password = typeof body.password === 'string' ? body.password : ''
    if (!email || !password) {
      json(res, 400, { error: 'Missing credentials', code: 'invalid_login_credentials' })
      return
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.session) {
      json(res, 401, { error: error?.message || 'Unauthorized', code: error?.code || 'invalid_login_credentials' })
      return
    }

    const accessToken = data.session.access_token
    const refreshToken = data.session.refresh_token
    const setCookie = [
      cookieString('sb-access-token', accessToken, 60 * 60),
      cookieString('sb-refresh-token', refreshToken, 60 * 60 * 24 * 30),
    ]
    res.setHeader('Set-Cookie', setCookie)
    json(res, 200, { user: { id: data.user?.id, email: data.user?.email } })
  } catch {
    res.setHeader('Set-Cookie', [clearCookie('sb-access-token'), clearCookie('sb-refresh-token')])
    json(res, 500, { error: 'Internal Server Error', code: 'network' })
  }
}
