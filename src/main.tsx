import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Capacitor } from '@capacitor/core'
import { supabase } from './lib/supabase'
import { trackEvent } from './lib/analytics'
import { clearRecoverySession, markRecoverySession, reportNativeAuthError } from './lib/authNavigation'

// Capture web recovery before route components mount.
if (!Capacitor.isNativePlatform()) {
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY' && session?.user) markRecoverySession(session.user.id)
    if (event === 'SIGNED_OUT') clearRecoverySession()
  })
}

// ── Observabilidad en Release ─────────────────────────────────────────────────
// Captura errores JS no manejados para ayudar a diagnosticar rechazos de App Review.
// En producción estos van a consola nativa (visible con Xcode → Devices & Simulators).
window.addEventListener('unhandledrejection', () => {
  console.error('[LovIA] Ocurrió un error no controlado.')
})

// ── Deep Link Handler para OAuth Nativo ──────────────────────────────────────
// Recibe el retorno de OAuth nativo y establece la sesión una sola vez.
// Login y Register deciden el destino según el perfil; este listener no navega.
//
// Flujo:
//   1. signInWithGoogle/Apple abre SFSafariViewController con skipBrowserRedirect:true
//   2. El proveedor redirige a lovia://auth/callback#access_token=...&refresh_token=...
//   3. iOS dispara el evento appUrlOpen → este listener lo captura
//   4. Supabase procesa el token y authStore actualiza la pantalla de acceso
if (Capacitor.isNativePlatform()) {
  import('@capacitor/app').then(({ App: CapApp }) => {
    let processingUrl: string | null = null
    const processedCallbacks = new Set<string>()
    const handleDeepLink = async (url: string) => {
      if (processingUrl) return
      let parsed: URL
      try { parsed = new URL(url) } catch { return }
      if (parsed.protocol !== 'lovia:' || parsed.hostname !== 'auth' || parsed.pathname !== '/callback' || parsed.username || parsed.password || parsed.port) {
        console.warn('[LovIA] [DeepLink] Destino no permitido.')
        return
      }
      processingUrl = url
 
      try {
        // iOS puede entregar el mismo callback por appUrlOpen y getLaunchUrl.
        // Guardamos sólo su huella, nunca el código o los tokens del enlace.
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url))
        const callbackId = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
        if (processedCallbacks.has(callbackId)) return
        if (processedCallbacks.size >= 32) processedCallbacks.clear()
        processedCallbacks.add(callbackId)
        console.log('[LovIA] [DeepLink] Callback recibido.')

        const { Browser }  = await import('@capacitor/browser')
 
        console.log('[LovIA] [DeepLink] Parseando URL...')
        const urlObj = parsed
 
        // ── FLUJO 1: PKCE (iOS — SFSafariViewController) ──────────────
        const code = urlObj.searchParams.get('code')
        if (code) {
          console.log('[LovIA] [DeepLink] Código PKCE detectado.')
          const { data, error } = await supabase.auth.exchangeCodeForSession(code)
          console.log('[LovIA] [DeepLink] Intentando cerrar Browser...')
          await Browser.close().catch(() => console.warn('[LovIA] No se pudo cerrar el navegador.'))
          if (error) {
            console.error('[LovIA] [DeepLink] Falló el intercambio PKCE.')
            reportNativeAuthError()
          } else {
            const recovery = (data as typeof data & { redirectType?: string }).redirectType === 'PASSWORD_RECOVERY'
            if (recovery && data.user) { markRecoverySession(data.user.id); window.location.hash = '/recover' }
            else if (data.session?.user) void trackEvent('login_completed')
            console.log('[LovIA] [DeepLink] Sesión PKCE establecida con éxito ✅')
          }
          return
        }
 
        // ── FLUJO 2: Implicit / Legacy (#access_token=X&refresh_token=Y) ─
        const fragmentIndex = url.indexOf('#')
        const queryIndex    = url.indexOf('?')
        const rawParams     = fragmentIndex !== -1
          ? url.slice(fragmentIndex + 1)
          : queryIndex !== -1
            ? url.slice(queryIndex + 1)
            : ''
 
        if (!rawParams) {
          console.warn('[LovIA] [DeepLink] URL no contiene parámetros legibles. Ignorando.')
          await Browser.close().catch(() => console.warn('[LovIA] No se pudo cerrar el navegador.'))
          return
        }
 
        const params        = new URLSearchParams(rawParams)
        const access_token  = params.get('access_token')
        const refresh_token = params.get('refresh_token')
 
        if (access_token && refresh_token) {
          console.log('[LovIA] [DeepLink] Tokens OAuth detectados. setSession iniciando...')
          const { data, error } = await supabase.auth.setSession({ access_token, refresh_token })
          await Browser.close().catch(() => console.warn('[LovIA] No se pudo cerrar el navegador.'))
          if (error) {
            console.error('[LovIA] [DeepLink] Falló la sesión OAuth.')
            reportNativeAuthError()
          } else {
            if (params.get('type') === 'recovery' && data.user) { markRecoverySession(data.user.id); window.location.hash = '/recover' }
            else if (data.session?.user && params.get('type') !== 'signup') void trackEvent('login_completed')
            console.log('[LovIA] [DeepLink] Sesión OAuth establecida con éxito ✅')
          }
        } else {
          const errorDesc = params.get('error_description') || params.get('error')
          if (errorDesc) {
            console.warn('[LovIA] [DeepLink] OAuth regresó con error del proveedor.')
            reportNativeAuthError()
          }
          await Browser.close().catch(() => console.warn('[LovIA] No se pudo cerrar el navegador.'))
        }
      } catch {
        console.error('[LovIA] [DeepLink] No se pudo procesar el callback.')
        reportNativeAuthError()
      } finally {
        processingUrl = null
      }
    }
    void CapApp.addListener('appUrlOpen', ({ url }) => { void handleDeepLink(url) })
    void CapApp.getLaunchUrl().then(result => { if (result?.url) void handleDeepLink(result.url) })
    console.log('[LovIA] appUrlOpen listener registrado con logs enriquecidos ✅')
  }).catch(() => {
    console.error('[LovIA] No se pudo cargar el controlador de enlaces.')
  })
}


createRoot(document.getElementById('root')!).render(
  <App />
)
