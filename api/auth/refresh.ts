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

  const cookies = parseCookies(req.headers?.cookie)
  const refreshToken = cookies['sb-refresh-token']
  if (!refreshToken) {
    json(res, 401, { error: 'Unauthorized', code: 'refresh_failed' })
    return
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })

  const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken })
  if (error || !data.session) {
    json(res, 401, { error: 'Unauthorized', code: error?.code || 'refresh_failed' })
    return
  }

  const setCookie = [
    cookieString('sb-access-token', data.session.access_token, 60 * 60),
    cookieString('sb-refresh-token', data.session.refresh_token, 60 * 60 * 24 * 30),
  ]
  json(res, 200, { ok: true }, { 'Set-Cookie': setCookie })
}

