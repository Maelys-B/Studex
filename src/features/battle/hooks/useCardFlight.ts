import { useLayoutEffect, useRef, type RefObject } from 'react'

const DURATION = 550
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
        const firstRender = previous.current.size === 0
        const next = new Map<string, DOMRect>()

        for (const element of elements) {
            const key = element.dataset.flight
            if (!key) continue
            const rect = element.getBoundingClientRect()
            next.set(key, rect)
            if (firstRender || reduceMotion) continue

            const origin = element.dataset.flightOrigin
            const before = previous.current.get(key)
                ?? (origin ? root.querySelector(origin)?.getBoundingClientRect() : undefined)
            if (!before) continue

            const from = center(before)
            const to = center(rect)
            const dx = from.x - to.x
            const dy = from.y - to.y
            const scale = previous.current.has(key) ? before.width / rect.width : 0.6
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(scale - 1) < 0.02) continue

            element.animate(
                [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})`, zIndex: 20 }, { zIndex: 20 }],
                { id: FLIGHT_ID, duration: DURATION, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
            )
        }

        previous.current = next
    }, [container, trigger])
}
