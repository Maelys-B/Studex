import { Keyboard, StyleSheet, Text, View } from 'react-native'
import { PlayerRow } from '@/components/friends/PlayerRow'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import { colors, fonts } from '@/theme'
import type { PlayerResult, Relation } from '@/types'

const RELATION_LABELS: Record<Exclude<Relation, 'none'>, string> = {
    sent: 'Demande envoyée',
    received: 'Demande reçue',
    friends: 'Déjà ami',
}

type PlayerSearchProps = {
    query: string
    results: PlayerResult[] | null
    error: string
    busy: boolean
    onChangeQuery: (query: string) => void
    onSearch: () => void
    onSendRequest: (userId: number) => void
}

export function PlayerSearch({ query, results, error, busy, onChangeQuery, onSearch, onSendRequest }: PlayerSearchProps) {
    const submit = () => {
        Keyboard.dismiss()
        onSearch()
    }

    return (
        <Panel title="Rechercher un joueur">
            <FormField
                label="Pseudo"
                value={query}
                onChangeText={onChangeQuery}
                onSubmitEditing={submit}
                returnKeyType="search"
                maxLength={50}
                autoCapitalize="none"
                autoCorrect={false}
            />
            <Button label="Rechercher" compact onPress={submit} disabled={busy} />
            {error ? <Message variant="error">{error}</Message> : null}
            {results && results.length === 0 && <Message variant="info">Aucun joueur trouvé.</Message>}
            {results && results.length > 0 && (
                <View style={styles.list}>
                    {results.map(player => (
                        <PlayerRow
                            key={player.id}
                            username={player.username}
                            aside={player.relation === 'none' ? (
                                <Button label="Ajouter" compact onPress={() => onSendRequest(player.id)} disabled={busy} />
                            ) : (
                                <Text style={styles.relation}>{RELATION_LABELS[player.relation]}</Text>
                            )}
                        />
                    ))}
                </View>
            )}
        </Panel>
    )
}

const styles = StyleSheet.create({
    list: {
        gap: 10,
    },
    relation: {
        paddingRight: 6,
        color: colors.textMuted,
        fontFamily: fonts.semiBold,
        fontSize: 13,
    },
})
