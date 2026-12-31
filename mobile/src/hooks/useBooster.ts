import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { useSession } from '@/context/SessionContext'
import { fetchBoosterStatus, openBooster } from '@/services/boosterApi'
import type { BoosterStatus, Card } from '@/types'

const REFRESH_MARGIN_MS = 500

export function useBooster() {
    const { withToken } = useSession()
    const [status, setStatus] = useState<BoosterStatus | null>(null)
    const [clockOffset, setClockOffset] = useState(0)
    const [now, setNow] = useState(() => Date.now())
    const [cards, setCards] = useState<Card[]>([])
    const [index, setIndex] = useState(0)
    const [error, setError] = useState('')
    const [opening, setOpening] = useState(false)
    const openingRef = useRef(false)

    const applyStatus = useCallback((newStatus: BoosterStatus) => {
        const receivedAt = Date.now()
        setStatus(newStatus)
        setClockOffset(newStatus.serverNow - receivedAt)
        setNow(receivedAt)
    }, [])

    const refresh = useCallback(async () => {
        try {
            applyStatus(await withToken(fetchBoosterStatus))
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        }
    }, [withToken, applyStatus])

    useFocusEffect(useCallback(() => {
        refresh()
        const timer = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(timer)
    }, [refresh]))

    useEffect(() => {
        if (!status?.nextAt) return
        const delay = Math.max(0, status.nextAt - (Date.now() + clockOffset)) + REFRESH_MARGIN_MS
        const timer = setTimeout(refresh, delay)
        return () => clearTimeout(timer)
    }, [status, clockOffset, refresh])

    const open = async () => {
        if (openingRef.current) return
        openingRef.current = true
        setOpening(true)
        try {
            const result = await withToken(openBooster)
            if (!result) {
                await refresh()
                return
            }
            const { collection, battle, student } = result.content
            applyStatus(result)
            setCards([...collection, battle, student])
            setIndex(0)
            setError('')
        } catch (err) {
            await refresh()
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        } finally {
            openingRef.current = false
            setOpening(false)
        }
    }

    const next = () => setIndex(current => Math.min(current + 1, cards.length - 1))

    const previous = () => setIndex(current => Math.max(current - 1, 0))

    const close = () => {
        setCards([])
        setIndex(0)
    }

    return {
        status,
        msBeforeNext: status?.nextAt ? Math.max(0, status.nextAt - (now + clockOffset)) : 0,
        cards,
        index,
        currentCard: cards.at(index) ?? null,
        isLast: index === cards.length - 1,
        error,
        opening,
        refresh,
        open,
        next,
        previous,
        close,
    }
}
