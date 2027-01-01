import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Easing, PanResponder, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import type { LayoutChangeEvent } from 'react-native'
import { CardDiscovery } from '@/components/boosters/CardDiscovery'
import { CardView } from '@/components/cards/CardView'
import { RARITY_LABELS } from '@/labels'
import { colors, fonts, rarityColors } from '@/theme'
import type { Card } from '@/types'

const CARD_MARGIN = 20
const SWIPE_START = 8
const SWIPE_DISTANCE = 60
const SWIPE_SPEED = 0.5
const EXIT_MS = 180
const ENTER_MS = 280

type Direction = 1 | -1

type BoosterRevealProps = {
    cards: Card[]
    onClose: () => void
}

export function BoosterReveal({ cards, onClose }: BoosterRevealProps) {
    const { width: screenWidth } = useWindowDimensions()
    const [cardWidth, setCardWidth] = useState(0)
    const [index, setIndex] = useState(0)
    const [slide] = useState(() => new Animated.Value(screenWidth))
    const [discovered, setDiscovered] = useState(false)
    const discoveredRef = useRef(false)
    const direction = useRef<Direction>(1)
    const animating = useRef(true)
    const reduceMotion = useRef(false)
    const card = cards[index]
    const isStudent = card.type === 'student'
    const isHidden = isStudent && !discovered
    const isLast = index === cards.length - 1
    const rarityColor = rarityColors[card.rarity]

    useEffect(() => {
        AccessibilityInfo.isReduceMotionEnabled()
            .then(enabled => { reduceMotion.current = enabled })
            .catch(() => undefined)
    }, [])

    useEffect(() => {
        animating.current = true
        if (isStudent && !discoveredRef.current) {
            slide.setValue(0)
            return
        }
        slide.setValue(direction.current * screenWidth)
        const animation = Animated.timing(slide, {
            toValue: 0,
            duration: reduceMotion.current ? 1 : ENTER_MS,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        })
        animation.start(() => { animating.current = false })
        return () => animation.stop()
    }, [index, isStudent, screenWidth, slide])

    const finishDiscovery = useCallback(() => {
        discoveredRef.current = true
        animating.current = false
        setDiscovered(true)
    }, [])

    const changeCard = useCallback((to: Direction) => {
        const target = index + to
        if (animating.current || target < 0) return
        animating.current = true
        direction.current = to
        Animated.timing(slide, {
            toValue: -to * screenWidth,
            duration: reduceMotion.current ? 1 : EXIT_MS,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
        }).start(() => {
            if (target === cards.length) onClose()
            else setIndex(target)
        })
    }, [index, cards.length, onClose, screenWidth, slide])

    const panResponder = useMemo(() => {
        const comeBack = () => Animated.spring(slide, { toValue: 0, useNativeDriver: true }).start()

        return PanResponder.create({
            onMoveShouldSetPanResponder: (_event, { dx, dy }) =>
                !animating.current && Math.abs(dx) > SWIPE_START && Math.abs(dx) > Math.abs(dy),
            onPanResponderMove: (_event, { dx }) => slide.setValue(dx),
            onPanResponderRelease: (_event, { dx, vx }) => {
                const to = dx < 0 ? 1 : -1
                const isSwipe = Math.abs(dx) > SWIPE_DISTANCE || -to * vx > SWIPE_SPEED
                if (isSwipe && index + to >= 0) changeCard(to)
                else comeBack()
            },
            onPanResponderTerminate: comeBack,
        })
    }, [index, changeCard, slide])

    const measureArea = ({ nativeEvent }: LayoutChangeEvent) => {
        const { width, height } = nativeEvent.layout
        setCardWidth(Math.floor(Math.min(width - 2 * CARD_MARGIN, height * 2 / 3)))
    }

    const cardAnimation = {
        opacity: slide.interpolate({ inputRange: [-screenWidth, 0, screenWidth], outputRange: [0, 1, 0], extrapolate: 'clamp' }),
        transform: [
            { translateX: slide },
            { rotate: slide.interpolate({ inputRange: [-screenWidth, screenWidth], outputRange: ['-12deg', '12deg'] }) },
        ],
    }

    return (
        <View style={styles.container}>
            <View
                style={styles.cardArea}
                onLayout={measureArea}
                accessible
                accessibilityRole="adjustable"
                accessibilityLabel={isHidden ? 'Carte étudiante à découvrir' : card.name}
                accessibilityActions={[{ name: 'increment', label: 'Suivante' }, { name: 'decrement', label: 'Précédente' }]}
                onAccessibilityAction={({ nativeEvent }) => changeCard(nativeEvent.actionName === 'increment' ? 1 : -1)}
                {...panResponder.panHandlers}
            >
                {cardWidth > 0 && (
                    <Animated.View style={cardAnimation}>
                        {isStudent ? (
                            <CardDiscovery
                                card={card}
                                width={cardWidth}
                                discovered={discovered}
                                reduceMotion={reduceMotion}
                                onDiscovered={finishDiscovery}
                            />
                        ) : (
                            <CardView key={index} card={card} width={cardWidth} large />
                        )}
                    </Animated.View>
                )}
            </View>
            <View style={[styles.infos, isHidden && styles.hidden]}>
                <Text style={[styles.rarity, { borderColor: rarityColor, color: rarityColor }]}>{RARITY_LABELS[card.rarity]}</Text>
                <Text style={styles.position} accessibilityLabel={`Carte ${index + 1} sur ${cards.length}`} accessibilityLiveRegion="polite">{index + 1} / {cards.length}</Text>
            </View>
            <Text style={[styles.hint, isHidden && styles.hidden]}>{isLast ? 'Glisse encore pour revenir aux boosters' : 'Glisse pour voir la carte suivante'}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 12,
        paddingVertical: 20,
    },
    cardArea: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    hidden: {
        opacity: 0,
    },
    infos: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    rarity: {
        paddingVertical: 4,
        paddingHorizontal: 14,
        borderWidth: 1.5,
        borderRadius: 999,
        backgroundColor: colors.background,
        fontFamily: fonts.bold,
        fontSize: 14,
        lineHeight: 20,
    },
    position: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
    hint: {
        color: colors.cream,
        fontFamily: fonts.body,
        fontSize: 14,
        textAlign: 'center',
    },
})
