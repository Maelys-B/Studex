import { StyleSheet, View } from 'react-native'
import { PlayerRow } from '@/components/friends/PlayerRow'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import type { FriendRequest } from '@/types'

type RequestListProps = {
    requests: FriendRequest[]
    disabled: boolean
    onAccept: (requestId: number) => void
    onReject: (requestId: number) => void
}

export function RequestList({ requests, disabled, onAccept, onReject }: RequestListProps) {
    return (
        <Panel title={`Demandes reçues (${requests.length})`}>
            {requests.length === 0 ? (
                <Message variant="info">Aucune demande.</Message>
            ) : (
                <View style={styles.list}>
                    {requests.map(request => (
                        <PlayerRow key={request.id} username={request.username}>
                            <View style={styles.actions}>
                                <View style={styles.action}>
                                    <Button label="Accepter" compact onPress={() => onAccept(request.id)} disabled={disabled} />
                                </View>
                                <View style={styles.action}>
                                    <Button label="Refuser" variant="secondary" compact onPress={() => onReject(request.id)} disabled={disabled} />
                                </View>
                            </View>
                        </PlayerRow>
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
    actions: {
        flexDirection: 'row',
        gap: 10,
    },
    action: {
        flex: 1,
    },
})
