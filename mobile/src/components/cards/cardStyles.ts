import { StyleSheet } from 'react-native'
import type { Card } from '@/types'

export type CardProps = {
    card: Card
    width: number
    large?: boolean
}

export const cardStyles = StyleSheet.create({
    card: {
        aspectRatio: 2 / 3,
        overflow: 'hidden',
    },
    art: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: '#0d1b2a',
    },
    artImage: {
        width: '100%',
        height: '100%',
    },
})
