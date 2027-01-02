import { Alert, StyleSheet, View } from 'react-native'
import { PlayerRow } from '@/components/friends/PlayerRow'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import type { Friend } from '@/types'

type FriendListProps = {
    friends: Friend[]
    disabled: boolean
    onRemove: (userId: number) => void
}

export function FriendList({ friends, disabled, onRemove }: FriendListProps) {
    const confirmRemoval = ({ id, username }: Friend) => {
        Alert.alert(
            `Retirer ${username} ?`,
            'Vous ne serez plus amis. Pour le redevenir, il faudra une nouvelle demande.',
            [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Retirer', style: 'destructive', onPress: () => onRemove(id) },
            ],
        )
    }

    return (
        <Panel title={`Mes amis (${friends.length})`}>
            {friends.length === 0 ? (
                <Message variant="info">Tu n'as pas encore d'amis.</Message>
            ) : (
                <View style={styles.list}>
                    {friends.map(friend => (
                        <PlayerRow
                            key={friend.id}
                            username={friend.username}
                            aside={<Button label="Retirer" variant="secondary" compact onPress={() => confirmRemoval(friend)} disabled={disabled} />}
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
})
