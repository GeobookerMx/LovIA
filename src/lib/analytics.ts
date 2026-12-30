import { supabase } from './supabase'
import { sanitizeAnalyticsProperties, ANALYTICS_EVENTS } from './analyticsPolicy'
import type { AnalyticsEvent } from './analyticsPolicy'

export async function loadAnalyticsPreference(userId: string): Promise<boolean> {
  const { data, error } = await supabase.from('analytics_preferences').select('allowed').eq('user_id', userId).maybeSingle()
  if (error) throw error
  return data?.allowed === true
}

export async function setAnalyticsPreference(userId: string, allowed: boolean): Promise<boolean> {
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || user?.id !== userId) throw new Error('Cuenta no verificada')
  const { data, error } = await supabase.from('analytics_preferences').upsert({ user_id: userId, allowed }, { onConflict: 'user_id' }).select('allowed').single()
  if (error || typeof data?.allowed !== 'boolean' || data.allowed !== allowed) throw new Error('Preferencia no confirmada')
  return data.allowed
}

export async function trackEvent(event: AnalyticsEvent, properties?: Record<string, unknown>): Promise<void> {
  try {
    if (!ANALYTICS_EVENTS.includes(event)) return
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    // Anonymous analytics remains off; verified opt-in only, never inferred from localStorage.
    if (authError || !user || !(await loadAnalyticsPreference(user.id))) return
    const { error } = await supabase.from('analytics_events').insert({
      user_id: user.id, event_type: event, properties: sanitizeAnalyticsProperties(properties),
    })
    if (error && import.meta.env.DEV) console.warn('[Analytics] No se pudo registrar el evento.')
  } catch {
    if (import.meta.env.DEV) console.warn('[Analytics] Evento omitido.')
  }
}
