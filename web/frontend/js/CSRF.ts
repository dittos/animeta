import cookie from 'cookie'

export function getToken() {
  return cookie.parse(document.cookie).crumb
}

export async function refresh() {
  const cookies = cookie.parse(document.cookie)
  if (cookies.crumb && cookies._csrf) {
    return
  }
  try {
    // 'same-origin' does not work on Firefox private browsing
    await fetch('/api/fe/csrf-token', { credentials: 'include' })
  } catch (e) {
    // ignore
  }
}
