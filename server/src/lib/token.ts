import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
    throw new Error('JWT_SECRET missing')
}

export type TokenPayload = {
    userId: number,
    version?: number,
}

export function signToken(userId: number, version: number): string {
    return jwt.sign({ userId, version }, JWT_SECRET!, { expiresIn: '24h' })
}

export function readToken(token: string): TokenPayload | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET!)
        if (typeof decoded !== 'object' || typeof decoded.userId !== 'number') return null
        const version = typeof decoded.version === 'number' ? decoded.version : undefined
        return { userId: decoded.userId, version }
    } catch {
        return null
    }
}