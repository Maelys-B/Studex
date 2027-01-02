export function withPresence<T extends { id: number }>(friends: T[], online: boolean[]): (T & { online: boolean })[] {
    return friends.map((friend, index) => ({ ...friend, online: online[index] === true }))
}
