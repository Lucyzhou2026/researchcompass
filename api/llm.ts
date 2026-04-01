const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
}

function json(res: any, status: number, body: unknown) {
  res.statusCode = status
  Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v))
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

async function verifySupabaseAuth(authorizationHeader: string | undefined) {
  const requireAuth = (process.env.LLM_PROXY_REQUIRE_AUTH || '').toLowerCase() === 'true'
  if (!requireAuth) return true
  const token = authorizationHeader?.startsWith('Bearer ') ? authorizationHeader.slice('Bearer '.length) : ''
  if (!token) return false
  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) return false
  const url = `${supabaseUrl}/auth/v1/user`
  const resp = await fetch(url, {
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${token}`,
    },
  })
  return resp.ok
}

function resolveProvider(body: any) {
  const fromBody = typeof body?.provider === 'string' ? body.provider : ''
  const fromEnv = typeof process.env.LLM_PROVIDER === 'string' ? process.env.LLM_PROVIDER : ''
  const provider = (fromBody || fromEnv || 'deepseek').toLowerCase()
  if (provider === 'openai') {
    return {
      provider: 'openai',
      url: 'https://api.openai.com/v1/chat/completions',
      apiKey: process.env.OPENAI_API_KEY || '',
      defaultModel: 'gpt-4o-mini',
    }
  }
  return {
    provider: 'deepseek',
    url: 'https://api.deepseek.com/v1/chat/completions',
    apiKey: process.env.DEEPSEEK_API_KEY || '',
    defaultModel: 'deepseek-chat',
  }
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v))
    res.statusCode = 204
    res.end()
    return
  }

  if (req.method !== 'POST') {
    json(res, 405, { error: 'Method Not Allowed' })
    return
  }

  const authed = await verifySupabaseAuth(req.headers?.authorization)
  if (!authed) {
    json(res, 401, { error: 'Unauthorized' })
    return
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {})
  const { url, apiKey, defaultModel } = resolveProvider(body)

  if (!apiKey) {
    json(res, 500, { error: 'Missing server API key' })
    return
  }

  const payload = {
    model: typeof body.model === 'string' ? body.model : defaultModel,
    messages: Array.isArray(body.messages) ? body.messages : [],
    temperature: typeof body.temperature === 'number' ? body.temperature : undefined,
    stream: typeof body.stream === 'boolean' ? body.stream : undefined,
    response_format: body.response_format,
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    json(res, 400, { error: 'Missing messages' })
    return
  }

  try {
    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    const text = await upstream.text()
    const contentType = upstream.headers.get('content-type') || ''

    Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v))
    res.statusCode = upstream.status
    res.setHeader('Content-Type', contentType.includes('application/json') ? contentType : 'application/json; charset=utf-8')
    res.end(text)
  } catch {
    json(res, 500, { error: 'Internal Server Error' })
  }
}
