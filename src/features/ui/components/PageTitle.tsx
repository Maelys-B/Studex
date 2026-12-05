import type { ReactNode } from 'react'
import '../assets/ui.css'

export function PageTitle({ children }: { children: ReactNode }) {
    return (
        <h1 className="page-title">
            {children}
            <span className="page-title__line" aria-hidden="true" />
        </h1>
    )
}
