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

function json(res: any, status: number, body: unknown, headers?: Record<string, string | string[]>) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (headers) {
    for (const [k, v] of Object.entries(headers)) res.setHeader(k, v as any)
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
      json(res, 400, { error: 'Missing credentials', code: 'unknown' })
      return
    }

    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) {
      json(res, error.status || 400, { error: error.message, code: error.code || 'unknown' })
      return
    }

    if (data.session) {
      const setCookie = [
        cookieString('sb-access-token', data.session.access_token, 60 * 60),
        cookieString('sb-refresh-token', data.session.refresh_token, 60 * 60 * 24 * 30),
      ]
      json(res, 200, { user: { id: data.user?.id, email: data.user?.email } }, { 'Set-Cookie': setCookie })
      return
    }

    json(res, 200, { user: { id: data.user?.id, email: data.user?.email } })
  } catch {
    json(res, 500, { error: 'Internal Server Error', code: 'network' })
  }
}

