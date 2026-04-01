import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPageview } from '@/lib/analytics'

function titleFromPath(pathname: string) {
  if (pathname === '/') return 'ResearchCompass'
  if (pathname.startsWith('/planning')) return 'ResearchCompass - Planning'
  if (pathname.startsWith('/analysis')) return 'ResearchCompass - Analysis'
  if (pathname.startsWith('/learning')) return 'ResearchCompass - Learning'
  if (pathname.startsWith('/dashboard')) return 'ResearchCompass - Dashboard'
  if (pathname.startsWith('/projects')) return 'ResearchCompass - Projects'
  if (pathname.startsWith('/settings')) return 'ResearchCompass - Settings'
  if (pathname.startsWith('/auth/login')) return 'ResearchCompass - Login'
  if (pathname.startsWith('/auth/register')) return 'ResearchCompass - Register'
  if (pathname.startsWith('/login')) return 'ResearchCompass - Login'
  if (pathname.startsWith('/register')) return 'ResearchCompass - Register'
  return 'ResearchCompass'
}

export function RouteEffects() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    document.title = titleFromPath(location.pathname)
    trackPageview(location.pathname)
  }, [location.pathname])

  return null
}
