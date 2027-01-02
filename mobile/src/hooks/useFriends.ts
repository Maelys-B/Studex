import { useCallback, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { useSession } from '@/context/SessionContext'
import { answerFriendRequest, fetchFriendRequests, fetchFriends, removeFriend } from '@/services/friendApi'
import type { Friend, FriendRequest } from '@/types'

export function useFriends() {
    const { withToken } = useSession()
    const [friends, setFriends] = useState<Friend[] | null>(null)
    const [requests, setRequests] = useState<FriendRequest[]>([])
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)
    const busyRef = useRef(false)

    const refresh = useCallback(async () => {
        try {
            const [newFriends, newRequests] = await withToken(token =>
                Promise.all([fetchFriends(token), fetchFriendRequests(token)]))
            setFriends(newFriends)
            setRequests(newRequests)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        }
    }, [withToken])

    useFocusEffect(useCallback(() => {
        refresh()
    }, [refresh]))

    const run = async (action: (token: string) => Promise<void>) => {
        if (busyRef.current) return
        busyRef.current = true
        setBusy(true)
        try {
            await withToken(action)
            await refresh()
        } catch (err) {
            await refresh()
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        } finally {
            busyRef.current = false
            setBusy(false)
        }
    }

    return {
        friends,
        requests,
        error,
        busy,
        refresh,
        accept: (requestId: number) => run(token => answerFriendRequest(token, requestId, 'accepted')),
        reject: (requestId: number) => run(token => answerFriendRequest(token, requestId, 'rejected')),
        remove: (userId: number) => run(token => removeFriend(token, userId)),
    }
}
