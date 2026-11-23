import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, BookHeart, Heart, Share2, Sparkles, UserRound, Wallet, X, TrendingUp, Gift } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { LOVIA_GOALS, readLoviaGoal, type LoviaGoal } from '../../lib/loviaGoals'
import { mexicoCityDate, isChristmasCampaign } from '../../lib/campaignDates'
import { supabase } from '../../lib/supabase'
import ShareCard from '../../components/shared/ShareCard'
import './Home.css'
import AuthorReflections from '../../components/shared/AuthorReflections'

export default function Home() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const profile = useAuthStore((state) => state.profile)
  const [goalOverride, setGoalOverride] = useState<{ owner: string; goal: LoviaGoal } | null>(null)
  const [goalSaving, setGoalSaving] = useState(false)
  const [goalError, setGoalError] = useState<string | null>(null)
  const [spark, setSpark] = useState<string | null>(null)
  const [showShare, setShowShare] = useState(false)
  const [closedFinanceNoticeFor, setClosedFinanceNoticeFor] = useState<string | null>(null)
  const financeNoticeClosed = (() => {
    if (!user?.id) return false
    if (closedFinanceNoticeFor === user.id) return true
    try { return localStorage.getItem(`lovia-finance-notice:${user.id}`) === 'closed' }
    catch { return false }
  })()

  const closeFinanceNotice = () => {
    setClosedFinanceNoticeFor(user?.id ?? null)
    try {
      if (user?.id) localStorage.setItem(`lovia-finance-notice:${user.id}`, 'closed')
    } catch { /* La invitación se cierra en esta sesión aunque el navegador bloquee almacenamiento. */ }
  }

  useEffect(() => {
    let active = true
    supabase.from('sparks').select('question').eq('active_date', mexicoCityDate()).maybeSingle()
      .then(({ data }) => { if (active) setSpark(data?.question ?? null) })
    return () => { active = false }
  }, [])

  const goal = goalOverride && goalOverride.owner === user?.id ? goalOverride.goal : readLoviaGoal(user?.user_metadata)

  const changeGoal = async (nextGoal: LoviaGoal) => {
    if (goalSaving || nextGoal === goal) return
    setGoalSaving(true)
    setGoalError(null)
    const { error } = await supabase.auth.updateUser({ data: { lovia_goal: nextGoal } })
    if (error) setGoalError('No pudimos cambiar tu objetivo. Inténtalo de nuevo.')
    else if (user) setGoalOverride({ owner: user.id, goal: nextGoal })
    setGoalSaving(false)
  }

  const current = LOVIA_GOALS.find((option) => option.id === goal)
  const name = profile?.alias || 'tú'

  return (
    <main className="home">
      <header className="home__header">
        <div>
          <p className="home__eyebrow">Tu espacio en LovIA</p>
          <h1>Hola, {name} 👋</h1>
          <p>Hoy puedes descubrir algo útil a tu propio ritmo.</p>
        </div>
        <button type="button" className="home__share" onClick={() => setShowShare(true)} aria-label="Compartir LovIA">
          <Share2 size={19} />
        </button>
      </header>

      <section className="home__panel home__panel--goal" aria-labelledby="home-journey-heading">
        <div className="home__section-heading">
          <span className="home__section-icon" aria-hidden="true">🌱</span>
          <div>
            <h2 id="home-journey-heading">Continúa tu camino</h2>
            <p>Practica una actividad breve y consulta el avance que guardaste en tu cuenta.</p>
          </div>
        </div>
        <button type="button" onClick={() => navigate('/journey')}>Abrir Mi camino <ArrowRight size={17} aria-hidden="true" /></button>
      </section>

      {!financeNoticeClosed && (
        <section className="home__finance-spotlight" aria-labelledby="home-finance-heading">
          <div className="home__finance-spotlight-top">
            <span className="home__finance-tag"><Wallet size={16} aria-hidden="true" /> Nuevo en LovIA</span>
            <button type="button" className="home__finance-close" onClick={closeFinanceNotice} aria-label="Cerrar invitación a Dinero y proyecto de vida"><X size={20} /></button>
          </div>
          <h2 id="home-finance-heading">Dinero y proyecto de vida</h2>
          <p>Descubre qué es importante para ti y encuentra preguntas para conversar en pareja. Cuatro sesiones breves, a tu ritmo y sin calificaciones.</p>
          <button type="button" className="home__finance-cta" onClick={() => navigate('/guide/finance')}>
            Explorar el nuevo módulo <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>
      )}

      <AuthorReflections />

      <section className="home__panel home__panel--goal" aria-labelledby="home-goal-heading">
        <div className="home__section-heading">
          <span className="home__section-icon" aria-hidden="true">✨</span>
          <div>
            <h2 id="home-goal-heading">¿Qué te gustaría explorar?</h2>
            <p>Elige un camino para hoy. Puedes cambiarlo cuando quieras.</p>
          </div>
        </div>
        <div className="home__goal-grid" role="group" aria-label="Tu objetivo personal">
          {LOVIA_GOALS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`home__goal ${goal === option.id ? 'home__goal--selected' : ''}`}
              aria-pressed={goal === option.id}
              disabled={goalSaving}
              onClick={() => void changeGoal(option.id)}
            >
              <span aria-hidden="true">{option.icon}</span>
              <strong>{option.title}</strong>
            </button>
          ))}
        </div>
        {goalError && <p className="home__error" role="alert">{goalError}</p>}
        {current && (
          <div className="home__first-step">
            <div>
              <span className="home__eyebrow">Tu primer paso</span>
              <h3>{current.firstStep}</h3>
              <p>{current.description}</p>
            </div>
            <button type="button" onClick={() => navigate(current.route)}>
              Ir ahora <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      <section className="home__panel home__panel--reflection" aria-labelledby="home-reflection-heading">
        <div className="home__section-heading">
          <Sparkles size={24} aria-hidden="true" />
          <div>
            <h2 id="home-reflection-heading">Una pregunta para ti</h2>
            <p>Una pausa breve para conocerte mejor, sin calificación.</p>
          </div>
        </div>
        <blockquote>{spark ?? current?.reflection ?? '¿Qué valor quieres cuidar en tu próxima relación?'}</blockquote>
        <div className="home__reflection-actions">
          <button type="button" onClick={() => navigate('/spark')}>Responder una Chispa</button>
          <button type="button" onClick={() => navigate('/profile/journal')}>Escribir en Mi Diario</button>
        </div>
      </section>

      {/* Tarjeta permanente de Economía de la relación — visible aunque el spotlight haya sido cerrado */}
      <section className="home__panel home__panel--finance" aria-labelledby="home-finance-card-heading">
        <div className="home__section-heading">
          <TrendingUp size={24} aria-hidden="true" />
          <div>
            <span className="home__eyebrow">💰 Módulo</span>
            <h2 id="home-finance-card-heading">Economía de la relación</h2>
            <p>Claridad sobre dinero, metas y acuerdos. Cuatro sesiones breves, sin calificaciones.</p>
          </div>
        </div>
        <button type="button" className="home__finance-card-cta" onClick={() => navigate('/guide/finance')}>
          Explorar módulo <ArrowRight size={17} aria-hidden="true" />
        </button>
      </section>

      {/* Tarjeta de temporada Navideña 2026 */}
      {isChristmasCampaign() && (
        <section className="home__panel" style={{
          background: 'linear-gradient(135deg, rgba(30, 10, 45, 0.85) 0%, rgba(70, 15, 30, 0.75) 50%, rgba(15, 45, 25, 0.85) 100%)',
          border: '1px solid rgba(253, 224, 71, 0.4)',
          boxShadow: '0 8px 32px rgba(253, 224, 71, 0.1)'
        }} aria-labelledby="home-xmas-heading">
          <div className="home__section-heading">
            <Gift size={24} style={{ color: '#FDE047' }} aria-hidden="true" />
            <div>
              <span className="home__eyebrow" style={{ color: '#FDE047' }}>🎄 Especial Fin de Año 2026</span>
              <h2 id="home-xmas-heading" style={{ color: '#FFF' }}>Propósitos para tus relaciones en 2027</h2>
              <p style={{ color: 'rgba(255,255,255,0.85)' }}>
                Escribe tus deseos, límites sanos y metas afectivas para el año que viene.
              </p>
            </div>
          </div>
          <div className="home__reflection-actions" style={{ marginTop: '1rem' }}>
            <button type="button" onClick={() => navigate('/profile/journal')} style={{
              background: 'linear-gradient(135deg, #EAB308, #EF4444)',
              color: '#FFF',
              border: 'none',
              fontWeight: 600
            }}>
              Escribir propósitos en Mi Diario ✨
            </button>
            <button type="button" onClick={() => navigate('/book')}>
              Leer libro de Parejas 📖
            </button>
          </div>
        </section>
      )}

      <section className="home__panel" aria-labelledby="home-tools-heading">
        <div className="home__section-heading">
          <BookOpen size={24} aria-hidden="true" />
          <div>
            <h2 id="home-tools-heading">Sigue a tu ritmo</h2>
            <p>Usa la Guía y Mi Diario a tu ritmo. Ningún resultado define tu valor.</p>
          </div>
        </div>
        <div className="home__tools">
          <button type="button" onClick={() => navigate('/modules')}><BookOpen size={20} /> Guía y ejercicios <ArrowRight size={17} /></button>
          <button type="button" onClick={() => navigate('/guide/finance')}><Wallet size={20} /> Dinero y proyecto de vida <ArrowRight size={17} /></button>
          <button type="button" onClick={() => navigate('/profile/journal')}><BookHeart size={20} /> Mi Diario <ArrowRight size={17} /></button>
          <button type="button" onClick={() => navigate('/profile/edit')}><UserRound size={20} /> Mi perfil <ArrowRight size={17} /></button>
          <button type="button" onClick={() => navigate('/matches')}><Heart size={20} /> Mis conexiones <ArrowRight size={17} /></button>
          <button type="button" onClick={() => navigate('/profile/creator')}><UserRound size={20} /> Acerca del autor <ArrowRight size={17} /></button>
        </div>
      </section>

      <p className="home__disclaimer">Estas actividades sirven para reflexionar; no predicen el éxito de una relación ni sustituyen apoyo profesional.</p>
      {showShare && <ShareCard onClose={() => setShowShare(false)} />}
    </main>
  )
}
