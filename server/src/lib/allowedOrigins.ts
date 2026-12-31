export function parseAllowedOrigins(...values: (string | undefined)[]): string[] {
    const origins = values
        .flatMap(value => (value ?? '').split(','))
        .map(value => value.trim())
        .filter(value => value !== '')
        .map(value => new URL(value).origin)
    return [...new Set(origins)]
}
