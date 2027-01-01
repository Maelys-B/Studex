import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import booster from '../../../assets/booster.webp'
import { Message } from '@/components/ui/Message'
import { colors, fonts } from '@/theme'
import type { BoosterStatus } from '@/types'

type BoosterStockProps = {
    status: BoosterStatus
    msBeforeNext: number
    opening: boolean
    onOpen: () => void
}

function formatTime(ms: number): string {
    const totalSeconds = Math.ceil(ms / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    return [hours, minutes, seconds].map(part => String(part).padStart(2, '0')).join(':')
}

export function BoosterStock({ status, msBeforeNext, opening, onOpen }: BoosterStockProps) {
    const { stored, max, nextAt } = status
    const isEmpty = stored === 0
    const disabled = isEmpty || opening

    return (
        <View style={styles.container}>
            <Pressable
                style={({ pressed }) => pressed && styles.pressed}
                onPress={onOpen}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel="Ouvrir un booster"
            >
                <Image source={booster} style={[styles.booster, disabled && styles.dimmed]} resizeMode="contain" accessible={false} />
            </Pressable>
            {!isEmpty && <Text style={styles.hint}>{opening ? 'Ouverture…' : "Appuie sur le booster pour l'ouvrir"}</Text>}
            <View style={styles.stock}>
                <Text style={styles.count}>{stored} / {max} disponibles</Text>
                {nextAt !== null && <Text style={styles.timer}>Prochain dans {formatTime(msBeforeNext)}</Text>}
            </View>
            {isEmpty && <Message variant="info">Tu n'as plus de booster. Reviens à la fin du compte à rebours.</Message>}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        gap: 20,
    },
    booster: {
        width: 220,
        height: 330,
    },
    dimmed: {
        opacity: 0.4,
    },
    pressed: {
        transform: [{ scale: 0.95 }],
    },
    hint: {
        color: colors.cream,
        fontFamily: fonts.semiBold,
        fontSize: 16,
        textAlign: 'center',
    },
    stock: {
        alignItems: 'center',
        gap: 4,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
        backgroundColor: colors.panel,
    },
    count: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 18,
    },
    timer: {
        color: colors.text,
        fontFamily: fonts.body,
        fontSize: 15,
        fontVariant: ['tabular-nums'],
    },
})
