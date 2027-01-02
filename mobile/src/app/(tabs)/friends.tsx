import { useState } from 'react'
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native'
import { FriendList } from '@/components/friends/FriendList'
import { RequestList } from '@/components/friends/RequestList'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { useFriends } from '@/hooks/useFriends'
import { colors } from '@/theme'

export default function FriendsScreen() {
    const { friends, requests, error, busy, refresh, accept, reject } = useFriends()
    const [refreshing, setRefreshing] = useState(false)

    const reload = async () => {
        setRefreshing(true)
        await refresh()
        setRefreshing(false)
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
                    <RequestList requests={requests} disabled={busy} onAccept={accept} onReject={reject} />
                    <FriendList friends={friends} />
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
