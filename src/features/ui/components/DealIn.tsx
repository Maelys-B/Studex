import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

// Blocs distribués à l'arrivée sur une page : doit rester aligné avec la règle .app-page :is(...) de index.css.
const DEAL_TARGETS = [
    '.page-shell > :not(:has(.holo-panel))',
    '.page-shell .holo-panel',
    '.collection-page__filters',
    '.booster-page__stage',
    '.booster-page__reveal'
].join(', ')

export function DealIn({ children }: { children: ReactNode }) {
    const pageRef = useRef<HTMLDivElement>(null)

    useLayoutEffect(() => {
        const blocks = pageRef.current?.querySelectorAll<HTMLElement>(DEAL_TARGETS) ?? []
        blocks.forEach((block, index) => block.style.setProperty('--deal-i', String(index)))
    }, [])

    return <div className="app-page" ref={pageRef}>{children}</div>
}
