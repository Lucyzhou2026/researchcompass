export function trackPageview(path: string) {
  const gtag = (globalThis as any).gtag
  if (typeof gtag === 'function') {
    gtag('event', 'page_view', { page_path: path })
    return
  }
  globalThis.dispatchEvent(new CustomEvent('pageview', { detail: { path } }))
}

