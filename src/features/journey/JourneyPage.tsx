import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookHeart, CheckCircle2, Loader2 } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { LOVIA_GOALS, readLoviaGoal, type LoviaGoal } from '../../lib/loviaGoals'
import { supabase } from '../../lib/supabase'
import { isLessonAvailable } from '../../lib/lessonAvailability'
import { JOURNEY_PATHS } from './journeyCatalog'
import RelationshipEvidence from './RelationshipEvidence'
import './JourneyPage.css'

interface AvailableLesson { id: string; title: string }

export default function JourneyPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const [goalOverride, setGoalOverride] = useState<{ owner: string; goal: LoviaGoal } | null>(null)
  const [available, setAvailable] = useState<Map<string, AvailableLesson>>(new Map())
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingGoal, setSavingGoal] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!user) return
    let active = true
    const ids = [...new Set(Object.values(JOURNEY_PATHS).flatMap((path) => path.steps.map((step) => step.lessonId)))]
    void Promise.all([
      supabase.from('growth_module_lessons').select('id, title, content_type, content_url').in('id', ids),
      supabase.from('growth_progress').select('lesson_id, completed').eq('user_id', user.id).in('lesson_id', ids),
    ]).then(([lessonsResult, progressResult]) => {
      if (!active) return
      if (lessonsResult.error || progressResult.error) throw new Error('load failed')
      const usable = (lessonsResult.data ?? []).filter(isLessonAvailable)
      setAvailable(new Map(usable.map((lesson) => [lesson.id, { id: lesson.id, title: lesson.title }])))
      setCompleted(new Set((progressResult.data ?? []).filter((row) => row.completed).map((row) => row.lesson_id)))
    }).catch(() => {
      if (active) setError('No pudimos cargar tu camino. Revisa tu conexión e inténtalo de nuevo.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user, reloadKey])

  const changeGoal = async (next: LoviaGoal) => {
    if (savingGoal || next === goal) return
    setSavingGoal(true)
    setError(null)
    const { error: saveError } = await supabase.auth.updateUser({ data: { lovia_goal: next } })
    if (saveError) setError('No pudimos cambiar tu objetivo. Inténtalo de nuevo.')
    else if (user) setGoalOverride({ owner: user.id, goal: next })
    setSavingGoal(false)
  }

  const goal = goalOverride && goalOverride.owner === user?.id ? goalOverride.goal : readLoviaGoal(user?.user_metadata) ?? 'understand'
  const path = JOURNEY_PATHS[goal]
  const readySteps = path.steps.filter((step) => available.has(step.lessonId))
  const finishedCount = readySteps.filter((step) => completed.has(step.lessonId)).length
  const nextStep = readySteps.find((step) => !completed.has(step.lessonId))

  return (
    <main className="journey-page">
      <header className="journey-page__header">
        <p className="journey-page__eyebrow">Tu espacio personal</p>
        <h1>Mi camino</h1>
        <p>Aprende y practica a tu ritmo. Puedes hacerlo sin buscar pareja ni compartir tus respuestas.</p>
      </header>

      <section className="journey-page__panel" aria-labelledby="journey-goal-title">
        <h2 id="journey-goal-title">¿En qué quieres enfocarte?</h2>
        <div className="journey-page__goals">
          {LOVIA_GOALS.map((option) => <button key={option.id} type="button" aria-pressed={goal === option.id} disabled={savingGoal} onClick={() => void changeGoal(option.id)}>{option.icon} {option.title}</button>)}
        </div>
      </section>

      {error && <div className="journey-page__error" role="alert">{error}<button type="button" onClick={() => { setLoading(true); setError(null); setReloadKey((value) => value + 1) }}>Reintentar</button></div>}
      {loading ? <div className="journey-page__loading" role="status"><Loader2 className="animate-spin" size={25} /> Cargando tu avance…</div> : !error && <>
        <section className="journey-page__panel" aria-labelledby="journey-path-title">
          <p className="journey-page__eyebrow">Recorrido personal</p>
          <h2 id="journey-path-title">{path.title}</h2>
          <p>{path.introduction}</p>
          {readySteps.length > 0 ? <>
            <p className="journey-page__progress-label">{finishedCount} de {readySteps.length} actividades completadas</p>
            <progress max={readySteps.length} value={finishedCount} aria-label="Avance de Mi camino" />
            <div className="journey-page__steps">
              {path.steps.map((step, index) => {
                const lesson = available.get(step.lessonId)
                if (!lesson) return null
                const done = completed.has(step.lessonId)
                return <article key={step.lessonId} className="journey-page__step">
                  <span className="journey-page__step-number">{done ? <CheckCircle2 size={22} aria-label="Completada" /> : index + 1}</span>
                  <div><h3>{lesson.title}</h3><p>{step.purpose}</p><small>{done ? 'Completada · Puedes revisarla' : step.lessonId === nextStep?.lessonId ? 'Siguiente actividad' : 'Disponible para explorar'}</small></div>
                  <button type="button" onClick={() => navigate(`/modules/${step.moduleId}?lesson=${step.lessonId}&journey=1`)} aria-label={`${done ? 'Revisar' : 'Abrir'} ${lesson.title}`}><ArrowRight size={19} /></button>
                </article>
              })}
            </div>
            {finishedCount === readySteps.length && <p role="status" className="journey-page__complete">Terminaste este camino. Puedes revisar las actividades o elegir otro objetivo.</p>}
          </> : <p role="status">Las actividades de este camino aún no están disponibles. Puedes consultar la Guía y volver después.</p>}
        </section>
        <RelationshipEvidence />
        <section className="journey-page__panel journey-page__journal" aria-labelledby="journey-journal-title">
          <BookHeart size={25} aria-hidden="true" />
          <div><h2 id="journey-journal-title">Mi Diario</h2><p>Escribe una reflexión personal cuando quieras. Tus entradas no aparecen en tu perfil público.</p></div>
          <button type="button" onClick={() => navigate('/profile/journal')}>Abrir diario <ArrowRight size={17} /></button>
        </section>
        <p className="journey-page__disclaimer">El avance refleja actividades realizadas; no mide tu valor ni predice el éxito de una relación.</p>
      </>}
    </main>
  )
}
