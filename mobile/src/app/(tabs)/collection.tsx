import { useCallback, useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Button } from '@/components/Button'
import { CardRow } from '@/components/CardRow'
import { Message } from '@/components/Message'
import { useSession } from '@/context/SessionContext'
import { fetchCollection } from '@/services/collectionApi'
import { colors } from '@/theme'
import type { OwnedCard } from '@/types'

export default function CollectionScreen() {
    const { withToken } = useSession()
    const [cards, setCards] = useState<OwnedCard[] | null>(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const load = useCallback(async () => {
        setLoading(true)
        try {
            setCards(await withToken(fetchCollection))
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        } finally {
            setLoading(false)
        }
    }, [withToken])

    useFocusEffect(useCallback(() => {
        load()
    }, [load]))

    if (cards === null && !error) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Chargement de la collection" />
            </View>
        )
    }

    return (
        <FlatList
            data={cards ?? []}
            keyExtractor={card => `${card.id}-${card.rarity}`}
            renderItem={({ item }) => <CardRow card={item} />}
            contentContainerStyle={styles.list}
            refreshing={loading && cards !== null}
            onRefresh={load}
            ListHeaderComponent={error ? (
                <View style={styles.error}>
                    <Message variant="error">{error}</Message>
                    <Button label={loading ? 'Chargement…' : 'Réessayer'} onPress={load} disabled={loading} />
                </View>
            ) : undefined}
            ListEmptyComponent={error ? undefined : (
                <Message variant="info">Ta collection est vide. Ouvre un booster pour gagner tes premières cartes.</Message>
            )}
        />
    )
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        gap: 10,
        padding: 16,
    },
    error: {
        gap: 12,
    },
})
