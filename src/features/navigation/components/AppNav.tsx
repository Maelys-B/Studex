import { useLayoutEffect, useRef } from 'react'
import type { FocusEvent } from 'react'
import { NavLink, useLocation } from 'react-router'

type AppNavProps = {
    isAdmin: boolean
    coins?: number
}

// Place la pilule sur un lien : la transition CSS se charge du glissement.
function createPill(nav: HTMLElement, pill: HTMLElement) {
    const getLinks = () => Array.from(nav.querySelectorAll<HTMLElement>('a'))
    const activeLink = () => getLinks().find(link => link.classList.contains('active')) ?? getLinks()[0]

    let target: HTMLElement | undefined

    const place = (link: HTMLElement | undefined, instant = false) => {
        if (!link) return
        target = link

        if (instant) pill.style.transition = 'none'
        pill.style.left = `${link.offsetLeft}px`
        pill.style.top = `${link.offsetTop}px`
        pill.style.width = `${link.offsetWidth}px`
        pill.style.height = `${link.offsetHeight}px`
        if (instant) {
            void pill.offsetWidth
            pill.style.transition = ''
        }

        for (const other of getLinks()) other.toggleAttribute('data-lit', other === link)
    }

    place(activeLink(), true)

    return {
        goToActive: () => place(activeLink()),
        goToLink: (link: HTMLElement) => place(link),
        refresh: () => place(target, true)
    }
}

export function AppNav({ isAdmin, coins }: AppNavProps) {
    const { pathname } = useLocation()
    const linksRef = useRef<HTMLDivElement>(null)
    const pillRef = useRef<HTMLSpanElement>(null)
    const navPillRef = useRef<ReturnType<typeof createPill>>(null)

    useLayoutEffect(() => {
        const links = linksRef.current
        const pill = pillRef.current
        if (!links || !pill) return

        const navPill = createPill(links, pill)
        navPillRef.current = navPill
        const observer = new ResizeObserver(() => navPill.refresh())
        observer.observe(links)
        return () => observer.disconnect()
    }, [])

    useLayoutEffect(() => {
        navPillRef.current?.goToActive()
    }, [pathname, isAdmin])

    const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget)) navPillRef.current?.goToActive()
    }

    const pages = [
        { to: '/', label: 'Boosters' },
        { to: '/collection', label: 'Collection' },
        ...(isAdmin ? [{ to: '/admin', label: 'Modération' }] : []),
        { to: '/friends', label: 'Amis' },
        { to: '/profile', label: 'Profil' }
    ]

    return (
        <nav className="app-nav">
            <div
                className="app-nav__links"
                ref={linksRef}
                onMouseLeave={() => navPillRef.current?.goToActive()}
                onBlur={handleBlur}
            >
                <span className="app-nav__pill" ref={pillRef} aria-hidden="true" />
                {pages.map(page => (
                    <NavLink
                        key={page.to}
                        to={page.to}
                        onMouseEnter={e => navPillRef.current?.goToLink(e.currentTarget)}
                        onFocus={e => navPillRef.current?.goToLink(e.currentTarget)}
                    >
                        {page.label}
                    </NavLink>
                ))}
            </div>

            {coins !== undefined && (
                <p className="app-nav__coins" aria-label={`${coins} coins`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <circle cx="12" cy="12" r="5.5" />
                    </svg>
                    <span>{coins.toLocaleString('fr-FR')}</span>
                </p>
            )}
        </nav>
    )
}
