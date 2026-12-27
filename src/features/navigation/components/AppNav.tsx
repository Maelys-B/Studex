import { useId, useLayoutEffect, useRef } from 'react'
import type { FocusEvent } from 'react'
import { NavLink, useLocation } from 'react-router'
import { NotificationBell } from '../../notifications/components/NotificationBell'
import { QueueIndicator } from '../../battle/components/QueueIndicator'
import { InvitePill } from '../../battle/components/InvitePill'

type AppNavProps = {
    isAdmin: boolean
    coins?: number
}

type Spring = { x: number, v: number, target: number, k: number, c: number }

const HEAD_CENTER = { stiffness: 260, damping: 0.72 }
const HEAD_WIDTH = { stiffness: 200, damping: 0.8 }
const TAIL_CENTER = { stiffness: 70, damping: 0.62 }
const TAIL_WIDTH = { stiffness: 120, damping: 0.8 }

const TAIL_THIN_DISTANCE = 260
const TAIL_FLAT_DISTANCE = 300
const TAIL_MIN_SCALE = 0.55

const MAX_STEP = 1 / 240

function makeSpring(x: number, { stiffness, damping }: { stiffness: number, damping: number }): Spring {
    return { x, v: 0, target: x, k: stiffness, c: 2 * damping * Math.sqrt(stiffness) }
}

function stepSpring(spring: Spring, dt: number) {
    spring.v += (spring.k * (spring.target - spring.x) - spring.c * spring.v) * dt
    spring.x += spring.v * dt
}

function isSettled(spring: Spring) {
    return Math.abs(spring.target - spring.x) < 0.2 && Math.abs(spring.v) < 2
}

function placeDrop(rect: SVGRectElement, center: number, width: number, top: number, height: number, scale: number) {
    const dropHeight = height * scale
    rect.setAttribute('x', String(center - width / 2))
    rect.setAttribute('y', String(top + (height - dropHeight) / 2))
    rect.setAttribute('width', String(Math.max(width, dropHeight)))
    rect.setAttribute('height', String(dropHeight))
    rect.setAttribute('rx', String(dropHeight / 2))
}

function createGoo(nav: HTMLElement, head: SVGRectElement, tail: SVGRectElement) {
    const getLinks = () => Array.from(nav.querySelectorAll<HTMLElement>('a'))
    const activeLink = () => getLinks().find(link => link.classList.contains('active')) ?? getLinks()[0]
    const edgesOf = (link: HTMLElement) => ({
        center: link.offsetLeft + link.offsetWidth / 2,
        width: link.offsetWidth,
        top: link.offsetTop,
        height: link.offsetHeight
    })

    let goal = activeLink()
    const start = edgesOf(goal)
    const headCenter = makeSpring(start.center, HEAD_CENTER)
    const headWidth = makeSpring(start.width, HEAD_WIDTH)
    const tailCenter = makeSpring(start.center, TAIL_CENTER)
    const tailWidth = makeSpring(start.width, TAIL_WIDTH)
    const springs = [headCenter, headWidth, tailCenter, tailWidth]
    let frame = 0
    let lastTime = 0

    const draw = () => {
        const { top, height } = edgesOf(goal)
        const gap = Math.abs(headCenter.x - tailCenter.x)
        const tailThin = Math.max(TAIL_MIN_SCALE, 1 - gap / TAIL_THIN_DISTANCE)
        const tailFlat = Math.max(TAIL_MIN_SCALE, 1 - gap / TAIL_FLAT_DISTANCE)

        placeDrop(tail, tailCenter.x, tailWidth.x * tailThin, top, height, tailFlat)
        placeDrop(head, headCenter.x, headWidth.x, top, height, 1)

        const left = headCenter.x - headWidth.x / 2
        const right = headCenter.x + headWidth.x / 2
        for (const link of getLinks()) {
            const middle = link.offsetLeft + link.offsetWidth / 2
            link.toggleAttribute('data-lit', middle > left && middle < right)
        }
    }

    const snap = () => {
        const { center, width } = edgesOf(goal)
        for (const spring of [headCenter, tailCenter]) Object.assign(spring, { x: center, v: 0, target: center })
        for (const spring of [headWidth, tailWidth]) Object.assign(spring, { x: width, v: 0, target: width })
        draw()
    }

    const tick = (time: number) => {
        let dt = Math.min((time - lastTime) / 1000, 1 / 20)
        lastTime = time
        while (dt > 0) {
            const step = Math.min(dt, MAX_STEP)
            for (const spring of springs) stepSpring(spring, step)
            dt -= step
        }
        draw()

        if (springs.every(isSettled)) {
            frame = 0
            snap()
        } else {
            frame = requestAnimationFrame(tick)
        }
    }

    const goTo = (link: HTMLElement | undefined) => {
        if (!link) return
        goal = link
        const { center, width } = edgesOf(link)
        headCenter.target = tailCenter.target = center
        headWidth.target = tailWidth.target = width

        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
            snap()
        } else if (!frame) {
            lastTime = performance.now()
            frame = requestAnimationFrame(tick)
        }
    }

    snap()

    return {
        goToActive: () => goTo(activeLink()),
        goToLink: (link: HTMLElement) => goTo(link),
        refresh: () => {
            if (!frame) snap()
        },
        stop: () => {
            cancelAnimationFrame(frame)
            frame = 0
        }
    }
}

export function AppNav({ isAdmin, coins }: AppNavProps) {
    const { pathname } = useLocation()
    const filterId = `nav-goo-${useId().replace(/:/g, '')}`
    const linksRef = useRef<HTMLDivElement>(null)
    const headRef = useRef<SVGRectElement>(null)
    const tailRef = useRef<SVGRectElement>(null)
    const gooRef = useRef<ReturnType<typeof createGoo>>(null)

    useLayoutEffect(() => {
        const links = linksRef.current
        const head = headRef.current
        const tail = tailRef.current
        if (!links || !head || !tail) return

        const goo = createGoo(links, head, tail)
        gooRef.current = goo
        const observer = new ResizeObserver(() => goo.refresh())
        observer.observe(links)
        return () => {
            observer.disconnect()
            goo.stop()
        }
    }, [])

    useLayoutEffect(() => {
        gooRef.current?.goToActive()
    }, [pathname, isAdmin])

    const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget)) gooRef.current?.goToActive()
    }

    const pages = [
        { to: '/', label: 'Boosters' },
        { to: '/collection', label: 'Collection' },
        { to: '/deck', label: 'Deck' },
        { to: '/battle', label: 'Combat' },
        ...(isAdmin ? [{ to: '/admin', label: 'Modération' }] : []),
        { to: '/friends', label: 'Amis' },
        { to: '/profile', label: 'Profil' }
    ]

    return (
        <nav className="app-nav">
            <div className="app-nav__start">
                <QueueIndicator />
                <InvitePill />
            </div>

            <div
                className="app-nav__links"
                ref={linksRef}
                onMouseLeave={() => gooRef.current?.goToActive()}
                onBlur={handleBlur}
            >
                <svg className="app-nav__goo" aria-hidden="true">
                    <defs>
                        <filter id={filterId} x="-20%" y="-60%" width="140%" height="220%">
                            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
                            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo" />
                            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
                        </filter>
                    </defs>
                    <g filter={`url(#${filterId})`}>
                        <rect ref={tailRef} />
                        <rect ref={headRef} />
                    </g>
                </svg>
                {pages.map(page => (
                    <NavLink
                        key={page.to}
                        to={page.to}
                        onMouseEnter={e => gooRef.current?.goToLink(e.currentTarget)}
                        onFocus={e => gooRef.current?.goToLink(e.currentTarget)}
                    >
                        {page.label}
                    </NavLink>
                ))}
            </div>

            <div className="app-nav__side">
                <NotificationBell />
                {coins !== undefined && (
                    <p className="app-nav__coins" aria-label={`${coins} coins`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="12" cy="12" r="9" />
                            <circle cx="12" cy="12" r="5.5" />
                        </svg>
                        <span>{coins.toLocaleString('fr-FR')}</span>
                    </p>
                )}
            </div>
        </nav>
    )
}
