import { Tabs } from 'expo-router'
import { colors } from '@/theme'

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                sceneStyle: { backgroundColor: colors.background },
                tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarIconStyle: { display: 'none' },
                tabBarLabelStyle: { fontSize: 14 },
                tabBarLabelPosition: 'beside-icon',
            }}
        >
            <Tabs.Screen name="index" options={{ title: 'Collection' }} />
            <Tabs.Screen name="boosters" options={{ title: 'Boosters' }} />
            <Tabs.Screen name="friends" options={{ title: 'Amis' }} />
            <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
        </Tabs>
    )
}
