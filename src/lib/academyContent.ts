export interface AcademySource { label: string; url: string }
export const PUBLIC_MODULE_RESOURCES: Record<string, string> = {
  ie: '/recursos/inteligencia-emocional',
  cnv: '/recursos/comunicacion-no-violenta',
  regulation: '/recursos/gestion-de-emociones-intensas',
  attachment: '/recursos/estilos-de-apego',
  sexuality: '/recursos/sexualidad-consciente',
  conflict: '/recursos/conflictos-y-reparacion',
  compatibility: '/recursos/compatibilidad-y-proyecto-de-vida',
}
export function safeAcademyUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2048) return null
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port) return null
    return parsed.href
  } catch { return null }
}
export function parseAcademySources(value: unknown): AcademySource[] {
  if (!Array.isArray(value)) return []
  return value.slice(0,12).flatMap((item: unknown) => {
    if (!item || typeof item !== 'object') return []
    const {label,url} = item as Record<string,unknown>
    const href = safeAcademyUrl(url)
    if (typeof label !== 'string' || !label.trim() || label.length > 240 || !href) return []
    return [{label:label.trim(),url:href}]
  })
}
export function reflectionForSave(allowed: boolean, contentType: string, value: string): string | null {
  return allowed && contentType === 'reflection' ? value.trim().slice(0,4000) || null : null
}
