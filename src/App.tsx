import { useState, useEffect, useCallback } from 'react';
import { LoginForm } from './features/auth/components/LoginForm'
import { RegisterForm } from './features/auth/components/RegisterForm'
import { AuthLayout } from './features/auth/components/AuthLayout'
import { VerifyEmailPage } from './features/auth/components/VerifyEmailPage'
import { ForgotPasswordForm } from './features/auth/components/ForgotPasswordForm'
import { ResetPasswordPage } from './features/auth/components/ResetPasswordPage'
import { getProfile } from './features/auth/services/authService'
import { BoosterOpening } from './features/boosters/components/BoosterOpening'
import { MyCardPage } from './features/creation-card/components/MyCardPage'
import { AdminPage } from './features/admin/components/AdminPage'
import { FriendsPage } from './features/friends/components/FriendsPage'
import { AppNav } from './features/navigation/components/AppNav'
import { CollectionPage } from './features/collection/components/CollectionPage'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router'
import { fetchMyCard } from './features/creation-card/services/cardApi'
import { ProfilePage } from './features/profile/components/ProfilePage'
import type { User } from './features/auth/types'
import { DealIn } from './features/ui/components/DealIn'
import { Notice } from './features/ui/components/Notice'
import { DeleteAccountForm } from './features/profile/components/DeleteAccountForm'
import { battleSocket } from './features/battle/services/battleSocket'
import { BattlePage } from './features/battle/components/BattlePage'
import { BattleProvider } from './features/battle/components/BattleProvider'
import { DeckPage } from './features/deck/components/DeckPage'

function App() {
  const { pathname } = useLocation()
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'))
  const [isAdmin, setIsAdmin] = useState(false)
  const [authPage, setAuthPage] = useState<'login' | 'register' | 'forgot'>('register')
  const [user, setUser] = useState<User | null>(null)
  const [hasCard, setHasCard] = useState<boolean | null>(null)
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoggedIn) return
    getProfile()
      .then(user => {
        setUser(user)
        setIsAdmin(user.role === 'admin')
      })
      .catch(() => setIsLoggedIn(false))
    fetchMyCard()
      .then(card => setHasCard(card !== null && card.status !== 'rejected'))
      .catch(() => setHasCard(false))
  }, [isLoggedIn])

  const onBoosterPage = isLoggedIn && hasCard === true && pathname === '/'
  useEffect(() => {
    document.documentElement.classList.toggle('is-booster-page', onBoosterPage)
  }, [onBoosterPage])

  const logout = () => {
    localStorage.removeItem('token')
    setIsLoggedIn(false)
    setIsAdmin(false)
    setUser(null)
    setHasCard(null)
    battleSocket.stop()
  }

  const onLogin = (deletionCancelled: boolean) => {
    setNotice(deletionCancelled ? 'La suppression de ton compte est annulée. Bon retour !' : '')
    setIsLoggedIn(true)
  }

  const updateCoins = (coins: number) => {
    setUser(current => current && { ...current, coins })
  }

  const reloadProfile = () => {
    getProfile()
      .then(setUser)
      .catch(() => setIsLoggedIn(false))
  }

  const onEmailVerified = useCallback(() => {
    navigate('/', { replace: true })
    setIsLoggedIn(true)
  }, [navigate])

  const goToLogin = () => {
    navigate('/', { replace: true })
    setAuthPage('login')
  }

  const onAccountDeleted = (deletionDate: string) => {
    const date = new Date(deletionDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    logout()
    goToLogin()
    setNotice(`Ton compte sera supprimé le ${date}. Reconnecte-toi avant cette date pour annuler.`)
  }

  const onPasswordReset = () => {
    logout()
    goToLogin()
  }

  const goToForgotPassword = () => {
    navigate('/', { replace: true })
    setAuthPage('forgot')
  }

  if (pathname === '/nouveau-mot-de-passe') {
    return (
      <AuthLayout>
        <ResetPasswordPage onDone={onPasswordReset} onRequestNewLink={goToForgotPassword} />
      </AuthLayout>
    )
  }

  if (!isLoggedIn) {
    return (
      <AuthLayout>
        {pathname === '/verifier-email' ? (
          <VerifyEmailPage onVerified={onEmailVerified} onGoToLogin={goToLogin} />
        ) : authPage === 'login' ? (
          <LoginForm
            notice={notice}
            onLogin={onLogin}
            onGoToRegister={() => setAuthPage('register')}
            onForgotPassword={() => setAuthPage('forgot')}
          />
        ) : authPage === 'forgot' ? (
          <ForgotPasswordForm onGoToLogin={() => setAuthPage('login')} />
        ) : (
          <RegisterForm onGoToLogin={() => setAuthPage('login')} />
        )}
      </AuthLayout>
    )
  }

  if (hasCard === null) return <p>Chargement...</p>

  const noticeBanner = notice && <Notice message={notice} onClose={() => setNotice('')} />

  if (!hasCard) {
    return (
      <div>
        {noticeBanner}
        <nav className="app-nav">
          <span />
          <button className="app-nav__logout" onClick={logout} aria-label="Se déconnecter">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9" />
            </svg>
            <span>Se déconnecter</span>
          </button>
        </nav>
        <MyCardPage
          onSaved={() => {
            setHasCard(true)
            navigate('/')
          }}
        />
        <div className="page-shell delete-account">
          <DeleteAccountForm onDeleted={onAccountDeleted} />
        </div>
      </div>
    )
  }

  return (
    <BattleProvider>
      {noticeBanner}
      <AppNav isAdmin={isAdmin} coins={user?.coins} />

      <DealIn key={pathname}>
        <Routes>
          <Route path="/" element={<BoosterOpening />} />
          <Route path="/collection" element={<CollectionPage onCoinsChange={updateCoins} />} />
          <Route path="/admin" element={isAdmin ? <AdminPage /> : <Navigate to="/" replace />} />
          <Route path="/friends" element={<FriendsPage onBalanceChange={reloadProfile} />} />
          <Route path="/profile" element={user && <ProfilePage user={user} onUpdate={reloadProfile} onLogout={logout} onDeleted={onAccountDeleted} />} />
          <Route path='/battle' element={<BattlePage />} />
          <Route path="/deck" element={<DeckPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DealIn>
    </BattleProvider>
  )
}

export default App
