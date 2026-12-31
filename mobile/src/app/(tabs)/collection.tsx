import { useCallback, useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Button } from '@/components/Button'
import { CardDetail } from '@/components/CardDetail'
import { CollectionItem } from '@/components/CollectionItem'
import { Message } from '@/components/Message'
import { useSession } from '@/context/SessionContext'
import { fetchCollection } from '@/services/collectionApi'
import { colors } from '@/theme'
import type { OwnedCard } from '@/types'

const COLUMNS = 2
const PADDING = 16
const GAP = 12

export default function CollectionScreen() {
    const { withToken } = useSession()
    const { width } = useWindowDimensions()
    const cardWidth = Math.floor((width - 2 * PADDING - (COLUMNS - 1) * GAP) / COLUMNS)
    const [cards, setCards] = useState<OwnedCard[] | null>(null)
    const [selectedCard, setSelectedCard] = useState<OwnedCard | null>(null)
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
        <>
            <FlatList
                data={cards ?? []}
                numColumns={COLUMNS}
                columnWrapperStyle={styles.row}
                keyExtractor={card => `${card.id}-${card.rarity}`}
                renderItem={({ item }) => <CollectionItem card={item} width={cardWidth} onPress={() => setSelectedCard(item)} />}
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
            {selectedCard && <CardDetail card={selectedCard} onClose={() => setSelectedCard(null)} />}
        </>
    )
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        gap: GAP,
        padding: PADDING,
    },
    row: {
        gap: GAP,
    },
    error: {
        gap: 12,
    },
})
