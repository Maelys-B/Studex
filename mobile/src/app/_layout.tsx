import { useEffect } from 'react'
import { SplashScreen, Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SessionProvider, useSession } from '@/context/SessionContext'
import { colors } from '@/theme'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
    return (
        <SessionProvider>
            <StatusBar style="light" />
            <RootNavigator />
        </SessionProvider>
    )
}

function RootNavigator() {
    const { isLoading, isLoggedIn } = useSession()

    useEffect(() => {
        if (!isLoading) SplashScreen.hide()
    }, [isLoading])

    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Protected guard={isLoggedIn}>
                <Stack.Screen name="(tabs)" />
            </Stack.Protected>
            <Stack.Protected guard={!isLoggedIn}>
                <Stack.Screen name="login" />
                <Stack.Screen name="register" />
            </Stack.Protected>
        </Stack>
    )
}
