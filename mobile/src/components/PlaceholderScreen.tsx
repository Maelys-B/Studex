import { StyleSheet, Text, View } from 'react-native'
import { colors } from '@/theme'

type PlaceholderScreenProps = {
    message: string
}

export function PlaceholderScreen({ message }: PlaceholderScreenProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.message}>{message}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    message: {
        color: colors.text,
        fontSize: 16,
        textAlign: 'center',
    },
})
