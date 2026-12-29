import { StyleSheet, View } from 'react-native'
import { PlaceholderScreen } from '@/components/PlaceholderScreen'
import { ServerStatus } from '@/components/ServerStatus'

export default function CollectionScreen() {
    return (
        <View style={styles.container}>
            <PlaceholderScreen message="Ta collection arrive bientôt." />
            <ServerStatus />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
})
