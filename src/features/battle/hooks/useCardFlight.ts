import { useLayoutEffect, useRef, type RefObject } from 'react'

const DURATION = 550
const ENTRY_DURATION = 900
const ENTRY_STAGGER = 90
const ENTRY_SCALE = 0.55
const ENTRY_TRIGGER = 0
const FLIGHT_ID = 'card-flight'

const center = (rect: DOMRect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })

export function useCardFlight(container: RefObject<HTMLElement | null>, trigger: number) {
    const previous = useRef(new Map<string, DOMRect>())

    useLayoutEffect(() => {
        const root = container.current
        if (!root) return

        const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-flight]'))
        elements.forEach(element => element.getAnimations().forEach(animation => {
            if (animation.id === FLIGHT_ID) animation.cancel()
        }))

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const entry = trigger === ENTRY_TRIGGER
        const next = new Map<string, DOMRect>()
        let placed = 0

        for (const element of elements) {
            const key = element.dataset.flight
            if (!key) continue
            const rect = element.getBoundingClientRect()
            next.set(key, rect)
            if (reduceMotion) continue

            const origin = element.dataset.flightOrigin
            const fromHand = origin ? root.querySelector(origin)?.getBoundingClientRect() : undefined
            const before = entry ? fromHand : previous.current.get(key) ?? fromHand
            if (!before) continue

            const from = center(before)
            const to = center(rect)
            const dx = from.x - to.x
            const dy = from.y - to.y
            const scale = entry || !previous.current.has(key) ? ENTRY_SCALE : before.width / rect.width
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(scale - 1) < 0.02) continue

            element.animate(
                [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})`, zIndex: 20 }, { zIndex: 20 }],
                {
                    id: FLIGHT_ID,
                    duration: entry ? ENTRY_DURATION : DURATION,
                    delay: entry ? placed * ENTRY_STAGGER : 0,
                    fill: entry ? 'backwards' : 'none',
                    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
                }
            )
            placed++
        }

        previous.current = next
    }, [container, trigger])
}
