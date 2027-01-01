import { useCallback, useState } from 'react'
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { CardView } from '@/components/cards/CardView'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import { useSession } from '@/context/SessionContext'
import { fetchMyCard } from '@/services/myCardApi'
import { colors } from '@/theme'
import type { CardStatus, MyCard } from '@/types'

const STATUS_MESSAGES: Record<CardStatus, string> = {
    pending: 'En attente : un administrateur doit valider ta carte.',
    approved: 'Validée : ta carte est dans le jeu.',
    rejected: 'Refusée : modifie ta carte pour la renvoyer.',
}

export function MyCardPanel() {
    const { withToken } = useSession()
    const router = useRouter()
    const { width } = useWindowDimensions()
    const [card, setCard] = useState<MyCard | null>(null)
    const [loaded, setLoaded] = useState(false)
    const [error, setError] = useState('')

    const load = useCallback(async () => {
        try {
            setCard(await withToken(fetchMyCard))
            setLoaded(true)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        }
    }, [withToken])

    useFocusEffect(useCallback(() => {
        load()
    }, [load]))

    return (
        <Panel title="Ma carte">
            {error ? (
                <>
                    <Message variant="error">{error}</Message>
                    <Button label="Réessayer" onPress={load} />
                </>
            ) : null}
            {!loaded && !error && (
                <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Chargement de ta carte" />
            )}
            {card && (
                <>
                    <View style={styles.card}>
                        <CardView card={card} width={Math.min(width * 0.6, 280)} large />
                    </View>
                    <Message variant={card.status === 'rejected' ? 'error' : 'info'}>{STATUS_MESSAGES[card.status]}</Message>
                </>
            )}
            {loaded && !card && (
                <Message variant="info">Tu n'as pas encore de carte. Crée-la pour ouvrir des boosters et ajouter des amis.</Message>
            )}
            {loaded && (
                <Button label={card ? 'Modifier ma carte' : 'Créer ma carte'} onPress={() => router.push('/edit-card')} />
            )}
        </Panel>
    )
}

const styles = StyleSheet.create({
    card: {
        alignItems: 'center',
    },
})
