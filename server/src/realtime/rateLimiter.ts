export type RateLimitVerdict = 'allow' | 'warn' | 'drop' | 'close'

export class RateLimiter {
    private windowStart = 0
    private count = 0

    constructor(private readonly limit: number, private readonly windowMs: number) {}

    check(now: number): RateLimitVerdict {
        if (now - this.windowStart >= this.windowMs) {
            this.windowStart = now
            this.count = 0
        }
        this.count++
        if (this.count <= this.limit) return 'allow'
        if (this.count === this.limit + 1) return 'warn'
        if (this.count > this.limit * 3) return 'close'
        return 'drop'
    }
}
