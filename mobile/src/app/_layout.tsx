import { useEffect } from 'react'
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold'
import { CaveatBrush_400Regular } from '@expo-google-fonts/caveat-brush/400Regular'
import { Rubik_400Regular } from '@expo-google-fonts/rubik/400Regular'
import { Rubik_600SemiBold } from '@expo-google-fonts/rubik/600SemiBold'
import { Rubik_700Bold } from '@expo-google-fonts/rubik/700Bold'
import { Rubik_900Black } from '@expo-google-fonts/rubik/900Black'
import { useFonts } from 'expo-font'
import { SplashScreen, Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SessionProvider, useSession } from '@/context/SessionContext'
import { colors, fonts } from '@/theme'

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
    const [fontsLoaded, fontsError] = useFonts({
        Baloo2_800ExtraBold,
        Rubik_400Regular,
        Rubik_600SemiBold,
        Rubik_700Bold,
        Rubik_900Black,
        CaveatBrush_400Regular,
    })
    const isReady = !isLoading && (fontsLoaded || fontsError !== null)

    useEffect(() => {
        if (isReady) SplashScreen.hide()
    }, [isReady])

    if (!isReady) return null

    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Protected guard={isLoggedIn}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                    name="edit-card"
                    options={{
                        title: 'Composer ma carte',
                        headerShown: true,
                        headerBackButtonDisplayMode: 'minimal',
                        headerStyle: { backgroundColor: colors.surface },
                        headerTintColor: colors.text,
                        headerTitleStyle: { fontFamily: fonts.bold },
                    }}
                />
            </Stack.Protected>
            <Stack.Protected guard={!isLoggedIn}>
                <Stack.Screen name="login" />
                <Stack.Screen name="register" />
            </Stack.Protected>
        </Stack>
    )
}
