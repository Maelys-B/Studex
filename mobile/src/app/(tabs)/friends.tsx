import { useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'
import { FriendList } from '@/components/friends/FriendList'
import { PlayerSearch } from '@/components/friends/PlayerSearch'
import { RequestList } from '@/components/friends/RequestList'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { useFriends } from '@/hooks/useFriends'
import { usePlayerSearch } from '@/hooks/usePlayerSearch'
import { colors } from '@/theme'

export default function FriendsScreen() {
    const { friends, requests, error, busy, refresh, accept, reject, remove } = useFriends()
    const search = usePlayerSearch()
    const [refreshing, setRefreshing] = useState(false)

    const reload = async () => {
        setRefreshing(true)
        await Promise.all([refresh(), search.reload()])
        setRefreshing(false)
    }

    const thenReloadSearch = async (action: Promise<void>) => {
        await action
        await search.reload()
    }

    const sendRequest = async (userId: number) => {
        await search.sendRequest(userId)
        await refresh()
    }

    if (!friends && !error) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Chargement des amis" />
            </View>
        )
    }

    return (
        <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
        >
            {error ? (
                <View style={styles.error}>
                    <Message variant="error">{error}</Message>
                    <Button label="Réessayer" variant="secondary" onPress={reload} disabled={refreshing} />
                </View>
            ) : null}
            {friends && (
                <>
                    <PlayerSearch
                        query={search.query}
                        results={search.results}
                        error={search.error}
                        busy={search.busy}
                        onChangeQuery={search.setQuery}
                        onSearch={search.search}
                        onSendRequest={sendRequest}
                    />
                    <RequestList
                        requests={requests}
                        disabled={busy}
                        onAccept={requestId => thenReloadSearch(accept(requestId))}
                        onReject={requestId => thenReloadSearch(reject(requestId))}
                    />
                    <FriendList
                        friends={friends}
                        disabled={busy}
                        onRemove={userId => thenReloadSearch(remove(userId))}
                    />
                </>
            )}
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
        gap: 40,
        paddingTop: 40,
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    error: {
        gap: 12,
    },
})
