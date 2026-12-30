const NEXT_KEY = 'lovia.auth.next.v1'
const ERROR_KEY = 'lovia.auth.error.v1'
const TTL = 30 * 60_000
const ROOTS = new Set(['home','radar','matches','spark','community','profile','selfie-verification','assessment','crisis','book','modules','guide','verification','evaluations','admin','onboarding'])

export function safeAuthNext(value: string | null | undefined): string | null {
  if (!value || value.length > 600 || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value) || /%(?:2f|5c|00|0a|0d|25)/i.test(value)) return null
  if (/(?:^|\/)\.{1,2}(?:\/|$)/.test(value) || /%2e/i.test(value)) return null
  try {
    const parsed = new URL(value, 'https://lovia.invalid')
    if (parsed.origin !== 'https://lovia.invalid' || parsed.username || parsed.password) return null
    if (!ROOTS.has(parsed.pathname.split('/')[1])) return null
    if (parsed.pathname.split('/').some(segment => segment === '.' || segment === '..')) return null
    // Never persist arbitrary query parameters (may contain private values).
    return parsed.pathname
  } catch { return null }
}

export function rememberAuthNext(value: string | null | undefined): string | null {
  const next = safeAuthNext(value)
  if (next) try { localStorage.setItem(NEXT_KEY, JSON.stringify({next, at: Date.now()})) } catch { /* no storage */ }
  return next
}

export function peekAuthNext(): string | null {
  try {
    const record = JSON.parse(localStorage.getItem(NEXT_KEY) || 'null')
    if (record && Number.isFinite(record.at) && Date.now() >= record.at && Date.now()-record.at < TTL) return safeAuthNext(record.next)
    localStorage.removeItem(NEXT_KEY)
  } catch { /* no storage */ }
  return null
}

export function consumeAuthNext(): string | null {
  const next = peekAuthNext()
  try { localStorage.removeItem(NEXT_KEY) } catch { /* no storage */ }
  return next
}

export function authLink(path: '/login' | '/register' | '/recover', next: string | null | undefined = peekAuthNext()): string {
  const safe = safeAuthNext(next)
  return safe ? path + '?next=' + encodeURIComponent(safe) : path
}

export function postAuthDestination(onboarded: boolean, requested?: string | null): string {
  const next = rememberAuthNext(requested) || peekAuthNext()
  if (next?.startsWith('/admin')) return consumeAuthNext() || '/admin'
  if (!onboarded) return '/onboarding'
  const final = consumeAuthNext()
  return final && final !== '/onboarding' ? final : '/home'
}

export function finishOnboardingDestination(): string {
  const next = consumeAuthNext()
  return next && next !== '/onboarding' ? next : '/home'
}

let nativeErrorPending = false
export function reportNativeAuthError() {
  nativeErrorPending = true
  try { sessionStorage.setItem(ERROR_KEY, '1') } catch { /* no storage */ }
  window.dispatchEvent(new Event('lovia-auth-error'))
}
export function takeNativeAuthError(): string | null {
  let pending = nativeErrorPending
  nativeErrorPending = false
  try {
    pending ||= sessionStorage.getItem(ERROR_KEY) === '1'
    sessionStorage.removeItem(ERROR_KEY)
  } catch { /* no storage */ }
  if (!pending) return null
  return 'No pudimos completar el acceso. Inténtalo de nuevo o entra con correo y contraseña.'
}

const RECOVERY_KEY = 'lovia.auth.recovery.v1'
export function markRecoverySession(userId: string) {
  try { sessionStorage.setItem(RECOVERY_KEY, JSON.stringify({userId,at:Date.now()})) } catch { /* no storage */ }
}
export function isRecoverySession(userId: string): boolean {
  try {
    const record = JSON.parse(sessionStorage.getItem(RECOVERY_KEY) || 'null')
    return Boolean(record && record.userId === userId && Date.now() >= record.at && Date.now()-record.at < TTL)
  } catch { return false }
}
export function clearRecoverySession() {
  try { sessionStorage.removeItem(RECOVERY_KEY) } catch { /* no storage */ }
}
