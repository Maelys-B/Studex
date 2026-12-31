import { createContext, use, useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { SessionExpiredError } from '@/services/api'
import { fetchProfile, login } from '@/services/authApi'
import type { User } from '@/services/authApi'
import { fetchMyCard } from '@/services/myCardApi'
import { deleteToken, readToken, saveToken } from '@/services/tokenStorage'

type Session = {
    isLoading: boolean
    isLoggedIn: boolean
    user: User | null
    needsCard: boolean
    unlockGame: () => void
    signIn: (email: string, password: string) => Promise<void>
    signOut: () => Promise<void>
    refreshUser: () => Promise<void>
    withToken: <T>(action: (token: string) => Promise<T>) => Promise<T>
}

async function isCardMissing(token: string) {
    try {
        const card = await fetchMyCard(token)
        return card === null || card.status === 'rejected'
    } catch (err) {
        if (err instanceof SessionExpiredError) throw err
        return false
    }
}

const SessionContext = createContext<Session | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
    const [isLoading, setIsLoading] = useState(true)
    const [token, setToken] = useState<string | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [needsCard, setNeedsCard] = useState(false)

    const endSession = async () => {
        setToken(null)
        setUser(null)
        await deleteToken()
    }

    const checkToken = async (currentToken: string) => {
        try {
            const [profile, cardMissing] = await Promise.all([fetchProfile(currentToken), isCardMissing(currentToken)])
            setUser(profile)
            setNeedsCard(cardMissing)
            setToken(currentToken)
        } catch (err) {
            if (err instanceof SessionExpiredError) {
                await endSession()
                return
            }
            setToken(currentToken)
            throw err
        }
    }

    useEffect(() => {
        readToken()
            .then(storedToken => storedToken ? checkToken(storedToken) : undefined)
            .catch(() => undefined)
            .finally(() => setIsLoading(false))
    }, [])

    const signIn = async (email: string, password: string) => {
        const session = await login(email, password)
        const cardMissing = await isCardMissing(session.token)
        await saveToken(session.token)
        setNeedsCard(cardMissing)
        setUser(session.user)
        setToken(session.token)
    }

    const signOut = async () => {
        await deleteToken()
        setToken(null)
        setUser(null)
    }

    const refreshUser = async () => {
        if (token) await checkToken(token)
    }

    const withToken = useCallback(async <T,>(action: (token: string) => Promise<T>): Promise<T> => {
        if (!token) throw new SessionExpiredError('Session expirée')
        try {
            return await action(token)
        } catch (err) {
            if (err instanceof SessionExpiredError) await endSession()
            throw err
        }
    }, [token])

    return (
        <SessionContext value={{ isLoading, isLoggedIn: token !== null, user, needsCard, unlockGame: () => setNeedsCard(false), signIn, signOut, refreshUser, withToken }}>
            {children}
        </SessionContext>
    )
}

export function useSession(): Session {
    const session = use(SessionContext)
    if (!session) {
        throw new Error('useSession doit être utilisé dans SessionProvider')
    }
    return session
}
