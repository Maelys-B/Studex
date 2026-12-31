import { Tabs } from 'expo-router'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { colors, fonts } from '@/theme'

export default function TabsLayout() {
    return (
        <Tabs
            screenLayout={({ children }) => <ScreenBackground>{children}</ScreenBackground>}
            screenOptions={{
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily: fonts.bold },
                sceneStyle: { backgroundColor: 'transparent' },
                tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarIconStyle: { display: 'none' },
                tabBarLabelStyle: { fontFamily: fonts.semiBold, fontSize: 12 },
                tabBarLabelPosition: 'beside-icon',
            }}
        >
            <Tabs.Screen name="index" options={{ title: 'Boosters' }} />
            <Tabs.Screen name="collection" options={{ title: 'Collection' }} />
            <Tabs.Screen name="friends" options={{ title: 'Amis' }} />
            <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
        </Tabs>
    )
}
