import { StyleSheet, View } from 'react-native'
import { PlayerRow } from '@/components/friends/PlayerRow'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import type { Friend } from '@/types'

type FriendListProps = {
    friends: Friend[]
}

export function FriendList({ friends }: FriendListProps) {
    return (
        <Panel title={`Mes amis (${friends.length})`}>
            {friends.length === 0 ? (
                <Message variant="info">Tu n'as pas encore d'amis.</Message>
            ) : (
                <View style={styles.list}>
                    {friends.map(friend => (
                        <PlayerRow key={friend.id} username={friend.username} />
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
