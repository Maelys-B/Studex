import { useCallback, useState } from 'react'

export type CardSelection = {
    selected: number[],
    settled: number | null,
    toggle: (id: number) => void,
    remove: (id: number) => void,
    release: (id: number) => void,
    reset: (ids: number[]) => void,
}

export function useCardSelection(max: number): CardSelection {
    const [selected, setSelected] = useState<number[]>([])
    const [settled, setSettled] = useState<number | null>(null)

    const toggle = useCallback((id: number) => {
        if (selected.includes(id)) {
            setSelected(current => current.filter(other => other !== id))
            setSettled(id)
            return
        }

        if (selected.length >= max) return
        setSelected(current => [...current, id])
        setSettled(null)
    }, [max, selected])

    const remove = useCallback((id: number) => {
        setSelected(current => current.filter(other => other !== id))
        setSettled(null)
    }, [])

    const release = useCallback((id: number) => {
        setSettled(current => (current === id ? null : current))
    }, [])

    const reset = useCallback((ids: number[]) => {
        setSelected(ids)
        setSettled(null)
    }, [])

    return { selected, settled, toggle, remove, release, reset }
}
