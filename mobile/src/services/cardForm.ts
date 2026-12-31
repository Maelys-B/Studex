import type { Avatar, Card, MyCard } from '@/types'

export type CardForm = {
    firstName: string
    lastName: string
    subtitle: string
    color: string
    avatar: Avatar
}

export const EMPTY_FORM: CardForm = {
    firstName: '',
    lastName: '',
    subtitle: '',
    color: '#2aa9ad',
    avatar: { pose: 0, skin: '#f1c27d', hair: 0, eyes: 0, mouth: 0, outfit: 0 },
}

export function toCardForm(card: MyCard): CardForm {
    const [firstName, lastName = ''] = card.name.split('.')
    return {
        firstName,
        lastName,
        subtitle: card.subtitle ?? '',
        color: card.color ?? EMPTY_FORM.color,
        avatar: card.avatar ?? EMPTY_FORM.avatar,
    }
}

export function toPreviewCard(form: CardForm, savedCard: MyCard | null): Card {
    const firstName = form.firstName.trim()
    return {
        id: 0,
        name: firstName ? `${firstName}.${form.lastName.trim().charAt(0).toUpperCase()}` : '',
        position_collection: 0,
        subtitle: form.subtitle.trim(),
        description: null,
        image: null,
        hp: null,
        color: form.color,
        avatar: form.avatar,
        type: 'student',
        rarity: savedCard?.rarity ?? 'common',
    }
}
