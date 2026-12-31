import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useHeaderHeight } from 'expo-router/react-navigation'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CardView } from '@/components/cards/CardView'
import { AvatarPicker } from '@/components/profile/AvatarPicker'
import { Button } from '@/components/ui/Button'
import { ColorPicker } from '@/components/ui/ColorPicker'
import { FormField } from '@/components/ui/FormField'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import { ScreenBackground } from '@/components/ui/ScreenBackground'
import { useSession } from '@/context/SessionContext'
import { EMPTY_FORM, toCardForm, toPreviewCard } from '@/services/cardForm'
import type { CardForm } from '@/services/cardForm'
import { fetchMyCard } from '@/services/myCardApi'
import { colors } from '@/theme'
import type { Avatar, MyCard } from '@/types'

export default function EditCardScreen() {
    const { withToken } = useSession()
    const { height } = useWindowDimensions()
    const headerHeight = useHeaderHeight()
    const insets = useSafeAreaInsets()
    const [savedCard, setSavedCard] = useState<MyCard | null>(null)
    const [form, setForm] = useState<CardForm>(EMPTY_FORM)
    const [loaded, setLoaded] = useState(false)
    const [error, setError] = useState('')
    const [keyboardOpen, setKeyboardOpen] = useState(false)

    const load = useCallback(async () => {
        setError('')
        try {
            const card = await withToken(fetchMyCard)
            if (card) {
                setSavedCard(card)
                setForm(toCardForm(card))
            }
            setLoaded(true)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        }
    }, [withToken])

    useEffect(() => {
        load()
    }, [load])

    useEffect(() => {
        const shown = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true))
        const hidden = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false))
        return () => {
            shown.remove()
            hidden.remove()
        }
    }, [])

    const update = (changes: Partial<CardForm>) => setForm(current => ({ ...current, ...changes }))
    const updateAvatar = (changes: Partial<Avatar>) =>
        setForm(current => ({ ...current, avatar: { ...current.avatar, ...changes } }))

    if (!loaded) {
        return (
            <ScreenBackground>
                <View style={styles.center}>
                    {error ? (
                        <>
                            <Message variant="error">{error}</Message>
                            <Button label="Réessayer" onPress={load} />
                        </>
                    ) : (
                        <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Chargement de ta carte" />
                    )}
                </View>
            </ScreenBackground>
        )
    }

    return (
        <ScreenBackground>
            <KeyboardAvoidingView style={styles.screen} behavior="padding" keyboardVerticalOffset={headerHeight}>
                <View style={styles.preview}>
                    <CardView card={toPreviewCard(form, savedCard)} width={height * (keyboardOpen ? 0.11 : 0.21)} large />
                </View>
                <ScrollView
                    contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
                    keyboardShouldPersistTaps="handled"
                >
                    <Panel title="Identité">
                        <FormField label="Prénom" value={form.firstName} onChangeText={firstName => update({ firstName })} maxLength={20} autoCorrect={false} />
                        <FormField
                            label="Initiale du nom"
                            value={form.lastName}
                            onChangeText={lastName => update({ lastName })}
                            maxLength={1}
                            autoCapitalize="characters"
                            autoCorrect={false}
                        />
                        <FormField label="Accroche" value={form.subtitle} onChangeText={subtitle => update({ subtitle })} maxLength={80} />
                    </Panel>
                    <Panel title="Couleurs">
                        <ColorPicker label="Couleur du fond" value={form.color} onChange={color => update({ color })} />
                        <ColorPicker label="Couleur de peau" value={form.avatar.skin} onChange={skin => updateAvatar({ skin })} />
                    </Panel>
                    <Panel title="Avatar">
                        <AvatarPicker avatar={form.avatar} onChange={updateAvatar} />
                    </Panel>
                </ScrollView>
            </KeyboardAvoidingView>
        </ScreenBackground>
    )
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        gap: 16,
        padding: 24,
    },
    preview: {
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.panelBorder,
        backgroundColor: colors.infoBackground,
    },
    content: {
        gap: 40,
        paddingTop: 36,
        paddingHorizontal: 20,
    },
})
