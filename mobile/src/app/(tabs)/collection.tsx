import { useCallback, useMemo, useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useFocusEffect } from 'expo-router'
import { Button } from '@/components/ui/Button'
import { CardDetail } from '@/components/cards/CardDetail'
import { CollectionFilterBar } from '@/components/collection/CollectionFilterBar'
import { CollectionItem } from '@/components/collection/CollectionItem'
import { Message } from '@/components/ui/Message'
import { useSession } from '@/context/SessionContext'
import { fetchCollection } from '@/services/collectionApi'
import { DEFAULT_FILTERS, filterCards } from '@/services/collectionFilters'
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
    const [filters, setFilters] = useState(DEFAULT_FILTERS)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const visibleCards = useMemo(() => filterCards(cards ?? [], filters), [cards, filters])
    const hasCards = cards !== null && cards.length > 0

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
                data={visibleCards}
                numColumns={COLUMNS}
                columnWrapperStyle={styles.row}
                keyExtractor={card => `${card.id}-${card.rarity}`}
                renderItem={({ item }) => <CollectionItem card={item} width={cardWidth} onPress={() => setSelectedCard(item)} />}
                contentContainerStyle={styles.list}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                refreshing={loading && cards !== null}
                onRefresh={load}
                ListHeaderComponent={error || hasCards ? (
                    <View style={styles.header}>
                        {error ? (
                            <>
                                <Message variant="error">{error}</Message>
                                <Button label={loading ? 'Chargement…' : 'Réessayer'} onPress={load} disabled={loading} />
                            </>
                        ) : null}
                        {hasCards && <CollectionFilterBar filters={filters} onChange={changes => setFilters(current => ({ ...current, ...changes }))} />}
                    </View>
                ) : undefined}
                ListEmptyComponent={hasCards ? (
                    <View style={styles.header}>
                        <Message variant="info">Aucune carte ne correspond à ta recherche.</Message>
                        <Button label="Effacer les filtres" variant="secondary" onPress={() => setFilters(DEFAULT_FILTERS)} />
                    </View>
                ) : error ? undefined : (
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
    header: {
        gap: 12,
    },
})
