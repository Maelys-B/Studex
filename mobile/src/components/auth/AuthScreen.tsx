import type { ReactNode } from 'react'
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import booster from '../../../assets/booster.webp'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { fonts } from '@/theme'

export function AuthScreen({ children }: { children: ReactNode }) {
    const insets = useSafeAreaInsets()

    return (
        <ScreenBackground>
            <KeyboardAvoidingView style={styles.screen} behavior="padding">
                <ScrollView
                    contentContainerStyle={[
                        styles.content,
                        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
                    ]}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.brand}>
                        <Text style={styles.title} accessibilityRole="header">Studex</Text>
                        <Image source={booster} style={styles.booster} resizeMode="contain" accessible={false} />
                    </View>
                    {children}
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenBackground>
    )
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        gap: 40,
        paddingHorizontal: 16,
    },
    brand: {
        alignItems: 'center',
        gap: 8,
    },
    title: {
        color: '#fff',
        fontFamily: fonts.title,
        fontSize: 52,
        textAlign: 'center',
        textShadowColor: 'rgba(14, 23, 48, 0.6)',
        textShadowOffset: { width: 0, height: 4 },
        textShadowRadius: 18,
    },
    booster: {
        width: 140,
        height: 210,
    },
})
