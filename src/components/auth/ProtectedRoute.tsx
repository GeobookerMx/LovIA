import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { Loader2 } from 'lucide-react'
import { authLink } from '../../lib/authNavigation'
import LegalConsentGate from './LegalConsentGate'

export default function ProtectedRoute() {
    const location = useLocation()
    const { user, loading, initialized } = useAuthStore()

    if (!initialized || loading) {
        return (
            <div className="auth-loading">
                <Loader2 className="animate-spin" size={32} color="var(--love-rose)" />
            </div>
        )
    }

    if (!user) {
        return <Navigate to={authLink('/login', location.pathname)} replace />
    }

    return <LegalConsentGate key={user.id} userId={user.id}><Outlet /></LegalConsentGate>
}
