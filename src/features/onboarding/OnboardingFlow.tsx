import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { trackEvent } from '../../lib/analytics'
import { LOVIA_GOALS, readLoviaGoal, type LoviaGoal } from '../../lib/loviaGoals'
import { useAuthStore } from '../../stores/authStore'
import { finishOnboardingDestination } from '../../lib/authNavigation'
import { completeWelcome } from '../../lib/welcomeCompletion'
import './Onboarding.css'

export default function OnboardingFlow() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const [selectedGoal, setSelectedGoal] = useState<LoviaGoal | null>(() => readLoviaGoal(user?.user_metadata))
  const [savedGoal, setSavedGoal] = useState<LoviaGoal | null>(() => readLoviaGoal(user?.user_metadata))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const selected = LOVIA_GOALS.find((option) => option.id === selectedGoal)

  const continueToApp = async (goal: LoviaGoal | null) => {
    if (saving) return
    if (!user) {
      setError('Tu sesión terminó. Inicia sesión para continuar.')
      return
    }
    const ownerId = user.id
    setSaving(true)
    setError(null)
    try {
      const result = await completeWelcome(goal, savedGoal, {
        isCurrentAccount: () => useAuthStore.getState().user?.id === ownerId,
        saveGoal: async value => {
          const { error } = await supabase.auth.updateUser({ data: { lovia_goal: value } })
          if (error) throw error
          setSavedGoal(value)
        },
        confirmWelcome: async () => {
          const { error } = await updateProfile({ onboarding_completed: true }, ownerId)
          if (error) throw new Error(error)
        },
      })
      if (result === 'session_changed') { setError('Tu sesión cambió. Inicia sesión para continuar.'); return }
      if (result === 'goal_error') { setError('No pudimos guardar tu elección. Puedes reintentar o explorar sin elegir.'); return }
      if (result === 'profile_error') { setError('Tu cuenta sigue activa. No pudimos confirmar el inicio; vuelve a intentarlo sin crear otra cuenta.'); return }
      void trackEvent('onboarding_completed')
      navigate(finishOnboardingDestination(), { replace: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="onboarding onboarding--welcome">
      <div className="onboarding__intro">
        <span className="onboarding__kicker">Tu camino en LovIA</span>
        <h1>¿Qué te gustaría hacer hoy?</h1>
        <p>Elige un punto de partida si quieres, o explora LovIA directamente. Puedes cambiarlo después.</p>
      </div>

      <div className="onboarding__goal-grid" role="group" aria-label="Elige tu objetivo inicial">
        {LOVIA_GOALS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`onboarding__goal ${selectedGoal === option.id ? 'onboarding__goal--selected' : ''}`}
            aria-pressed={selectedGoal === option.id}
            onClick={() => { setSelectedGoal(option.id); setError(null) }}
          >
            <span className="onboarding__goal-icon" aria-hidden="true">{option.icon}</span>
            <span className="onboarding__goal-text">
              <strong>{option.title}</strong>
              <span>{option.description}</span>
            </span>
            <span className="onboarding__goal-indicator" aria-hidden="true">{selectedGoal === option.id ? '✓' : '→'}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="onboarding__first-step" role="status">
          <span className="onboarding__first-step-label">Una pregunta para comenzar</span>
          <p>{selected.reflection}</p>
          <small>Puedes guardarla en Mi Diario más tarde. No es una prueba ni una calificación.</small>
        </div>
      )}

      <div className="onboarding__finish">
        {error && <p className="onboarding__error" role="alert">{error}</p>}
        <button type="button" className="onboarding__cta" onClick={() => void continueToApp(selectedGoal)} disabled={!selectedGoal || saving}>
          {saving ? <><Loader2 className="animate-spin" size={18} /> Guardando…</> : <>Entrar a LovIA <ArrowRight size={18} /></>}
        </button>
        <button type="button" className="onboarding__skip" disabled={saving} onClick={() => void continueToApp(null)}>Explorar sin elegir un objetivo</button>
        <p>Tu elección es privada y no activa tu visibilidad para otras personas. Las actividades son voluntarias.</p>
      </div>
    </main>
  )
}
