import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { isServerReachable } from '@/services/healthApi'
import { colors } from '@/theme'

type Status = 'loading' | 'online' | 'offline'

const MESSAGES: Record<Status, string> = {
    loading: 'Connexion au serveur…',
    online: 'Serveur joignable',
    offline: 'Serveur injoignable',
}

export function ServerStatus() {
    const [status, setStatus] = useState<Status>('loading')
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let ignore = false
        isServerReachable().then(reachable => {
            if (!ignore) setStatus(reachable ? 'online' : 'offline')
        })
        return () => {
            ignore = true
        }
    }, [attempt])

    const retry = () => {
        setStatus('loading')
        setAttempt(current => current + 1)
    }

    return (
        <View style={styles.container}>
            <Text style={styles.message} accessibilityLiveRegion="polite">{MESSAGES[status]}</Text>
            {status === 'offline' && (
                <Pressable style={styles.button} onPress={retry} accessibilityRole="button">
                    <Text style={styles.buttonText}>Réessayer</Text>
                </Pressable>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        gap: 12,
        padding: 24,
    },
    message: {
        color: colors.textMuted,
        fontSize: 14,
    },
    button: {
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: 20,
        borderRadius: 8,
        backgroundColor: colors.accent,
    },
    buttonText: {
        color: colors.background,
        fontSize: 16,
        fontWeight: '600',
    },
})
