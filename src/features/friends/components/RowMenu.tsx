import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import '../assets/RowMenu.css'

export type RowMenuItem = {
    label: string,
    onSelect: () => void,
    danger?: boolean
}

type Props = {
    label: string,
    items: RowMenuItem[]
}

export function RowMenu({ label, items }: Props) {
    const [position, setPosition] = useState<CSSProperties | null>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)
    const menuRef = useRef<HTMLUListElement>(null)

    useEffect(() => {
        if (!position) return

        const close = () => setPosition(null)
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node
            if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return
            close()
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            close()
            buttonRef.current?.focus()
        }

        document.addEventListener('pointerdown', onPointerDown)
        window.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('scroll', close, true)
        window.addEventListener('resize', close)
        menuRef.current?.querySelector('button')?.focus()
        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            window.removeEventListener('keydown', onKeyDown, true)
            window.removeEventListener('scroll', close, true)
            window.removeEventListener('resize', close)
        }
    }, [position])

    const toggle = () => {
        if (position) {
            setPosition(null)
            return
        }
        const rect = buttonRef.current?.getBoundingClientRect()
        if (!rect) return
        setPosition({ top: rect.bottom + 6, right: window.innerWidth - rect.right })
    }

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                className="row-menu__toggle"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={position !== null}
                onClick={toggle}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="5" cy="12" r="1.6" />
                    <circle cx="12" cy="12" r="1.6" />
                    <circle cx="19" cy="12" r="1.6" />
                </svg>
            </button>
            {position && (
                <ul ref={menuRef} className="row-menu" role="menu" style={position}>
                    {items.map(item => (
                        <li key={item.label} role="none">
                            <button
                                type="button"
                                role="menuitem"
                                className={`row-menu__item${item.danger ? ' row-menu__item--danger' : ''}`}
                                onClick={() => {
                                    setPosition(null)
                                    item.onSelect()
                                }}
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}
