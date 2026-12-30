import { createContext, use, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { login } from '@/services/authApi'
import { readToken, saveToken } from '@/services/tokenStorage'

type Session = {
    isLoading: boolean
    isLoggedIn: boolean
    signIn: (email: string, password: string) => Promise<void>
}

const SessionContext = createContext<Session | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
    const [isLoading, setIsLoading] = useState(true)
    const [token, setToken] = useState<string | null>(null)

    useEffect(() => {
        readToken()
            .then(setToken)
            .catch(() => setToken(null))
            .finally(() => setIsLoading(false))
    }, [])

    const signIn = async (email: string, password: string) => {
        const newToken = await login(email, password)
        await saveToken(newToken)
        setToken(newToken)
    }

    return (
        <SessionContext value={{ isLoading, isLoggedIn: token !== null, signIn }}>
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
