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

  const setCookie = [
    clearCookie('sb-access-token'),
    clearCookie('sb-refresh-token'),
  ]
  json(res, 200, { ok: true }, { 'Set-Cookie': setCookie })
}

