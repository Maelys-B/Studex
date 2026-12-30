import type { ReactNode } from 'react'
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '@/theme'

export function AuthScreen({ children }: { children: ReactNode }) {
    const insets = useSafeAreaInsets()

    return (
        <KeyboardAvoidingView style={styles.screen} behavior="padding">
            <ScrollView
                contentContainerStyle={[
                    styles.content,
                    { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
                ]}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>Studex</Text>
                {children}
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        gap: 48,
        paddingHorizontal: 20,
    },
    title: {
        color: '#fff',
        fontSize: 56,
        fontWeight: '800',
        textAlign: 'center',
    },
})
