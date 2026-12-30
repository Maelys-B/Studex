import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '@/theme'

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
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: colors.panel,
        color: colors.text,
        fontFamily: fonts.body,
        fontSize: 16,
        textAlign: 'center',
    },
})
