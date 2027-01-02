import { useRef, useState } from 'react'
import { useSession } from '@/context/SessionContext'
import { searchPlayers, sendFriendRequest } from '@/services/friendApi'
import type { PlayerResult } from '@/types'

export function usePlayerSearch() {
    const { withToken } = useSession()
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<PlayerResult[] | null>(null)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const busyRef = useRef(false)
    const searchedRef = useRef('')

    const showError = (err: unknown) =>
        setError(err instanceof Error ? err.message : 'Erreur inconnue')

    const run = async (action: () => Promise<void>) => {
        if (busyRef.current) return
        busyRef.current = true
        setBusy(true)
        setError('')
        try {
            await action()
        } catch (err) {
            showError(err)
        } finally {
            busyRef.current = false
            setBusy(false)
        }
    }

    const reload = async () => {
        if (!searchedRef.current) return
        try {
            setResults(await withToken(token => searchPlayers(token, searchedRef.current)))
        } catch (err) {
            showError(err)
        }
    }

    const search = () => run(async () => {
        const text = query.trim()
        searchedRef.current = ''
        setResults(null)
        setResults(await withToken(token => searchPlayers(token, text)))
        searchedRef.current = text
    })

    const sendRequest = (userId: number) => run(async () => {
        try {
            await withToken(token => sendFriendRequest(token, userId))
        } finally {
            await reload()
        }
    })

    return { query, setQuery, results, error, busy, search, reload, sendRequest }
}
