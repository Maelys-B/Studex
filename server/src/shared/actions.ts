import type { Action } from './type.js'

export function actionKey(action: Action): string {
    switch (action.type) {
        case 'USE_ABILITY': return `USE_ABILITY:${action.index}`
        case 'SWITCH': return `SWITCH:${action.from}:${action.to}`
        case 'PASS': return 'PASS'
        case 'CHOOSE_NEXT': return `CHOOSE_NEXT:${action.cardId}`
        case 'CHOOSE_BENCH': return `CHOOSE_BENCH:${action.cardId}`
    }
}

export function isLegalAction(legal: Action[], action: Action): boolean {
    const key = actionKey(action)
    return legal.some(other => actionKey(other) === key)
}