export type Rgb = { r: number, g: number, b: number }

export type Hsv = { h: number, s: number, v: number }

export function hexToRgb(hex: string): Rgb {
    const value = parseInt(hex.slice(1), 16)
    return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 }
}

export function rgbToHex({ r, g, b }: Rgb) {
    return `#${[r, g, b].map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
}

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
    const max = Math.max(r, g, b)
    const range = max - Math.min(r, g, b)
    let h = 0
    if (range > 0) {
        if (max === r) h = ((g - b) / range + 6) % 6
        else if (max === g) h = (b - r) / range + 2
        else h = (r - g) / range + 4
    }
    return { h: h * 60, s: max === 0 ? 0 : range / max, v: max / 255 }
}

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
    const channel = (offset: number) => {
        const position = (offset + h / 60) % 6
        return 255 * v * (1 - s * Math.max(0, Math.min(position, 4 - position, 1)))
    }
    return { r: channel(5), g: channel(3), b: channel(1) }
}
