export type Opponent =
    | { kind: 'queue' }
    | { kind: 'bot', botId: string }
