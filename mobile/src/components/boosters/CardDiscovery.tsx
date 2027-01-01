import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { Animated, Easing, Image, StyleSheet } from 'react-native'
import cardBack from '../../../assets/card-back.webp'
import { CardView } from '@/components/cards/CardView'
import { colors } from '@/theme'
import type { Card } from '@/types'

const ARRIVAL_MS = 700
const TENSION_MS = 1500
const PAUSE_MS = 300
const FLIP_MS = 1400

const BACK_IMAGE = { width: 540, height: 728 }
const BACK_CARD = { left: 30, top: 41, width: 482, height: 659 }

type CardDiscoveryProps = {
    card: Card
    width: number
    discovered: boolean
    reduceMotion: RefObject<boolean>
    onDiscovered: () => void
}

export function CardDiscovery({ card, width, discovered, reduceMotion, onDiscovered }: CardDiscoveryProps) {
    const [arrival] = useState(() => new Animated.Value(discovered ? 1 : 0))
    const [tension] = useState(() => new Animated.Value(discovered ? 1 : 0))
    const [flip] = useState(() => new Animated.Value(discovered ? 1 : 0))

    useEffect(() => {
        if (discovered) return
        const step = (value: Animated.Value, duration: number, easing: (value: number) => number, delay = 0) =>
            Animated.timing(value, {
                toValue: 1,
                duration: reduceMotion.current ? 1 : duration,
                delay: reduceMotion.current ? 0 : delay,
                easing,
                useNativeDriver: true,
            })
        const animation = Animated.sequence([
            step(arrival, ARRIVAL_MS, Easing.out(Easing.cubic)),
            step(tension, TENSION_MS, Easing.linear),
            step(flip, FLIP_MS, Easing.inOut(Easing.cubic), PAUSE_MS),
        ])
        animation.start(({ finished }) => {
            if (finished) onDiscovered()
        })
        return () => animation.stop()
    }, [discovered, reduceMotion, onDiscovered, arrival, tension, flip])

    const frame = { width, height: width * 1.5, borderRadius: width * 0.05 }

    const scaleX = frame.width / BACK_CARD.width
    const scaleY = frame.height / BACK_CARD.height
    const backImage = {
        left: -BACK_CARD.left * scaleX,
        top: -BACK_CARD.top * scaleY,
        width: BACK_IMAGE.width * scaleX,
        height: BACK_IMAGE.height * scaleY,
    }

    const cardAnimation = {
        opacity: arrival,
        transform: [
            { translateY: arrival.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) },
            { rotate: tension.interpolate({
                inputRange: [0, 0.3, 0.45, 0.6, 0.7, 0.8, 0.9, 1],
                outputRange: ['0deg', '-1deg', '1deg', '-2deg', '2deg', '-3deg', '3deg', '0deg'],
            }) },
            { scale: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.9, 1.04, 1] }) },
        ],
    }

    const backAnimation = {
        opacity: flip.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [1, 1, 0, 0] }),
        transform: [
            { perspective: 1000 },
            { rotateY: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '90deg', '90deg'] }) },
        ],
    }

    const frontAnimation = {
        opacity: flip.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [0, 0, 1, 1] }),
        transform: [
            { perspective: 1000 },
            { rotateY: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-90deg', '-90deg', '0deg'] }) },
        ],
    }

    const flashAnimation = {
        opacity: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.9, 0.9, 0] }),
    }

    return (
        <Animated.View style={[frame, cardAnimation]}>
            <Animated.View style={[styles.layer, frontAnimation]}>
                <CardView card={card} width={width} large />
                <Animated.View style={[styles.layer, styles.flash, frame, flashAnimation]} pointerEvents="none" />
            </Animated.View>
            <Animated.View style={[styles.layer, styles.back, frame, backAnimation]}>
                <Image source={cardBack} style={[styles.backImage, backImage]} resizeMode="stretch" />
            </Animated.View>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    layer: {
        position: 'absolute',
        top: 0,
        left: 0,
    },
    flash: {
        backgroundColor: colors.cream,
    },
    back: {
        overflow: 'hidden',
    },
    backImage: {
        position: 'absolute',
    },
})
