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

function json(res: any, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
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
  const accessToken = cookies['sb-access-token']
  if (!accessToken) {
    json(res, 401, { error: 'Unauthorized' })
    return
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })

  const { data, error } = await supabase.auth.getUser(accessToken)
  if (error || !data.user) {
    json(res, 401, { error: 'Unauthorized' })
    return
  }

  json(res, 200, { user: { id: data.user.id, email: data.user.email } })
}

