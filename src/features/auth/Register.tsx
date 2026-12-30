import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { supabase } from '../../lib/supabase'
import { signInWithGoogle, signInWithApple } from '../../lib/socialAuth'
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import { trackEvent } from '../../lib/analytics'
import LegalModal from '../../components/ui/LegalModal'
import SocialSignInButton from './SocialSignInButton'
import { isIOS } from '../../lib/platform'
import { LEGAL_VERSION } from '../../lib/legalConsentPolicy'
import { recordLegalAcceptance } from '../../lib/legalConsent'
import { authLink, postAuthDestination, rememberAuthNext, takeNativeAuthError } from '../../lib/authNavigation'
import './Auth.css'

export default function Register() {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false)
    const [showLegal, setShowLegal] = useState(false)
    const [legalAccepted, setLegalAccepted] = useState(false)
    const [sensitiveDataAccepted, setSensitiveDataAccepted] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null)
    const { signUp, user, initialized } = useAuthStore()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const requested = searchParams.get('next')
    useEffect(() => { rememberAuthNext(requested) }, [requested])
    useEffect(() => {
        const display = () => { const message = takeNativeAuthError(); if (message) setError(message) }
        display(); window.addEventListener('lovia-auth-error', display)
        return () => window.removeEventListener('lovia-auth-error', display)
    }, [])

    useEffect(() => {
        trackEvent('signup_started')
    }, [])

    // Redirigir si ya está autenticado — cubre el caso OAuth nativo.
    useEffect(() => {
        if (!initialized || !user) return
        let active = true
        const beforeProfile = legalAccepted ? recordLegalAcceptance(sensitiveDataAccepted).catch(() => undefined) : Promise.resolve()
        void beforeProfile.then(() => supabase.from('profiles').select('onboarding_completed').eq('id', user.id).maybeSingle())
            .then(({ data, error }) => {
                if (!active) return
                if (error) { setError('No pudimos cargar tu perfil. Inténtalo de nuevo.'); return }
                navigate(postAuthDestination(Boolean(data?.onboarding_completed), requested), { replace: true })
            })
        return () => { active = false }
    }, [user, initialized, navigate, legalAccepted, sensitiveDataAccepted, requested])

    const passwordChecks = {
        length: password.length >= 8,
        upper: /[A-Z]/.test(password),
        number: /[0-9]/.test(password),
        match: password === confirmPassword && confirmPassword.length > 0,
    }

    const allValid =
        Object.values(passwordChecks).every(Boolean) &&
        legalAccepted &&
        name.length >= 2

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        if (!allValid) {
            if (!legalAccepted) setError('Debes aceptar los términos y condiciones')
            else if (name.length < 2) setError('El nombre debe tener al menos 2 caracteres')
            else if (!passwordChecks.length) setError('La contraseña debe tener al menos 8 caracteres')
            else if (!passwordChecks.upper) setError('La contraseña necesita al menos una mayúscula')
            else if (!passwordChecks.number) setError('La contraseña necesita al menos un número')
            else if (!passwordChecks.match) setError('Las contraseñas no coinciden')
            else setError('Por favor completa todos los campos correctamente')
            return
        }

        setSubmitting(true)
        try {
            const result = await signUp(email.trim(), password, name.trim(), {
                version: LEGAL_VERSION,
                acceptedAt: new Date().toISOString(),
                sensitiveDataAccepted,
            })

            if (result.error) {
                trackEvent('error_profile_save', { error: result.error, context: 'signup' })
                if (result.error.includes('already registered')) {
                    setError('Este email ya está registrado. ¿Quieres iniciar sesión?')
                } else if (result.error.includes('invalid')) {
                    setError('Email o contraseña no válidos. La contraseña necesita 8+ caracteres, 1 mayúscula y 1 número.')
                } else if (result.error.includes('weak')) {
                    setError('Contraseña demasiado débil. Usa 8+ caracteres con mayúscula y número.')
                } else {
                    setError(result.error)
                }
                return
            }

            if (!result.needsEmailConfirmation) trackEvent('signup_completed')
            setNeedsEmailConfirmation(result.needsEmailConfirmation)
            setSuccess(true)
            // El efecto de sesión decide el destino; no competir con un temporizador.
        } catch {
            setError('No pudimos crear tu cuenta. Revisa tu conexión e inténtalo de nuevo.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleOAuthLogin = async (provider: 'google' | 'apple') => {
        setError(null)
        if (!legalAccepted) {
            setError('Lee y acepta el aviso, confirma que tienes al menos 18 años y decide sobre los datos sensibles antes de continuar.')
            setShowLegal(true)
            return
        }
        setOauthLoading(provider)
        try {
            if (provider === 'google') {
                await signInWithGoogle()
            } else {
                await signInWithApple()
            }
            // En nativo: appUrlOpen en main.tsx completa el flujo.
            // En web: redirige a /auth/callback?next=/onboarding.
        } catch {
            console.warn('[LovIA] No se pudo iniciar OAuth.')
            setError('No pudimos completar el acceso. Inténtalo de nuevo o usa correo y contraseña.')
        } finally {
            setOauthLoading(null)
        }
    }

    if (success) {
        return (
            <div className="auth-page">
                <div className="auth-page__glow auth-page__glow--1" />
                <div className="auth-card glass-strong animate-scale-in" style={{ textAlign: 'center' }}>
                    <div className="auth-card__success-icon animate-heartbeat">
                        <CheckCircle size={48} color="var(--success)" />
                    </div>
                    <h2>{needsEmailConfirmation ? 'Revisa tu correo' : '¡Cuenta creada!'}</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-3)' }}>
                        {needsEmailConfirmation
                            ? 'Si recibes un mensaje de LovIA, confirma tu correo para entrar. Después inicia sesión.'
                            : '¡Bienvenido/a a LovIA! Entrando a tu cuenta...'}
                    </p>
                    {needsEmailConfirmation && <Link to={authLink('/login', requested || undefined)} className="btn btn-primary">Ir a iniciar sesión</Link>}
                </div>
            </div>
        )
    }

    return (
        <div className="auth-page">
            <div className="auth-page__glow auth-page__glow--1" />
            <div className="auth-page__glow auth-page__glow--2" />

            <div className="auth-card glass-strong animate-scale-in">
                <div className="auth-card__header">
                    {isIOS() && <img className="auth-card__brand-mark" src="/icons/icon-1024.png" alt="" aria-hidden="true" />}
                    <h1>Lov<span className="text-gradient">IA!</span></h1>
                    <p>Crea tu cuenta</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-card__form">
                    {error && (
                        <div className="auth-card__error animate-fade-in">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="auth-card__field">
                        <label htmlFor="name">Nombre</label>
                        <div className="auth-card__input-wrap">
                            <User size={18} className="auth-card__input-icon" />
                            <input
                                id="name"
                                type="text"
                                placeholder="Tu nombre"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                minLength={2}
                                autoComplete="name"
                            />
                        </div>
                    </div>

                    <div className="auth-card__field">
                        <label htmlFor="reg-email">Email</label>
                        <div className="auth-card__input-wrap">
                            <Mail size={18} className="auth-card__input-icon" />
                            <input
                                id="reg-email"
                                type="email"
                                placeholder="tu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <div className="auth-card__field">
                        <label htmlFor="reg-password">Contraseña</label>
                        <div className="auth-card__input-wrap">
                            <Lock size={18} className="auth-card__input-icon" />
                            <input
                                id="reg-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Mínimo 8 caracteres"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                            />
                            <button
                                type="button"
                                className="auth-card__toggle-pw"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <div className="auth-card__pw-checks">
                            <PwCheck ok={passwordChecks.length} label="8+ caracteres" />
                            <PwCheck ok={passwordChecks.upper} label="Una mayúscula" />
                            <PwCheck ok={passwordChecks.number} label="Un número" />
                        </div>
                    </div>

                    <div className="auth-card__field">
                        <label htmlFor="confirm-password">Confirmar contraseña</label>
                        <div className="auth-card__input-wrap">
                            <Lock size={18} className="auth-card__input-icon" />
                            <input
                                id="confirm-password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Repite tu contraseña"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />
                        </div>
                        {confirmPassword && (
                            <PwCheck
                                ok={passwordChecks.match}
                                label={passwordChecks.match ? 'Contraseñas coinciden' : 'No coinciden'}
                            />
                        )}
                    </div>

                    <div className="auth-card__legal">
                        <label className="auth-card__checkbox-label">
                            <input
                                type="checkbox"
                                checked={legalAccepted}
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        setShowLegal(true)
                                    } else {
                                        setLegalAccepted(false)
                                        setSensitiveDataAccepted(false)
                                    }
                                }}
                            />
                            <span>
                                Acepto el{' '}
                                <button type="button" className="auth-card__link" onClick={() => setShowLegal(true)}>
                                    Aviso de Privacidad
                                </button>{' '}
                                y los{' '}
                                <button type="button" className="auth-card__link" onClick={() => setShowLegal(true)}>
                                    Términos y Condiciones
                                </button>
                            </span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary auth-card__submit"
                        disabled={submitting || oauthLoading !== null}
                    >
                        {submitting ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <>Crear cuenta <ArrowRight size={18} /></>
                        )}
                    </button>
                </form>

                <div className="auth-card__divider">
                    <span>o</span>
                </div>

                <div className="auth-card__socials">
                    <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-xs)', lineHeight: 1.5 }}>
                        La confirmación de mayoría de edad y el aviso también aplican al acceso con Google o Apple.
                    </p>
                    <SocialSignInButton
                        provider="google"
                        onClick={() => handleOAuthLogin('google')}
                        loading={oauthLoading === 'google'}
                        disabled={submitting || oauthLoading !== null}
                    />
                    <SocialSignInButton
                        provider="apple"
                        onClick={() => handleOAuthLogin('apple')}
                        loading={oauthLoading === 'apple'}
                        disabled={submitting || oauthLoading !== null}
                    />
                </div>

                <div className="auth-card__footer">
                    <p>
                        ¿Ya tienes cuenta? <Link to={authLink('/login', requested || undefined)}>Inicia sesión</Link>
                    </p>
                </div>
            </div>

            {showLegal && (
                <LegalModal
                    onClose={() => setShowLegal(false)}
                    onAccept={(acceptedSensitiveData) => {
                        setLegalAccepted(true)
                        setSensitiveDataAccepted(acceptedSensitiveData)
                        setShowLegal(false)
                    }}
                />
            )}
        </div>
    )
}

function PwCheck({ ok, label }: { ok: boolean; label: string }) {
    return (
        <div className={`auth-card__pw-check ${ok ? 'ok' : ''}`}>
            <span className="dot" />
            <span>{label}</span>
        </div>
    )
}
