import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native'
import { BoosterStock } from '@/components/boosters/BoosterStock'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { useBooster } from '@/hooks/useBooster'
import { colors } from '@/theme'

export default function BoostersScreen() {
    const { status, msBeforeNext, error, opening, refresh, open } = useBooster()

    if (!status && !error) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Chargement des boosters" />
            </View>
        )
    }

    return (
        <ScrollView contentContainerStyle={styles.content}>
            {error ? (
                <>
                    <Message variant="error">{error}</Message>
                    <Button label="Actualiser" variant="secondary" onPress={refresh} disabled={opening} />
                </>
            ) : null}
            {status && <BoosterStock status={status} msBeforeNext={msBeforeNext} opening={opening} onOpen={open} />}
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        gap: 16,
        padding: 24,
    },
})
