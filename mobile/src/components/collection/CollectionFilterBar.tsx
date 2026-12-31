import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { SelectMenu } from '@/components/ui/SelectMenu'
import type { SelectOption } from '@/components/ui/SelectMenu'
import { RARITY_LABELS, RARITY_LETTERS } from '@/labels'
import { RARITY_ORDER } from '@/services/collectionFilters'
import type { CollectionFilters, SortOrder } from '@/services/collectionFilters'
import { colors, fonts, rarityColors } from '@/theme'

const TYPE_OPTIONS: SelectOption<CollectionFilters['type']>[] = [
    { value: 'all', label: 'Tous les types' },
    { value: 'collection', label: 'Collection' },
    { value: 'battle', label: 'Combat' },
    { value: 'student', label: 'Étudiant' },
]

const SORT_OPTIONS: SelectOption<SortOrder>[] = [
    { value: 'recent', label: 'Plus récentes' },
    { value: 'oldest', label: 'Plus anciennes' },
    { value: 'rarity', label: 'Rareté' },
    { value: 'quantity', label: 'Quantité' },
]

type CollectionFilterBarProps = {
    filters: CollectionFilters
    onChange: (changes: Partial<CollectionFilters>) => void
}

export function CollectionFilterBar({ filters, onChange }: CollectionFilterBarProps) {
    return (
        <View style={styles.bar}>
            <TextInput
                style={styles.search}
                value={filters.search}
                onChangeText={search => onChange({ search })}
                placeholder="Rechercher une carte"
                placeholderTextColor={colors.textMuted}
                accessibilityLabel="Rechercher une carte"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                clearButtonMode="while-editing"
            />
            <View style={styles.row}>
                <SelectMenu title="Type de carte" options={TYPE_OPTIONS} value={filters.type} onChange={type => onChange({ type })} />
                <SelectMenu title="Trier par" options={SORT_OPTIONS} value={filters.sort} onChange={sort => onChange({ sort })} />
            </View>
            <View style={styles.row}>
                {RARITY_ORDER.map(rarity => {
                    const selected = filters.rarity === rarity
                    const color = rarityColors[rarity]
                    return (
                        <Pressable
                            key={rarity}
                            style={[styles.rarity, { borderColor: color }, selected && { backgroundColor: color }]}
                            onPress={() => onChange({ rarity: selected ? 'all' : rarity })}
                            hitSlop={4}
                            accessibilityRole="button"
                            accessibilityLabel={`Rareté : ${RARITY_LABELS[rarity]}`}
                            accessibilityState={{ selected }}
                        >
                            <Text style={[styles.rarityText, { color: selected ? colors.background : color }]}>{RARITY_LETTERS[rarity]}</Text>
                        </Pressable>
                    )
                })}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    bar: {
        gap: 10,
        marginBottom: 6,
    },
    search: {
        minHeight: 44,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.panelBorder,
        borderRadius: 999,
        backgroundColor: colors.background,
        color: colors.cream,
        fontFamily: fonts.body,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
        gap: 10,
    },
    rarity: {
        flex: 1,
        minHeight: 36,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderRadius: 999,
        backgroundColor: colors.background,
    },
    rarityText: {
        fontFamily: fonts.bold,
        fontSize: 14,
    },
})
